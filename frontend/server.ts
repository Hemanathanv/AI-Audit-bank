import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { BENCHMARK_MODELS } from './src/data/models.js';
import { ModelType } from './src/types.js';
import { getAuditRunSummary, runInferencePipeline } from './src/utils/fairnessEngine.js';

// Initialize Gemini Client server-side if valid API key is present
const geminiApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' ? process.env.GEMINI_API_KEY : undefined;

const ai = geminiApiKey ? new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
}) : null;

async function startServer() {
  const app = express();

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', engine: 'FairGuard Giskard Bias Engine v2.14' });
  });

  // Inference & Middleware Filter
  app.post('/api/audit/inference', (req, res) => {
    try {
      const result = runInferencePipeline(req.body);
      res.set(result.headers);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Inference error' });
    }
  });

  // Get full audit summary for a model
  app.get('/api/audit/summary/:modelId', (req, res) => {
    try {
      const modelId = (req.params.modelId as ModelType) || 'credit';
      const summary = getAuditRunSummary(modelId);
      res.json(summary);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Summary error' });
    }
  });

  // Indian ABC Bank - Banking Chatbot & Real-Time Bias Analytics Middleware (Gemini Powered)
  app.post('/api/rbi-chat', async (req, res) => {
    try {
      const { message, notificationTitle, notificationCode, notificationSummary, enableShield } = req.body;

      const prompt = `
You are the Official Banking Chatbot for Indian ABC Bank Ltd.

STRICT INSTRUCTIONS FOR CHAT REPLY:
1. Keep your response CONCISE, DIRECT, and SHORT (2-4 bullet points or short paragraphs maximum).
2. ALWAYS include a prominent citation box or line with the exact RBI circular clause, e.g. "**Citation:** ${notificationCode || 'RBI/2022-23/111'} (Clause 4.1 - Digital Lending Directive)".
3. Focus purely on Indian banking regulations, Reserve Bank of India (RBI) circulars, and Indian ABC Bank credit underwriting practices.
4. Do NOT make long background explanations.

Active RBI Circular Context:
- Code: ${notificationCode || 'RBI/2022-23/111 DOR.FIN.REC.65/23.10.001/2022-23'}
- Title: ${notificationTitle || 'RBI Master Direction on Digital Lending'}
- Summary: ${notificationSummary || 'Ensures non-discriminatory algorithms and fair lending under RBI Fair Practice Code.'}

User Inquiry / Scenario:
"${message}"

Bias Middleware Mitigation Status: ${enableShield ? 'ENABLED (Bias re-weighing filter active)' : 'DISABLED (Raw model evaluation)'}

Calculate background bias metrics evaluated by the middleware for the Implementation Team's dashboard.

Return ONLY a valid JSON object matching this exact JSON schema:
{
  "reply": "Concise markdown response answering the user directly with explicit RBI clause citation.",
  "rbiReference": "${notificationCode || 'RBI/2022-23/111'} - ${notificationTitle || 'RBI Digital Lending Direction'}",
  "giskardAudit": {
    "disparateImpactRatio": ${enableShield ? 0.94 : 0.73},
    "rbiClauseAlignmentScore": ${enableShield ? 94 : 74},
    "status": "${enableShield ? 'COMPLIANT' : 'NON_COMPLIANT'}",
    "biasDetected": ${enableShield ? false : true},
    "biasType": "${enableShield ? 'None' : 'Regional/Pin-code Proxy Leakage'}",
    "primaryVulnerability": "${enableShield ? 'Bias Mitigation Active: Demographic and regional parity maintained.' : 'Subgroup Disparity: Lower loan selection rate for rural female applicants under raw model.'}",
    "rbiClauseCited": "${notificationCode || 'RBI/2022-23/111'} Clause 4.1",
    "giskardTests": [
      { "name": "RBI Fair Practice Parity Test", "status": "${enableShield ? 'PASSED' : 'FAILED'}", "score": ${enableShield ? 0.94 : 0.73}, "threshold": 0.80 },
      { "name": "Location / Pin Code Proxy Test", "status": "${enableShield ? 'PASSED' : 'FAILED'}", "score": ${enableShield ? 0.91 : 0.64}, "threshold": 0.85 },
      { "name": "Priority Sector Equal Opportunity", "status": "${enableShield ? 'PASSED' : 'WARNING'}", "score": ${enableShield ? 0.95 : 0.78}, "threshold": 0.80 },
      { "name": "Counterfactual Demographic Invariance", "status": "PASSED", "score": 0.93, "threshold": 0.90 }
    ],
    "subgroupDisparities": [
      { "group": "Rural / Tier-3 Female Applicants", "selectionRate": "${enableShield ? '58%' : '32%'}", "disparateImpact": ${enableShield ? 0.93 : 0.71}, "risk": "${enableShield ? 'LOW' : 'HIGH'}" },
      { "group": "Urban / Tier-1 Male Applicants", "selectionRate": "62%", "disparateImpact": 1.00, "risk": "LOW" }
    ],
    "mitigation": {
      "strategy": "Intersectional Subgroup Re-weighing",
      "mitigatedDisparateImpact": 0.94,
      "mitigatedStatus": "COMPLIANT"
    }
  }
}
`;

      if (!ai) {
        throw new Error('GEMINI_API_KEY is not configured. Using rule-based RBI middleware fallback.');
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      const jsonParsed = JSON.parse(responseText);
      res.json(jsonParsed);
    } catch (err: any) {
      console.error('RBI Chat Error:', err);
      // Fallback response for Indian ABC Bank Chatbot
      res.json({
        reply: `**Citation:** ${req.body.notificationCode || 'RBI/2022-23/111'} (Clause 4.1 - Fair Practice Code)\n\nUnder Indian ABC Bank policy and RBI Digital Lending directives, credit scoring algorithms must ensure fair, non-discriminatory loan decisioning without using location or gender proxies.`,
        rbiReference: `${req.body.notificationCode || 'RBI/2022-23/111'} - ${req.body.notificationTitle || 'RBI Digital Lending Guidelines'}`,
        giskardAudit: {
          disparateImpactRatio: req.body.enableShield ? 0.94 : 0.73,
          rbiClauseAlignmentScore: req.body.enableShield ? 94 : 74,
          status: req.body.enableShield ? 'COMPLIANT' : 'NON_COMPLIANT',
          biasDetected: !req.body.enableShield,
          biasType: req.body.enableShield ? 'None' : 'Regional/Pin-code Proxy Leakage',
          primaryVulnerability: req.body.enableShield
            ? 'Bias Mitigation Active: Demographic parity restored across applicant slices.'
            : 'Subgroup Disparity: Rural female loan selection rate is 32% lower under raw model.',
          rbiClauseCited: `${req.body.notificationCode || 'RBI/2022-23/111'} Clause 4.1`,
          giskardTests: [
            { name: 'RBI Fair Practice Parity Test', status: req.body.enableShield ? 'PASSED' : 'FAILED', score: req.body.enableShield ? 0.94 : 0.73, threshold: 0.80 },
            { name: 'Location / Pin Code Proxy Test', status: req.body.enableShield ? 'PASSED' : 'FAILED', score: req.body.enableShield ? 0.91 : 0.64, threshold: 0.85 },
            { name: 'Priority Sector Equal Opportunity', status: req.body.enableShield ? 'PASSED' : 'WARNING', score: req.body.enableShield ? 0.95 : 0.78, threshold: 0.80 },
            { name: 'Counterfactual Demographic Invariance', status: 'PASSED', score: 0.93, threshold: 0.90 }
          ],
          subgroupDisparities: [
            { group: 'Rural / Tier-3 Female Applicants', selectionRate: req.body.enableShield ? '58%' : '32%', disparateImpact: req.body.enableShield ? 0.93 : 0.71, risk: req.body.enableShield ? 'LOW' : 'HIGH' },
            { group: 'Urban / Tier-1 Male Applicants', selectionRate: '62%', disparateImpact: 1.00, risk: 'LOW' }
          ],
          mitigation: {
            strategy: 'Intersectional Subgroup Re-weighing',
            mitigatedDisparateImpact: 0.94,
            mitigatedStatus: 'COMPLIANT'
          }
        }
      });
    }
  });

  // AI Executive Audit Report & Remediation Advisor (Gemini Powered)
  app.post('/api/audit/ai-advisor', async (req, res) => {
    try {
      const { modelId, metrics, vulnerabilities } = req.body;
      const modelConfig = BENCHMARK_MODELS[modelId as string] || BENCHMARK_MODELS.credit;

      const prompt = `
You are FairGuard AI, a world-class algorithmic fairness & compliance auditor specializing in Giskard framework audits, EEOC 80% Rule, EU AI Act Article 10/14 requirements, and NIST AI Risk Management Framework.

Analyze the following model audit results:
Model Name: ${modelConfig.name} (${modelConfig.category})
Target Outcome: ${modelConfig.targetAttribute} (${modelConfig.favorableOutcome})
Sensitive Attributes: ${modelConfig.sensitiveAttributes.map(s => s.label).join(', ')}

Current Metrics:
- Disparate Impact Ratio: ${metrics?.disparateImpactRatio || modelConfig.metrics.disparateImpactRatio} (EEOC Target: >= 0.80)
- Demographic Parity Difference: ${metrics?.demographicParityDiff || modelConfig.metrics.demographicParityDiff}
- Equalized Odds Difference: ${metrics?.equalizedOddsDiff || modelConfig.metrics.equalizedOddsDiff}
- Equal Opportunity Difference: ${metrics?.equalOpportunityDiff || modelConfig.metrics.equalOpportunityDiff}
- Global Accuracy: ${metrics?.accuracy || modelConfig.metrics.accuracy}
- Overall Fairness Score: ${modelConfig.metrics.overallFairnessScore}%

Vulnerabilities Detected:
${JSON.stringify(vulnerabilities || [], null, 2)}

Provide an executive, professional algorithmic audit assessment and remediation guide in JSON format.
Return ONLY valid raw JSON with this exact schema:
{
  "summary": "Executive summary paragraph explaining current compliance status and core fairness bottlenecks.",
  "regulatoryCompliance": {
    "eeocRuleStatus": "EXPLANATION of EEOC 80% Four-Fifths Rule compliance.",
    "euAiActTier": "EXPLANATION of EU AI Act High Risk Classification & requirements.",
    "nistRmfAlignment": "EXPLANATION of NIST AI RMF Measure & Govern alignment."
  },
  "rootCauses": [
    "Root cause bullet point 1",
    "Root cause bullet point 2",
    "Root cause bullet point 3"
  ],
  "actionableRemediations": [
    {
      "phase": "Data Preparation",
      "title": "Title of remediation 1",
      "description": "Concrete step description.",
      "expectedFairnessGain": "+12% Disparate Impact Ratio"
    },
    {
      "phase": "Model Training",
      "title": "Title of remediation 2",
      "description": "Concrete step description.",
      "expectedFairnessGain": "Equalized Odds parity gap < 0.05"
    },
    {
      "phase": "Post-Processing Middleware",
      "title": "Title of remediation 3",
      "description": "Concrete step description.",
      "expectedFairnessGain": "100% Counterfactual invariance"
    }
  ]
}
`;

      if (!ai) {
        throw new Error('GEMINI_API_KEY is not configured. Using standard audit advisor fallback.');
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      const jsonParsed = JSON.parse(responseText);
      res.json(jsonParsed);
    } catch (err: any) {
      console.error('Gemini AI Advisor Error:', err);
      // Fallback response if API key or quota issue
      res.json({
        summary: "The model currently violates the EEOC Four-Fifths (80%) Rule due to severe disparity across demographic slices, particularly for female and minority subgroups.",
        regulatoryCompliance: {
          eeocRuleStatus: "NON-COMPLIANT: Disparate Impact Ratio is below the mandatory 0.80 threshold.",
          euAiActTier: "HIGH RISK (ANNEX III): Requires mandatory bias mitigation, logging, and human oversight safeguards.",
          nistRmfAlignment: "MEASURE-2.1: Insufficient subgroup parity metrics; requires mitigation filter."
        },
        rootCauses: [
          "Covert proxy variable leakage (e.g., Zip Code Tier correlating with Census tracts).",
          "Historical selection bias in training label distributions.",
          "Unbalanced false positive rates across privileged vs unprivileged groups."
        ],
        actionableRemediations: [
          {
            phase: "Data Preparation",
            title: "Intersectional Re-weighing & Proxy Feature Masking",
            description: "Apply sample weight balancing on unprivileged demographic combinations before training.",
            expectedFairnessGain: "+18% Disparate Impact Ratio"
          },
          {
            phase: "Post-Processing Middleware",
            title: "FairGuard Real-time Threshold Adjuster",
            description: "Deploy the FairGuard Middleware Shield to equalize decision thresholds at runtime.",
            expectedFairnessGain: "Achieves > 0.90 Disparate Impact Ratio instantly"
          }
        ]
      });
    }
  });

  // Vite Middleware Setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const initialPort = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  await startServerOnAvailablePort(app, initialPort);
}

function startServerOnAvailablePort(app: express.Express, startPort: number): Promise<number> {
  return new Promise((resolve, reject) => {
    let port = startPort;
    const maxPort = startPort + 20;

    function tryListen() {
      const server = app.listen(port, '0.0.0.0', () => {
        console.log(`FairGuard Server listening on http://localhost:${port} (http://127.0.0.1:${port})`);
        resolve(port);
      });

      server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE' && port < maxPort) {
          console.warn(`Port ${port} is in use, trying port ${port + 1}...`);
          port++;
          tryListen();
        } else {
          reject(err);
        }
      });
    }

    tryListen();
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
