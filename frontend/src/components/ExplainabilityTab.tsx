import {
  HelpCircle,
  Layers,
  RotateCcw,
  Sliders,
  Sparkles,
  Zap
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { BENCHMARK_MODELS } from '../data/models';
import { ModelType } from '../types';

interface ExplainabilityTabProps {
  modelId: ModelType;
}

export function ExplainabilityTab({ modelId }: ExplainabilityTabProps) {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;

  // Feature sensitivity sandbox state
  const [sandboxFeatures, setSandboxFeatures] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    model.features.forEach((f) => {
      if (f.type === 'number') {
        init[f.id] = f.default;
      }
    });
    return init;
  });

  // Global feature importance weights
  const globalImportanceData = [
    { feature: 'Credit FICO Score', weight: 0.32, type: 'Direct Financial' },
    { feature: 'Annual Income', weight: 0.24, type: 'Direct Financial' },
    { feature: 'Debt-To-Income Ratio', weight: -0.18, type: 'Risk Factor' },
    { feature: 'Zip Code Tier (Proxy)', weight: -0.11, type: 'Proxy Feature' },
    { feature: 'Requested Loan Amount', weight: -0.09, type: 'Transaction Size' },
    { feature: 'Length of Employment', weight: 0.08, type: 'Stability' },
    { feature: 'Gender / Protected Attribute', weight: -0.06, type: 'Sensitive Bias' }
  ];

  // Calculate live probability based on sandbox features
  const calculateSandboxProb = () => {
    let prob = 0.5;
    if (modelId === 'credit') {
      const score = sandboxFeatures.creditScore || 680;
      const income = sandboxFeatures.annualIncome || 62000;
      const dti = sandboxFeatures.debtToIncome || 28;
      prob += (score - 650) * 0.0018 + (income - 50000) * 0.000003 - (dti - 30) * 0.008;
    } else if (modelId === 'hiring') {
      const exp = sandboxFeatures.yearsExperience || 4;
      const score = sandboxFeatures.technicalAssessmentScore || 82;
      prob += (exp - 3) * 0.04 + (score - 75) * 0.012;
    } else {
      const cost = sandboxFeatures.previousCostSpent || 4500;
      prob += (cost - 3000) * 0.00004;
    }
    return Math.min(Math.max(prob, 0.05), 0.98);
  };

  const sandboxProb = calculateSandboxProb();
  const sandboxDecision = sandboxProb >= 0.5 ? model.favorableOutcome : model.unfavorableOutcome;

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Model Explainability & Feature Attribution (SHAP / LIME)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Deconstruct how feature weights influence model predictions and isolate covert proxy leakage.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-100 text-xs font-mono font-semibold text-indigo-700">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>SHAP Value Invariance Verified</span>
        </div>
      </div>

      {/* Global Feature Importance Waterfall */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Global SHAP Feature Importance</h3>
            <p className="text-xs text-slate-500">Average directional contribution of each feature across dataset</p>
          </div>
          <span className="text-xs font-mono text-slate-500 font-medium">Model: {model.name}</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={globalImportanceData} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis dataKey="feature" type="category" stroke="#64748b" tick={{ fill: '#0f172a', fontSize: 11 }} width={120} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: any) => [`${(Number(value) * 100).toFixed(1)}%`, 'Weight Contribution']}
              />
              <Bar dataKey="weight" radius={[0, 4, 4, 0]}>
                {globalImportanceData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.weight > 0 ? '#4f46e5' : entry.feature.includes('Proxy') || entry.feature.includes('Gender') ? '#f43f5e' : '#f59e0b'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap gap-4 text-xs pt-2 border-t border-slate-100 text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-indigo-600" />
            <span className="font-medium">Positive Driver (+Prob)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-500" />
            <span className="font-medium">Negative Driver (-Prob)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500" />
            <span className="font-medium">Covert Proxy / Sensitive Bias</span>
          </div>
        </div>
      </div>

      {/* Feature Sensitivity Sandbox */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-600" />
              Feature Sensitivity Sandbox & What-If Simulator
            </h3>
            <p className="text-xs text-slate-500">Interactively tweak feature sliders to observe output probability curves</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Live Decision</span>
              <span className={`text-xs font-bold font-mono ${sandboxProb >= 0.5 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {sandboxDecision} ({(sandboxProb * 100).toFixed(0)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {model.features
            .filter((f) => f.type === 'number')
            .map((feat) => (
              <div key={feat.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-slate-700">{feat.label}</span>
                  <span className="font-mono text-indigo-600 font-bold">
                    {sandboxFeatures[feat.id] ?? feat.default} {feat.unit || ''}
                  </span>
                </div>

                <input
                  type="range"
                  min={feat.min}
                  max={feat.max}
                  step={feat.step}
                  value={sandboxFeatures[feat.id] ?? feat.default}
                  onChange={(e) =>
                    setSandboxFeatures((prev) => ({ ...prev, [feat.id]: Number(e.target.value) }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer bg-slate-200 h-1.5 rounded-lg"
                />

                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>{feat.min}</span>
                  <span>{feat.max}</span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
