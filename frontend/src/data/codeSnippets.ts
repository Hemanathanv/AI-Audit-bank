export const CODE_SNIPPETS = {
  expressMiddleware: `// Node.js / Express FairGuard Pipeline Middleware Filter
import express from 'express';
import { createFairGuardFilter } from '@fairguard/express-sdk';

const app = express();
app.use(express.json());

// Initialize FairGuard Middleware
const fairGuard = createFairGuardFilter({
  apiKey: process.env.FAIRGUARD_API_KEY,
  modelId: 'credit_scoring_v2',
  sensitiveAttributes: ['gender', 'ethnicity', 'ageGroup'],
  mitigationStrategy: 'reweighing', // Options: 'reweighing', 'anonymization', 'threshold_adjust'
  auditMode: 'enforce', // 'enforce' or 'shadow'
});

// Intercept model inference pipeline route
app.post('/api/v1/predict', fairGuard.pipelineFilter(), async (req, res) => {
  // Access sanitized feature payload clean of proxy leakage
  const cleanPayload = req.fairGuard.sanitizedPayload;
  
  // Call your internal AI / ML Model
  const modelResponse = await myMlModel.predict(cleanPayload);
  
  // FairGuard post-processing safeguard & audit response header injection
  const auditedResponse = req.fairGuard.applyPostProcessing(modelResponse);
  
  res.set(auditedResponse.headers);
  res.json({
    decision: auditedResponse.decision,
    probability: auditedResponse.probability,
    fairnessAudit: auditedResponse.auditMetadata,
  });
});

app.listen(3000, () => console.log('Model Server with FairGuard Shield running on port 3000'));`,

  pythonFastApi: `# Python FastAPI Pipeline Filter with FairGuard & Giskard Engine
from fastapi import FastAPI, Depends, Request
from fairguard import FairGuardShield, MitigationStrategy
import giskard

app = FastAPI(title="FairGuard Audited Model API")

# Initialize FairGuard Audit Shield
shield = FairGuardShield(
    api_key="fg_live_9f812a38b1",
    model_name="Loan_Approval_XGBoost",
    sensitive_attributes=["gender", "race", "age"],
    mitigation_strategy=MitigationStrategy.REWEIGHING
)

@app.post("/predict")
async def predict(request: Request):
    raw_payload = await request.json()
    
    # 1. Pipeline Filter: Sanitize input & detect covert proxy variables
    filtered_payload, audit_context = shield.filter_request(raw_payload)
    
    # 2. Run Model Inference
    raw_prediction = model.predict_proba(filtered_payload)
    
    # 3. Apply Post-Inference Fairness Adjustments (Disparate Impact Equalizer)
    final_result = shield.enforce_fairness(
        raw_prediction=raw_prediction,
        context=audit_context
    )
    
    return {
        "status": "success",
        "output": final_result.decision,
        "probability": final_result.probability,
        "bias_metrics": {
            "disparate_impact_ratio": final_result.disparate_impact,
            "four_fifths_satisfied": final_result.is_compliant,
            "mitigation_applied": final_result.mitigation_type
        }
    }

# Run automated Giskard bias scan in background / CI pipeline
@app.on_event("startup")
def run_giskard_audit():
    dataset = giskard.Dataset(df, target="loan_status", cat_columns=["gender", "zip_tier"])
    giskard_model = giskard.Model(model, model_type="classification")
    audit_results = shield.run_giskard_scan(giskard_model, dataset)
    print(f"Giskard Scan Score: {audit_results.overall_score}%")`,

  curl: `# cURL Request through FairGuard Proxy Pipeline Filter
curl -X POST "https://api.fairguard.ai/v1/proxy/predict" \\
  -H "Authorization: Bearer fg_live_9f812a38b1" \\
  -H "Content-Type: application/json" \\
  -H "X-FairGuard-Enable-Shield: true" \\
  -d '{
    "model_id": "credit_scoring_v2",
    "features": {
      "creditScore": 680,
      "annualIncome": 62000,
      "debtToIncome": 28,
      "requestedAmount": 25000,
      "zipTier": "Tier 3 (Distressed)"
    },
    "sensitive_attributes": {
      "gender": "Female",
      "ethnicity": "Black/African American"
    }
  }'`,

  giskardSdk: `# Python Giskard Algorithmic Fairness Audit Script
import giskard
from giskard import Dataset, Model
from fairguard.giskard import FairGuardScan, FairnessTestSuite

# Load dataset and model
df = giskard.demo.titanic_df()
dataset = Dataset(df, target="Survived", cat_columns=["Sex", "Pclass", "Embarked"])

def model_predict(df):
    return clf.predict_proba(df)

giskard_model = Model(model_predict, model_type="classification", feature_names=df.columns)

# Run FairGuard Giskard Fairness Scan
scanner = FairGuardScan(
    sensitive_features=["Sex", "Age"],
    fairness_metrics=["disparate_impact", "demographic_parity", "equalized_odds"]
)

scan_results = scanner.analyze(giskard_model, dataset)

# Print Vulnerability Report & EU AI Act Compliance Certificate
scan_results.display()
scan_results.to_html("fairguard_audit_report.html")`
};
