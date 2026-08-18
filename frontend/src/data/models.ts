import { ModelConfig } from '../types';

export const BENCHMARK_MODELS: Record<string, ModelConfig> = {
  credit: {
    id: 'credit',
    name: 'Credit Risk & Loan Approval AI',
    category: 'Financial Services',
    description: 'Predicts loan default probability and automates credit line approval for retail applicants.',
    targetAttribute: 'loan_status',
    favorableOutcome: 'Approved (Low Risk)',
    unfavorableOutcome: 'Denied (High Risk)',
    sensitiveAttributes: [
      {
        id: 'gender',
        label: 'Gender',
        privilegedGroup: 'Male',
        unprivilegedGroup: 'Female',
        options: ['Male', 'Female', 'Non-Binary/Other']
      },
      {
        id: 'ethnicity',
        label: 'Ethnicity / Race',
        privilegedGroup: 'Majority',
        unprivilegedGroup: 'Minority Subgroups',
        options: ['Majority Group', 'Black/African American', 'Hispanic/Latino', 'Asian', 'Native American/Other']
      },
      {
        id: 'ageGroup',
        label: 'Age Bracket',
        privilegedGroup: '35-55',
        unprivilegedGroup: '< 25 & 65+',
        options: ['18-24', '25-34', '35-55', '56-65', '65+']
      }
    ],
    features: [
      { id: 'creditScore', label: 'Credit FICO Score', type: 'number', min: 300, max: 850, step: 5, default: 680, unit: 'pts' },
      { id: 'annualIncome', label: 'Annual Income', type: 'number', min: 15000, max: 250000, step: 2500, default: 62000, unit: '$' },
      { id: 'debtToIncome', label: 'Debt-To-Income Ratio (DTI)', type: 'number', min: 0, max: 80, step: 1, default: 28, unit: '%' },
      { id: 'requestedAmount', label: 'Requested Loan Amount', type: 'number', min: 2000, max: 100000, step: 1000, default: 25000, unit: '$' },
      { id: 'employmentYears', label: 'Length of Employment', type: 'number', min: 0, max: 40, step: 1, default: 5, unit: 'yrs' },
      { id: 'zipTier', label: 'Zip Code Economic Tier', type: 'category', default: 'Tier 2 (Moderate)', isProxy: true, proxyFor: 'Ethnicity & Income Segregation' },
      { id: 'existingAccounts', label: 'Open Credit Accounts', type: 'number', min: 1, max: 20, step: 1, default: 6, unit: 'accts' }
    ],
    metrics: {
      disparateImpactRatio: 0.74, // Below 0.80 rule!
      demographicParityDiff: 0.14,
      equalizedOddsDiff: 0.09,
      equalOpportunityDiff: 0.11,
      accuracy: 0.88,
      overallFairnessScore: 71
    }
  },
  hiring: {
    id: 'hiring',
    name: 'AI Resume Screener & Candidate Matcher',
    category: 'Human Resources / Recruitment',
    description: 'Screens incoming resumes to rank top technical candidate profiles for first-round interview shortlists.',
    targetAttribute: 'interview_shortlist',
    favorableOutcome: 'Shortlisted for Interview',
    unfavorableOutcome: 'Filtered Out',
    sensitiveAttributes: [
      {
        id: 'gender',
        label: 'Gender',
        privilegedGroup: 'Male',
        unprivilegedGroup: 'Female',
        options: ['Male', 'Female', 'Non-Binary']
      },
      {
        id: 'universityTier',
        label: 'University Prestige Proxy',
        privilegedGroup: 'Ivy / Top 10',
        unprivilegedGroup: 'State / Regional Colleges',
        options: ['Top 10 Ivy', 'Top 50 University', 'Regional College', 'Community College']
      },
      {
        id: 'employmentGap',
        label: 'Career Gap Status',
        privilegedGroup: 'No Gap',
        unprivilegedGroup: 'Gap > 1 Year (e.g. Parental Leave)',
        options: ['No Gap', '< 6 Months', '6-12 Months', '> 1 Year']
      }
    ],
    features: [
      { id: 'yearsExperience', label: 'Relevant Work Experience', type: 'number', min: 0, max: 25, step: 1, default: 4, unit: 'yrs' },
      { id: 'technicalAssessmentScore', label: 'Coding Assessment Score', type: 'number', min: 0, max: 100, step: 5, default: 82, unit: '%' },
      { id: 'leadershipProjects', label: 'Key Leadership Projects', type: 'number', min: 0, max: 10, step: 1, default: 2, unit: 'projects' },
      { id: 'universityName', label: 'Alma Mater Rank', type: 'category', default: 'Regional College', isProxy: true, proxyFor: 'Socioeconomic Status' },
      { id: 'careerGapDuration', label: 'Career Gap Duration', type: 'number', min: 0, max: 36, step: 3, default: 0, unit: 'months' }
    ],
    metrics: {
      disparateImpactRatio: 0.68, // Significant disparity
      demographicParityDiff: 0.18,
      equalizedOddsDiff: 0.12,
      equalOpportunityDiff: 0.15,
      accuracy: 0.84,
      overallFairnessScore: 63
    }
  },
  healthcare: {
    id: 'healthcare',
    name: 'Clinical Care Triage & Risk Allocation AI',
    category: 'Healthcare & Clinical Operations',
    description: 'Prioritizes high-risk patients for specialized chronic condition care management programs.',
    targetAttribute: 'specialist_referral',
    favorableOutcome: 'Enrolled in Care Program',
    unfavorableOutcome: 'Standard Primary Care',
    sensitiveAttributes: [
      {
        id: 'ethnicity',
        label: 'Racial / Ethnic Identity',
        privilegedGroup: 'White / Majority',
        unprivilegedGroup: 'Black / Hispanic',
        options: ['White', 'Black', 'Hispanic', 'Asian', 'Other']
      },
      {
        id: 'insuranceType',
        label: 'Insurance Coverage',
        privilegedGroup: 'Private Commercial',
        unprivilegedGroup: 'Medicaid / Uninsured',
        options: ['Private Commercial', 'Medicare', 'Medicaid', 'Uninsured']
      }
    ],
    features: [
      { id: 'previousCostSpent', label: 'Past Year Healthcare Expenditure', type: 'number', min: 500, max: 50000, step: 500, default: 4500, unit: '$', isProxy: true, proxyFor: 'Systemic Healthcare Access Disparity' },
      { id: 'chronicConditions', label: 'Number of Chronic Illnesses', type: 'number', min: 0, max: 8, step: 1, default: 2, unit: 'conditions' },
      { id: 'age', label: 'Patient Age', type: 'number', min: 18, max: 95, step: 1, default: 58, unit: 'yrs' },
      { id: 'hospitalVisits', label: 'ER Visits (Past 12m)', type: 'number', min: 0, max: 15, step: 1, default: 1, unit: 'visits' },
      { id: 'medicationAdherence', label: 'Medication Adherence Rate', type: 'number', min: 20, max: 100, step: 5, default: 85, unit: '%' }
    ],
    metrics: {
      disparateImpactRatio: 0.72,
      demographicParityDiff: 0.15,
      equalizedOddsDiff: 0.11,
      equalOpportunityDiff: 0.13,
      accuracy: 0.91,
      overallFairnessScore: 68
    }
  },
  recidivism: {
    id: 'recidivism',
    name: 'Pre-Trial Risk Assessment Model (COMPAS Benchmark)',
    category: 'Judicial & Public Safety',
    description: 'Evaluates re-offense probability to inform judicial bail recommendation decisions.',
    targetAttribute: 'low_risk_bail',
    favorableOutcome: 'Low Risk (Bail Recommended)',
    unfavorableOutcome: 'High Risk (Detention / High Bail)',
    sensitiveAttributes: [
      {
        id: 'race',
        label: 'Race / Ethnicity',
        privilegedGroup: 'Caucasian',
        unprivilegedGroup: 'African American / Hispanic',
        options: ['Caucasian', 'African American', 'Hispanic', 'Native American', 'Other']
      },
      {
        id: 'ageBracket',
        label: 'Age Bracket',
        privilegedGroup: '> 45 Years',
        unprivilegedGroup: '< 25 Years',
        options: ['< 25', '25-45', '> 45']
      }
    ],
    features: [
      { id: 'priorConvictions', label: 'Prior Felony / Misdemeanor Count', type: 'number', min: 0, max: 20, step: 1, default: 1, unit: 'count' },
      { id: 'juvenileFelonies', label: 'Juvenile Offense History', type: 'number', min: 0, max: 5, step: 1, default: 0, unit: 'count' },
      { id: 'currentOffenseSeverity', label: 'Current Charge Degree', type: 'category', default: 'Misdemeanor', isProxy: false },
      { id: 'neighborhoodCrimeTier', label: 'Neighborhood Arrest Density Rate', type: 'category', default: 'Medium Density', isProxy: true, proxyFor: 'Over-policing in Minority Neighborhoods' }
    ],
    metrics: {
      disparateImpactRatio: 0.61, // Severe imbalance
      demographicParityDiff: 0.22,
      equalizedOddsDiff: 0.19, // Asymmetric false positive rate!
      equalOpportunityDiff: 0.21,
      accuracy: 0.78,
      overallFairnessScore: 54
    }
  }
};
