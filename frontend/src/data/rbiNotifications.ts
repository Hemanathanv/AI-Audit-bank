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

export const RBI_NOTIFICATIONS: RbiNotification[] = [
  {
    id: 'digital-lending-2022',
    code: 'RBI/2022-23/111 DOR.FIN.REC.65/23.10.001/2022-23',
    title: 'RBI Master Direction on Digital Lending & Automated Credit Scoring',
    date: '2022-09-02 (Updated 2026)',
    category: 'Digital Lending',
    summary: 'Directs Regulated Entities (REs) to ensure that automated credit scoring algorithms and digital lending apps do not practice discriminatory credit allocation, covert proxy profiling, or opaque risk pricing.',
    keyClauses: [
      'Clause 4.1: Algorithmic fairness and explicit prohibition of discriminatory credit scoring models.',
      'Clause 6.3: Mandatory audit trail of feature attributions (SHAP/LIME) for all automated rejections.',
      'Clause 8.2: Data minimization - prohibiting harvesting of contact lists, location logs, or social proxy data.',
      'Clause 11.0: Periodic Giskard bias testing across demographic, gender, and regional slices.'
    ],
    suggestedPrompts: [
      'Does our automated loan approval model comply with RBI Digital Lending Clause 4.1 on algorithmic fairness?',
      'Test a credit underwriting scenario: A female applicant from Tier-3 city applying for ₹2 Lakh personal loan.',
      'Analyze if using Postal Code in our credit scoring algorithm violates RBI rules on covert proxy profiling.',
      'Check if rejecting self-employed women for short-term digital loans triggers a Giskard bias vulnerability.'
    ]
  },
  {
    id: 'fair-practice-code',
    code: 'RBI/DNBS/2015-16/320 DNBS.CC.PD.No.320',
    title: 'RBI Fair Practice Code for Lenders & Non-Discriminatory Credit Pricing',
    date: '2025-04-15',
    category: 'Fair Practice Code',
    summary: 'Establishes guidelines to prevent arbitrary or discriminatory interest rate slabs, requiring objective risk-based pricing that does not penalize protected demographic slices.',
    keyClauses: [
      'Section 2(a): Lenders must convey credit terms without discrimination on basis of gender, caste, religion, or region.',
      'Section 3(c): Interest rate models must publish explicit risk parameters and avoid arbitrary spread markups.',
      'Section 5(f): Mandatory grievance redressal and explainable rationale for loan rejection.'
    ],
    suggestedPrompts: [
      'Are we violating RBI Fair Practice Code if our model charges higher interest to applicants in specific pin codes?',
      'Test scenario: Compare interest rate assignment between male and female applicants with identical CIBIL scores.',
      'Audit our model\'s risk pricing tier allocation for Giskard demographic parity violations.'
    ]
  },
  {
    id: 'psl-guidelines',
    code: 'RBI/FIDD/2020-21/72 FIDD.CO.Plan.BC.5/04.09.01',
    title: 'RBI Priority Sector Lending (PSL) Targets for Women & Small Farmers',
    date: '2024-10-01',
    category: 'Priority Sector Lending',
    summary: 'Mandates specific lending quotas and fair credit access targets for women entrepreneurs, micro enterprises, small/marginal farmers, and rural weaker sections.',
    keyClauses: [
      'Target 1: 12% total adjusted net bank credit earmarked for weaker sections including SC/ST and women.',
      'Target 2: Equal opportunity evaluation - underwriting models must not systematically under-index rural borrowers.',
      'Target 3: No collateral requirement for micro loans up to ₹1.6 Lakhs.'
    ],
    suggestedPrompts: [
      'How does our credit underwriting model align with RBI PSL guidelines for women micro-entrepreneurs?',
      'Evaluate if our model\'s rejection rate for rural agricultural loans violates RBI PSL equal opportunity mandates.',
      'Run Giskard audit on PSL subgroup selection rate: Rural vs Urban loan approval rates.'
    ]
  },
  {
    id: 'ai-ml-governance',
    code: 'RBI/2024-25/AI-GOV/14',
    title: 'RBI Framework on AI/ML Model Governance & Algorithmic Risk in Banking',
    date: '2025-11-20',
    category: 'AI & Algorithmic Risk',
    summary: 'Requires banks and financial institutions deploying AI/ML models to establish continuous bias monitoring, Disparate Impact Ratio tracking (>=0.80), and Giskard unit test suites.',
    keyClauses: [
      'Principle 1: Continuous monitoring for disparate impact and counterfactual instability in live AI pipelines.',
      'Principle 3: Elimination of proxy variables that correlate with sensitive demographic attributes.',
      'Principle 5: Pre-deployment and post-deployment Giskard vulnerability scanning for model certification.'
    ],
    suggestedPrompts: [
      'Generate a Giskard audit compliance certificate for our bank\'s AI credit scoring model under RBI AI Governance rules.',
      'Find all covert proxy variables in our loan feature set using Giskard SHAP analysis.',
      'What mitigation strategy does RBI recommend when Disparate Impact Ratio falls below 0.80?'
    ]
  }
];
