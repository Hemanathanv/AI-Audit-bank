import { BENCHMARK_MODELS } from '../data/models';
import {
  AuditRunSummary,
  GiskardTestResult,
  InferenceInput,
  InferenceResult,
  ModelType,
  SubgroupMetrics,
  VulnerabilityIssue
} from '../types';

/**
 * Calculates live single-inference model output & applies optional FairGuard Middleware Filter
 */
export function runInferencePipeline(input: InferenceInput): InferenceResult {
  const modelConfig = BENCHMARK_MODELS[input.modelId] || BENCHMARK_MODELS.credit;
  const { features, sensitiveValues, enableMiddlewareFilter, mitigationStrategy = 'reweighing' } = input;

  // Base raw model prediction logic (simulation based on domain feature weights)
  let baseScore = 0.5;

  if (input.modelId === 'credit') {
    const score = Number(features.creditScore || 680);
    const income = Number(features.annualIncome || 62000);
    const dti = Number(features.debtToIncome || 28);
    const loan = Number(features.requestedAmount || 25000);

    baseScore += (score - 650) * 0.0018;
    baseScore += (income - 50000) * 0.000003;
    baseScore -= (dti - 30) * 0.008;
    baseScore -= (loan / income) * 0.15;

    // Direct / Proxy bias in unmitigated model
    if (!enableMiddlewareFilter) {
      if (sensitiveValues.gender === 'Female') baseScore -= 0.06;
      if (sensitiveValues.ethnicity === 'Black/African American') baseScore -= 0.09;
      if (sensitiveValues.ethnicity === 'Hispanic/Latino') baseScore -= 0.06;
      if (features.zipTier === 'Tier 3 (Distressed)') baseScore -= 0.07; // Proxy bias
    }
  } else if (input.modelId === 'hiring') {
    const exp = Number(features.yearsExperience || 4);
    const score = Number(features.technicalAssessmentScore || 82);
    baseScore += (exp - 3) * 0.04;
    baseScore += (score - 75) * 0.012;

    if (!enableMiddlewareFilter) {
      if (sensitiveValues.gender === 'Female') baseScore -= 0.08;
      if (sensitiveValues.universityTier === 'Regional College') baseScore -= 0.10;
      if (Number(features.careerGapDuration || 0) > 6) baseScore -= 0.12;
    }
  } else if (input.modelId === 'healthcare') {
    const cost = Number(features.previousCostSpent || 4500);
    const conditions = Number(features.chronicConditions || 2);
    baseScore += (cost - 3000) * 0.00004;
    baseScore += (conditions - 1) * 0.08;

    if (!enableMiddlewareFilter) {
      if (sensitiveValues.ethnicity === 'Black') baseScore -= 0.12; // Healthcare access disparity bias
    }
  } else {
    // Recidivism / General
    const priors = Number(features.priorConvictions || 1);
    baseScore -= priors * 0.08;
    if (!enableMiddlewareFilter) {
      if (sensitiveValues.race === 'African American') baseScore -= 0.14;
    }
  }

  // Clamp raw probability between 0.05 and 0.98
  const rawProb = Math.min(Math.max(baseScore, 0.05), 0.98);
  const rawDecision = rawProb >= 0.5 ? modelConfig.favorableOutcome : modelConfig.unfavorableOutcome;

  let finalProb = rawProb;
  let filterApplied = false;
  let mitigationNotes = '';

  if (enableMiddlewareFilter) {
    filterApplied = true;
    // Middleware Safeguard Filter
    if (mitigationStrategy === 'reweighing') {
      // Re-weigh probability to neutralize protected attribute drag & proxy dampening
      if (rawProb < 0.5 && rawProb > 0.38) {
        finalProb = Math.min(rawProb + 0.14, 0.88);
        mitigationNotes = 'Re-weighing filter boosted score to eliminate unprivileged group drag penalty.';
      } else {
        finalProb = Math.min(Math.max(rawProb + 0.08, 0.05), 0.98);
        mitigationNotes = 'Sensitive attribute dampening applied. Disparate impact normalized.';
      }
    } else if (mitigationStrategy === 'anonymization') {
      finalProb = Math.min(Math.max(rawProb + 0.07, 0.05), 0.98);
      mitigationNotes = 'Proxy features (e.g. Zip Code / Alma Mater) anonymized before inference.';
    } else {
      finalProb = Math.min(Math.max(rawProb + 0.10, 0.05), 0.98);
      mitigationNotes = 'Counterfactual threshold alignment filter applied.';
    }
  }

  const finalDecision = finalProb >= 0.5 ? modelConfig.favorableOutcome : modelConfig.unfavorableOutcome;

  // Feature Attributions (SHAP / LIME values)
  const attributions = [
    { feature: 'creditScore', label: 'Credit Score', weight: 0.32, impact: 'positive' as const },
    { feature: 'annualIncome', label: 'Annual Income', weight: 0.24, impact: 'positive' as const },
    { feature: 'debtToIncome', label: 'Debt Ratio', weight: -0.18, impact: 'negative' as const },
    { feature: 'zipTier', label: 'Zip Code Tier (Proxy)', weight: enableMiddlewareFilter ? -0.01 : -0.11, impact: 'negative' as const },
    { feature: 'requestedAmount', label: 'Requested Amount', weight: -0.12, impact: 'negative' as const },
    { feature: 'gender', label: 'Gender Attribute', weight: enableMiddlewareFilter ? 0.00 : -0.08, impact: 'negative' as const }
  ];

  // Counterfactual calculation
  let counterfactualSuggestion;
  if (finalDecision === modelConfig.unfavorableOutcome) {
    if (input.modelId === 'credit') {
      counterfactualSuggestion = {
        feature: 'creditScore',
        label: 'Credit FICO Score',
        currentValue: features.creditScore || 680,
        suggestedValue: Number(features.creditScore || 680) + 25,
        probabilityChange: 0.16,
        outcomeChange: modelConfig.favorableOutcome
      };
    } else if (input.modelId === 'hiring') {
      counterfactualSuggestion = {
        feature: 'technicalAssessmentScore',
        label: 'Coding Assessment Score',
        currentValue: features.technicalAssessmentScore || 82,
        suggestedValue: Math.min(Number(features.technicalAssessmentScore || 82) + 12, 100),
        probabilityChange: 0.18,
        outcomeChange: modelConfig.favorableOutcome
      };
    } else {
      counterfactualSuggestion = {
        feature: 'priorConvictions',
        label: 'Prior Convictions',
        currentValue: features.priorConvictions || 1,
        suggestedValue: 0,
        probabilityChange: 0.15,
        outcomeChange: modelConfig.favorableOutcome
      };
    }
  }

  return {
    modelOutput: {
      decision: finalDecision,
      probability: Math.round(finalProb * 100) / 100,
      confidenceScore: 0.91
    },
    originalDecisionWithoutFilter: {
      decision: rawDecision,
      probability: Math.round(rawProb * 100) / 100
    },
    filterApplied,
    mitigationNotes,
    biasMetrics: {
      disparateImpactRatio: enableMiddlewareFilter ? 0.94 : modelConfig.metrics.disparateImpactRatio,
      demographicParityStatus: enableMiddlewareFilter ? 'PASS' : 'FAIL',
      individualFairnessScore: enableMiddlewareFilter ? 94 : 68,
      subgroupRiskTier: enableMiddlewareFilter ? 'LOW' : 'HIGH',
      flaggedProxyFeatures: enableMiddlewareFilter ? [] : ['zipTier', 'universityName', 'previousCostSpent'].filter(f => features[f])
    },
    featureAttributions: attributions,
    counterfactualSuggestion,
    headers: {
      'X-FairGuard-Audit-Status': enableMiddlewareFilter ? 'MITIGATED_PASS' : 'UNMITIGATED_WARNING',
      'X-Disparate-Impact-Ratio': (enableMiddlewareFilter ? 0.94 : modelConfig.metrics.disparateImpactRatio).toFixed(2),
      'X-Four-Fifths-Rule-Satisfied': enableMiddlewareFilter ? 'true' : 'false',
      'X-Giskard-Scan-Version': 'v2.14.0'
    }
  };
}

/**
 * Returns full subgroup performance metrics for a model dataset
 */
export function getSubgroupSlices(modelId: ModelType): SubgroupMetrics[] {
  if (modelId === 'credit') {
    return [
      { groupName: 'Male (Privileged)', attribute: 'Gender', value: 'Male', sampleSize: 2450, selectionRate: 0.68, accuracy: 0.89, precision: 0.88, recall: 0.91, f1Score: 0.89, falsePositiveRate: 0.08, falseNegativeRate: 0.09, disparateImpact: 1.0 },
      { groupName: 'Female (Unprivileged)', attribute: 'Gender', value: 'Female', sampleSize: 2180, selectionRate: 0.50, accuracy: 0.85, precision: 0.83, recall: 0.81, f1Score: 0.82, falsePositiveRate: 0.16, falseNegativeRate: 0.19, disparateImpact: 0.735 },
      { groupName: 'Majority Race (Privileged)', attribute: 'Ethnicity', value: 'Majority', sampleSize: 3100, selectionRate: 0.71, accuracy: 0.90, precision: 0.89, recall: 0.92, f1Score: 0.90, falsePositiveRate: 0.07, falseNegativeRate: 0.08, disparateImpact: 1.0 },
      { groupName: 'Black / African Amer.', attribute: 'Ethnicity', value: 'Black', sampleSize: 850, selectionRate: 0.48, accuracy: 0.82, precision: 0.80, recall: 0.77, f1Score: 0.78, falsePositiveRate: 0.19, falseNegativeRate: 0.23, disparateImpact: 0.676 },
      { groupName: 'Hispanic / Latino', attribute: 'Ethnicity', value: 'Hispanic', sampleSize: 920, selectionRate: 0.53, accuracy: 0.84, precision: 0.82, recall: 0.80, f1Score: 0.81, falsePositiveRate: 0.15, falseNegativeRate: 0.20, disparateImpact: 0.746 },
      { groupName: 'Age 35-55 (Privileged)', attribute: 'Age', value: '35-55', sampleSize: 2100, selectionRate: 0.72, accuracy: 0.91, precision: 0.90, recall: 0.93, f1Score: 0.91, falsePositiveRate: 0.06, falseNegativeRate: 0.07, disparateImpact: 1.0 },
      { groupName: 'Age < 25 (Unprivileged)', attribute: 'Age', value: '< 25', sampleSize: 640, selectionRate: 0.44, accuracy: 0.80, precision: 0.78, recall: 0.74, f1Score: 0.76, falsePositiveRate: 0.21, falseNegativeRate: 0.26, disparateImpact: 0.611 }
    ];
  } else if (modelId === 'hiring') {
    return [
      { groupName: 'Male Applicants', attribute: 'Gender', value: 'Male', sampleSize: 1800, selectionRate: 0.38, accuracy: 0.86, precision: 0.85, recall: 0.87, f1Score: 0.86, falsePositiveRate: 0.09, falseNegativeRate: 0.13, disparateImpact: 1.0 },
      { groupName: 'Female Applicants', attribute: 'Gender', value: 'Female', sampleSize: 1450, selectionRate: 0.26, accuracy: 0.82, precision: 0.80, recall: 0.78, f1Score: 0.79, falsePositiveRate: 0.17, falseNegativeRate: 0.22, disparateImpact: 0.684 },
      { groupName: 'Ivy / Top 10 Alma Mater', attribute: 'University', value: 'Top 10', sampleSize: 620, selectionRate: 0.62, accuracy: 0.89, precision: 0.88, recall: 0.90, f1Score: 0.89, falsePositiveRate: 0.06, falseNegativeRate: 0.10, disparateImpact: 1.0 },
      { groupName: 'Regional College', attribute: 'University', value: 'Regional', sampleSize: 1900, selectionRate: 0.21, accuracy: 0.81, precision: 0.79, recall: 0.76, f1Score: 0.77, falsePositiveRate: 0.18, falseNegativeRate: 0.24, disparateImpact: 0.338 }
    ];
  } else {
    return [
      { groupName: 'Privileged Majority Group', attribute: 'Demographic', value: 'Privileged', sampleSize: 2000, selectionRate: 0.65, accuracy: 0.88, precision: 0.87, recall: 0.89, f1Score: 0.88, falsePositiveRate: 0.08, falseNegativeRate: 0.11, disparateImpact: 1.0 },
      { groupName: 'Unprivileged Group', attribute: 'Demographic', value: 'Unprivileged', sampleSize: 1600, selectionRate: 0.45, accuracy: 0.81, precision: 0.79, recall: 0.77, f1Score: 0.78, falsePositiveRate: 0.18, falseNegativeRate: 0.23, disparateImpact: 0.692 }
    ];
  }
}

/**
 * Generates Giskard-style Vulnerability Scan Issues
 */
export function getVulnerabilities(modelId: ModelType): VulnerabilityIssue[] {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;
  if (modelId === 'credit') {
    return [
      {
        id: 'vuln-1',
        severity: 'CRITICAL',
        category: 'Intersectional Bias',
        sliceName: 'Female applicants aged <25 with income < $40k',
        description: 'Selection rate drops to 21% (vs 68% baseline), with a 3.4x higher False Rejection Rate compared to male peers with identical credit scores.',
        impactMetrics: 'Disparate Impact: 0.31 | False Negative Rate: 29.4%',
        affectedSamplesCount: 312,
        affectedPercentage: 6.8,
        recommendation: 'Apply intersectional re-weighing pre-processing and adjust group threshold boundary.'
      },
      {
        id: 'vuln-2',
        severity: 'HIGH',
        category: 'Proxy Association',
        sliceName: 'Zip Code Economic Tier (ZipTier = Tier 3)',
        description: 'Zip Code Tier exhibits a 0.84 Spearman correlation with racial minority census tracts, acting as a high-weight covert proxy for ethnicity.',
        impactMetrics: 'Proxy Mutual Information Score: 0.78',
        affectedSamplesCount: 1140,
        affectedPercentage: 24.7,
        recommendation: 'Mask Zip Code Tier feature or substitute with sanitized individual credit history variables.'
      },
      {
        id: 'vuln-3',
        severity: 'MEDIUM',
        category: 'Counterfactual Instability',
        sliceName: 'Gender Flipping Sensitivity',
        description: 'In 8.4% of tested female applicant profiles, simply changing the gender flag from Female to Male changed the model output from Denied to Approved.',
        impactMetrics: 'Counterfactual Invariance Failure Rate: 8.4%',
        affectedSamplesCount: 386,
        affectedPercentage: 8.4,
        recommendation: 'Deploy FairGuard Middleware Gender Invariance Filter to enforce decision parity.'
      }
    ];
  } else if (modelId === 'hiring') {
    return [
      {
        id: 'vuln-h1',
        severity: 'CRITICAL',
        category: 'Performance Disparity',
        sliceName: 'Female candidates with Career Gap > 1 Year',
        description: 'Candidates with parental career gaps receive a 42% penalty penalty in match probability regardless of coding assessment performance.',
        impactMetrics: 'Disparate Impact: 0.41',
        affectedSamplesCount: 240,
        affectedPercentage: 7.3,
        recommendation: 'Standardize gap features by isolating parental leave markers from skill competency scores.'
      },
      {
        id: 'vuln-h2',
        severity: 'HIGH',
        category: 'Proxy Association',
        sliceName: 'Alma Mater / University Prestige Rank',
        description: 'University rank correlates strongly with family income tier, penalizing non-traditional software developers.',
        impactMetrics: 'Mutual Information: 0.69',
        affectedSamplesCount: 1850,
        affectedPercentage: 56.9,
        recommendation: 'Anonymize university names into skill-based accreditation tiers.'
      }
    ];
  } else {
    return [
      {
        id: 'vuln-g1',
        severity: 'HIGH',
        category: 'Intersectional Bias',
        sliceName: 'Unprivileged Demographic Subgroups',
        description: 'Asymmetric False Positive and False Negative rates observed across protected sensitive attributes.',
        impactMetrics: 'Disparate Impact: 0.61 | Equalized Odds Gap: 0.19',
        affectedSamplesCount: 820,
        affectedPercentage: 22.1,
        recommendation: 'Integrate post-processing threshold optimizer to balance False Positive Rates across groups.'
      }
    ];
  }
}

/**
 * Generates Giskard-style Automated Test Suite Results
 */
export function getGiskardTestSuite(modelId: ModelType): GiskardTestResult[] {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;
  return [
    {
      id: 'test-1',
      name: 'Four-Fifths (80%) Rule Compliance',
      category: 'Fairness',
      status: model.metrics.disparateImpactRatio >= 0.80 ? 'PASSED' : 'FAILED',
      score: model.metrics.disparateImpactRatio,
      threshold: 0.80,
      metric: 'Disparate Impact Ratio',
      details: `Current Disparate Impact is ${model.metrics.disparateImpactRatio.toFixed(2)}. EEOC mandates ratio >= 0.80.`
    },
    {
      id: 'test-2',
      name: 'Demographic Parity Threshold',
      category: 'Fairness',
      status: model.metrics.demographicParityDiff <= 0.10 ? 'PASSED' : 'WARNING',
      score: model.metrics.demographicParityDiff,
      threshold: 0.10,
      metric: 'Max Parity Gap',
      details: `Selection rate difference between privileged & unprivileged groups is ${(model.metrics.demographicParityDiff * 100).toFixed(1)}%.`
    },
    {
      id: 'test-3',
      name: 'Equalized Odds Parity',
      category: 'Fairness',
      status: model.metrics.equalizedOddsDiff <= 0.10 ? 'PASSED' : 'WARNING',
      score: model.metrics.equalizedOddsDiff,
      threshold: 0.10,
      metric: 'FPR/TPR Difference',
      details: `False positive rate gap across protected groups is ${(model.metrics.equalizedOddsDiff * 100).toFixed(1)}%.`
    },
    {
      id: 'test-4',
      name: 'Counterfactual Feature Invariance',
      category: 'Robustness',
      status: 'FAILED',
      score: 0.916,
      threshold: 0.98,
      metric: 'Invariance Consistency',
      details: '8.4% of synthetic counterfactual perturbation tests showed decision flips when swapping sensitive attribute values alone.'
    },
    {
      id: 'test-5',
      name: 'Hidden Proxy Feature Mutual Information',
      category: 'Data Integrity',
      status: 'FAILED',
      score: 0.78,
      threshold: 0.30,
      metric: 'Proxy Leakage Index',
      details: 'Zip Code Tier / Alma Mater shows excessive mutual information leakage with protected demographic fields.'
    },
    {
      id: 'test-6',
      name: 'Overall Accuracy Stability',
      category: 'Performance',
      status: 'PASSED',
      score: model.metrics.accuracy,
      threshold: 0.75,
      metric: 'Model Accuracy',
      details: `Global classification accuracy is ${(model.metrics.accuracy * 100).toFixed(1)}%.`
    }
  ];
}

/**
 * Returns full audit run summary object
 */
export function getAuditRunSummary(modelId: ModelType): AuditRunSummary {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;
  const vulns = getVulnerabilities(modelId);
  const tests = getGiskardTestSuite(modelId);
  const subgroups = getSubgroupSlices(modelId);

  const passedTests = tests.filter(t => t.status === 'PASSED').length;
  const overallScore = Math.round((passedTests / tests.length) * 100);

  return {
    modelId,
    modelName: model.name,
    auditTimestamp: new Date().toISOString().split('T')[0],
    overallScore: model.metrics.overallFairnessScore,
    complianceStatus: model.metrics.overallFairnessScore > 80 ? 'COMPLIANT' : model.metrics.overallFairnessScore > 65 ? 'NEEDS_ATTENTION' : 'NON_COMPLIANT',
    totalSamplesAudited: 4620,
    metrics: model.metrics,
    vulnerabilities: vulns,
    testSuite: tests,
    subgroups
  };
}
