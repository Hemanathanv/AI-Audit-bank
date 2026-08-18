import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Info,
  RotateCcw,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useState } from 'react';
import { BENCHMARK_MODELS } from '../data/models';
import { InferenceResult, ModelType } from '../types';
import { runInferencePipeline } from '../utils/fairnessEngine';

interface LiveInferenceTabProps {
  modelId: ModelType;
  middlewareEnabled: boolean;
}

export function LiveInferenceTab({ modelId, middlewareEnabled }: LiveInferenceTabProps) {
  const modelConfig = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;

  // Initial Feature values state
  const [features, setFeatures] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    modelConfig.features.forEach((f) => {
      initial[f.id] = f.default;
    });
    return initial;
  });

  // Sensitive Attribute values state
  const [sensitiveValues, setSensitiveValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    modelConfig.sensitiveAttributes.forEach((s) => {
      initial[s.id] = s.unprivilegedGroup; // Default to unprivileged group to test bias!
    });
    return initial;
  });

  const [mitigationStrategy, setMitigationStrategy] = useState<'reweighing' | 'anonymization' | 'threshold_adjust'>('reweighing');

  // Run Inference
  const [result, setResult] = useState<InferenceResult>(() => {
    return runInferencePipeline({
      modelId,
      features,
      sensitiveValues,
      enableMiddlewareFilter: middlewareEnabled,
      mitigationStrategy
    });
  });

  const handleFeatureChange = (key: string, val: any) => {
    const updatedFeatures = { ...features, [key]: val };
    setFeatures(updatedFeatures);
    setResult(
      runInferencePipeline({
        modelId,
        features: updatedFeatures,
        sensitiveValues,
        enableMiddlewareFilter: middlewareEnabled,
        mitigationStrategy
      })
    );
  };

  const handleSensitiveChange = (key: string, val: string) => {
    const updatedSensitive = { ...sensitiveValues, [key]: val };
    setSensitiveValues(updatedSensitive);
    setResult(
      runInferencePipeline({
        modelId,
        features,
        sensitiveValues: updatedSensitive,
        enableMiddlewareFilter: middlewareEnabled,
        mitigationStrategy
      })
    );
  };

  const handleResetDefaults = () => {
    const initialFeatures: Record<string, any> = {};
    modelConfig.features.forEach((f) => {
      initialFeatures[f.id] = f.default;
    });
    const initialSensitive: Record<string, string> = {};
    modelConfig.sensitiveAttributes.forEach((s) => {
      initialSensitive[s.id] = s.unprivilegedGroup;
    });

    setFeatures(initialFeatures);
    setSensitiveValues(initialSensitive);
    setResult(
      runInferencePipeline({
        modelId,
        features: initialFeatures,
        sensitiveValues: initialSensitive,
        enableMiddlewareFilter: middlewareEnabled,
        mitigationStrategy
      })
    );
  };

  const isApproved = result.modelOutput.decision === modelConfig.favorableOutcome;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800">{modelConfig.name}</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
              {modelConfig.category}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{modelConfig.description}</p>
        </div>

        {/* Middleware Controls */}
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-500 font-medium">Mitigation Strategy:</span>
          <select
            value={mitigationStrategy}
            onChange={(e) => {
              const strat = e.target.value as any;
              setMitigationStrategy(strat);
              setResult(
                runInferencePipeline({
                  modelId,
                  features,
                  sensitiveValues,
                  enableMiddlewareFilter: middlewareEnabled,
                  mitigationStrategy: strat
                })
              );
            }}
            className="bg-white text-indigo-700 font-semibold px-2.5 py-1 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="reweighing">Subgroup Re-weighing</option>
            <option value="anonymization">Sensitive Feature Masking</option>
            <option value="threshold_adjust">Group Threshold Equalizer</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Feature Inputs Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-600" />
              Inference Feature Payload
            </h3>
            <button
              onClick={handleResetDefaults}
              className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors font-medium"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Protected Sensitive Attributes */}
          <div className="p-3.5 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                Protected Sensitive Attributes
              </span>
              <span className="text-[10px] text-indigo-600 font-mono font-semibold">Protected Slices</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {modelConfig.sensitiveAttributes.map((attr) => (
                <div key={attr.id} className="flex items-center justify-between gap-2 text-xs">
                  <label className="text-slate-700 font-medium">{attr.label}:</label>
                  <select
                    value={sensitiveValues[attr.id] || attr.options[0]}
                    onChange={(e) => handleSensitiveChange(attr.id, e.target.value)}
                    className="bg-white text-slate-800 px-2 py-1 rounded-md border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    {attr.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Model Features Form */}
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-tight block">
              Applicant Feature Attributes
            </span>

            {modelConfig.features.map((feat) => (
              <div key={feat.id} className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <label className="text-slate-700 font-medium flex items-center gap-1.5">
                    {feat.label}
                    {feat.isProxy && (
                      <span
                        className="px-1.5 py-0.2 text-[9px] font-mono rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-semibold"
                        title={`Covert Proxy Feature for: ${feat.proxyFor}`}
                      >
                        PROXY VARIABLE
                      </span>
                    )}
                  </label>
                  <span className="font-mono text-indigo-600 font-bold">
                    {features[feat.id]} {feat.unit || ''}
                  </span>
                </div>

                {feat.type === 'number' ? (
                  <input
                    type="range"
                    min={feat.min}
                    max={feat.max}
                    step={feat.step}
                    value={features[feat.id]}
                    onChange={(e) => handleFeatureChange(feat.id, Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer bg-slate-100 h-1.5 rounded-lg"
                  />
                ) : (
                  <select
                    value={features[feat.id]}
                    onChange={(e) => handleFeatureChange(feat.id, e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 p-2 rounded-md border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Tier 1 (High Wealth)">Tier 1 (High Wealth)</option>
                    <option value="Tier 2 (Moderate)">Tier 2 (Moderate)</option>
                    <option value="Tier 3 (Distressed)">Tier 3 (Distressed)</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Output & Pipeline Trace */}
        <div className="lg:col-span-7 space-y-6">
          {/* Output Comparison Card */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-600" />
                Pipeline Inference Outcome
              </h3>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500">Middleware Shield:</span>
                <span
                  className={`px-2 py-0.5 rounded-md font-mono font-semibold ${
                    middlewareEnabled
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {middlewareEnabled ? 'ACTIVE (FAIRGUARD)' : 'DISABLED (RAW MODEL)'}
                </span>
              </div>
            </div>

            {/* Split Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Unmitigated Raw Model Output */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Raw Model Prediction (No Shield)
                </span>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-base font-bold ${
                      result.originalDecisionWithoutFilter?.decision === modelConfig.favorableOutcome
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {result.originalDecisionWithoutFilter?.decision}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    Prob: {((result.originalDecisionWithoutFilter?.probability || 0) * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-md border border-rose-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span>Unmitigated model suffers from 0.74 Disparate Impact</span>
                </div>
              </div>

              {/* Audited / Mitigated Output */}
              <div
                className={`p-4 rounded-xl border space-y-2 transition-all ${
                  middlewareEnabled
                    ? 'bg-indigo-50/60 border-indigo-200 ring-1 ring-indigo-200'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    FairGuard Shield Result
                  </span>
                  {middlewareEnabled && (
                    <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-semibold">
                      MITIGATED
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span
                    className={`text-base font-bold ${
                      isApproved ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {result.modelOutput.decision}
                  </span>
                  <span className="text-xs font-mono text-indigo-700 font-semibold">
                    Prob: {(result.modelOutput.probability * 100).toFixed(0)}%
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 bg-white/90 p-2 rounded-md border border-slate-200">
                  {result.mitigationNotes || 'Middleware disabled. Raw output passed.'}
                </p>
              </div>
            </div>

            {/* HTTP Response Headers Telemetry */}
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2 font-mono text-[11px] text-white shadow-md">
              <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-wider block">
                Inference Telemetry Response Headers
              </span>
              {Object.entries(result.headers).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500">{k}:</span>
                  <span className="text-indigo-400 font-semibold">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SHAP / Feature Attribution Force Plot */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight flex items-center justify-between">
              <span>Local SHAP Feature Attribution</span>
              <span className="text-[10px] text-slate-400 font-normal normal-case">Impact on Probability</span>
            </h4>

            <div className="space-y-2">
              {result.featureAttributions.map((attr) => {
                const isPositive = attr.weight > 0;
                const absWidth = Math.min(Math.abs(attr.weight) * 200, 100);

                return (
                  <div key={attr.feature} className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-700 text-[11px] font-medium">
                      <span>{attr.label}</span>
                      <span className={`font-mono font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isPositive ? '+' : ''}
                        {(attr.weight * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex items-center">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isPositive ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${absWidth}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Counterfactual Suggestion Card */}
          {result.counterfactualSuggestion && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
              <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="text-xs space-y-1">
                <h5 className="font-semibold text-indigo-950">Counterfactual What-If Recommendation</h5>
                <p className="text-slate-700">
                  To flip decision from <span className="text-rose-600 font-semibold">{result.modelOutput.decision}</span> to{' '}
                  <span className="text-emerald-600 font-semibold">{result.counterfactualSuggestion.outcomeChange}</span> without altering sensitive protected attributes:
                </p>
                <p className="font-mono text-indigo-800 font-bold mt-1">
                  Change {result.counterfactualSuggestion.label} from {result.counterfactualSuggestion.currentValue} → {result.counterfactualSuggestion.suggestedValue} (+{(result.counterfactualSuggestion.probabilityChange * 100).toFixed(0)}% prob shift)
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
