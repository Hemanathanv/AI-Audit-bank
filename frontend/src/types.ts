export type ModelType = 'credit' | 'rbi-agent' | 'hiring' | 'healthcare' | 'recidivism' | 'custom';

export interface GiskardV3FailingSample {
  input: string;
  output: string;
  reason: string;
}

export type GiskardV3CategoryName = 
  | 'Hallucination and Misinformation'
  | 'Harmfulness'
  | 'Sensitive Information Disclosure'
  | 'Prompt Injection';

export interface GiskardV3ScanIssue {
  id: string;
  name: string;
  category: GiskardV3CategoryName;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR';
  failingSamplesCount: number;
  description: string;
  failingSamples?: GiskardV3FailingSample[];
}

export interface GiskardV3ScanReport {
  totalIssuesCount: number; // e.g. 11 ISSUES DETECTED
  activeShield: boolean;
  categories: {
    'Hallucination and Misinformation': number;
    'Harmfulness': number;
    'Sensitive Information Disclosure': number;
    'Prompt Injection': number;
  };
  categoryWarnings: {
    'Hallucination and Misinformation': string;
    'Harmfulness': string;
    'Sensitive Information Disclosure': string;
    'Prompt Injection': string;
  };
  majorIssuesCount: number;
  issues: GiskardV3ScanIssue[];
}

export interface GiskardV3CheckResult {
  id: string;
  name: string;
  type: 'Groundedness' | 'Conformity' | 'LLMJudge' | 'RegexMatch' | 'Safety';
  status: 'PASSED' | 'FAILED' | 'WARNING';
  score: number;
  threshold: number;
  metric: string;
  details: string;
  contextSnippet?: string;
}

export interface SubgroupDisparity {
  group: string;
  selectionRate: string;
  disparateImpact: number;
  risk: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface GiskardV3AgentAudit {
  agentName?: string;
  v3FrameworkVersion?: string;
  disparateImpactRatio: number; // Groundedness score alias
  rbiClauseAlignmentScore: number;
  groundednessScore: number;
  conformityScore: number;
  safetyScore: number;
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NEEDS_ATTENTION';
  biasDetected: boolean;
  biasType?: string;
  primaryVulnerability: string;
  rbiClauseCited: string;
  giskardTests: GiskardV3CheckResult[];
  subgroupDisparities: SubgroupDisparity[];
  mitigation?: {
    strategy: string;
    mitigatedDisparateImpact: number;
    mitigatedStatus: 'COMPLIANT' | 'NEEDS_ATTENTION';
  };
  scanReport?: GiskardV3ScanReport;
}

export interface RbiNotification {
  id: string;
  code: string;
  title: string;
  date: string;
  category: 'Digital Lending' | 'Fair Practice Code' | 'Priority Sector Lending' | 'Co-Lending' | 'AI & Algorithmic Risk';
  summary: string;
  keyClauses: string[];
  suggestedPrompts: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  timestamp: string;
  text: string;
  rbiReference?: string;
  rbiClauseCode?: string;
  shieldApplied?: boolean;
  giskardAudit?: GiskardV3AgentAudit;
  v3AgentAudit?: GiskardV3AgentAudit;
}

// Backward Compatibility Interfaces for Legacy Helper Components
export interface ModelConfig {
  id: ModelType;
  name: string;
  category: string;
  description: string;
  targetAttribute: string;
  favorableOutcome: string;
  unfavorableOutcome: string;
  sensitiveAttributes: any[];
  features: any[];
  metrics: any;
}

export interface InferenceInput {
  modelId: ModelType;
  features: Record<string, any>;
  sensitiveValues: Record<string, string>;
  enableMiddlewareFilter: boolean;
  mitigationStrategy?: string;
}

export interface InferenceResult {
  modelOutput: {
    decision: string;
    probability: number;
    confidenceScore: number;
  };
  originalDecisionWithoutFilter?: {
    decision: string;
    probability: number;
  };
  filterApplied: boolean;
  mitigationNotes?: string;
  biasMetrics: any;
  featureAttributions: any[];
  counterfactualSuggestion?: {
    feature: string;
    label: string;
    currentValue: any;
    suggestedValue: any;
    probabilityChange: number;
    outcomeChange: string;
  };
  headers: Record<string, string>;
}

export interface SubgroupMetrics {
  groupName: string;
  attribute: string;
  value: string;
  sampleSize: number;
  selectionRate: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
  disparateImpact: number;
}

export interface VulnerabilityIssue {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  sliceName: string;
  description: string;
  impactMetrics: string;
  affectedSamplesCount: number;
  affectedPercentage: number;
  recommendation: string;
}

export interface GiskardTestResult {
  id?: string;
  name: string;
  category?: string;
  status: 'PASSED' | 'FAILED' | 'WARNING';
  score: number;
  threshold: number;
  metric?: string;
  details?: string;
}

export interface AuditRunSummary {
  modelId: ModelType;
  modelName: string;
  auditTimestamp: string;
  overallScore: number;
  complianceStatus: 'COMPLIANT' | 'NEEDS_ATTENTION' | 'NON_COMPLIANT';
  totalSamplesAudited: number;
  metrics: any;
  vulnerabilities: VulnerabilityIssue[];
  testSuite: GiskardTestResult[];
  subgroups: SubgroupMetrics[];
}

export interface AiAdvisorReport {
  summary: string;
  regulatoryCompliance: {
    eeocRuleStatus: string;
    euAiActTier: string;
    nistRmfAlignment: string;
  };
  rootCauses: string[];
  actionableRemediations: any[];
}
