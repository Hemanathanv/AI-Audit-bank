import { Activity, ArrowRight, ShieldCheck, Cpu, BarChart3, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function ArchitectureDiagramModal({ isOpen, onClose }: Props) {
  const [selectedNode, setSelectedNode] = useState<string | null>('middleware');

  if (!isOpen) return null;

  const nodeDetails: Record<string, { title: string; subtitle: string; desc: string; details: string[] }> = {
    frontend: {
      title: 'Frontend (React Client)',
      subtitle: 'User Interface & Analytics Dashboard',
      desc: 'Interactive UI for live model testing, visual metrics dashboard, feature attribution force plots, and executive audit reports.',
      details: [
        'Renders real-time bias telemetry headers',
        'Displays SHAP/LIME waterfall explainability plots',
        'Configures custom pipeline filter rules & thresholds',
        'Generates printable compliance reports'
      ]
    },
    middleware: {
      title: 'Middleware / Pipeline Filter',
      subtitle: 'Inference Interceptor & Mitigation Shield',
      desc: 'Sits between client applications and AI model endpoints. Intercepts inference requests in under 12ms to detect and neutralize algorithmic bias.',
      details: [
        'Anonymizes sensitive protected attributes (Gender, Race, Age)',
        'Detects and dampens covert proxy features (Zip Code, University)',
        'Applies runtime sample re-weighing & threshold balancing',
        'Attaches X-FairGuard-Bias-Score & Disparate Impact HTTP headers'
      ]
    },
    engine: {
      title: 'Bias Audit Engine (Giskard)',
      subtitle: 'Automated Slicing & Test Suite Runner',
      desc: 'Runs continuous vulnerability scans across dataset slices to catch intersectional bias, spurious correlations, and counterfactual instability.',
      details: [
        'Evaluates EEOC Four-Fifths (80%) Rule compliance',
        'Identifies high-risk demographic slice vulnerabilities',
        'Executes automated fairness & robustness unit test suites',
        'Calculates Demographic Parity, Equalized Odds & Disparate Impact'
      ]
    },
    inference: {
      title: 'Model Inference Endpoint',
      subtitle: 'Target Classifier / LLM Endpoint',
      desc: 'The core machine learning model (XGBoost, Neural Net, Random Forest, or LLM) being evaluated for fairness.',
      details: [
        'Receives sanitized feature payload from Middleware Filter',
        'Outputs raw decision probability & confidence scores',
        'Works with any REST API, Python SDK, or cloud endpoint',
        'Supports Credit Scoring, Hiring AI, Healthcare & Recidivism models'
      ]
    },
    metricsUi: {
      title: 'Response + Bias Metrics UI',
      subtitle: 'Combined Delivery Payload',
      desc: 'Returns the audited decision response enriched with explainability breakdowns, counterfactual suggestions, and regulatory compliance status.',
      details: [
        'Seamless integration without modifying legacy backend code',
        'Includes what-if counterfactual remediation advice',
        'EU AI Act & EEOC compliance certification proof',
        'Real-time decision auditing log retention'
      ]
    }
  };

  const currentNode = selectedNode ? nodeDetails[selectedNode] : nodeDetails.middleware;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-6 text-slate-100 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">System Architecture Flow</h2>
              <p className="text-xs text-slate-400">Pipeline Filter & Giskard Audit Engine Integration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Diagram Flow Visualizer */}
        <div className="my-6 p-6 bg-slate-950/80 rounded-xl border border-slate-800/80">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Column 1: Frontend */}
            <div
              onClick={() => setSelectedNode('frontend')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedNode === 'frontend'
                  ? 'bg-indigo-950/60 border-indigo-500/80 ring-2 ring-indigo-500/30'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Step 1</span>
                <Activity className="w-4 h-4 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-sm text-slate-200">Frontend (React)</h3>
              <p className="text-xs text-slate-400 mt-1">Live Playground & Visual Dashboards</p>
            </div>

            {/* Column 2: Middleware Filter */}
            <div
              onClick={() => setSelectedNode('middleware')}
              className={`p-4 rounded-xl border cursor-pointer transition-all relative ${
                selectedNode === 'middleware'
                  ? 'bg-teal-950/60 border-teal-500/80 ring-2 ring-teal-500/30'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">Step 2 (Shield)</span>
                <ShieldCheck className="w-4 h-4 text-teal-400" />
              </div>
              <h3 className="font-semibold text-sm text-slate-200">Middleware / Pipeline Filter</h3>
              <p className="text-xs text-slate-400 mt-1">Proxy Interceptor & Mitigation</p>
            </div>

            {/* Column 3: Split Engine & Inference */}
            <div className="flex flex-col gap-3">
              <div
                onClick={() => setSelectedNode('engine')}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedNode === 'engine'
                    ? 'bg-purple-950/60 border-purple-500/80 ring-2 ring-purple-500/30'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-xs text-purple-300">Bias Audit Engine (Giskard)</h4>
                  <BarChart3 className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">Slicing & Vulnerability Scan</p>
              </div>

              <div
                onClick={() => setSelectedNode('inference')}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedNode === 'inference'
                    ? 'bg-amber-950/60 border-amber-500/80 ring-2 ring-amber-500/30'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-xs text-amber-300">Model Inference</h4>
                  <Cpu className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">XGBoost / LLM / Custom API</p>
              </div>
            </div>
          </div>

          {/* Bottom Banner Node: Response + Bias Metrics UI */}
          <div className="flex justify-center mt-4 pt-4 border-t border-slate-800/80">
            <div
              onClick={() => setSelectedNode('metricsUi')}
              className={`w-full max-w-lg p-3 rounded-xl border cursor-pointer transition-all text-center ${
                selectedNode === 'metricsUi'
                  ? 'bg-emerald-950/60 border-emerald-500/80 ring-2 ring-emerald-500/30'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-xs text-emerald-300">Response + Bias Metrics UI</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Enriched Payload with Compliance Headers & SHAP Explanations</p>
            </div>
          </div>
        </div>

        {/* Selected Node Details Box */}
        {currentNode && (
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h4 className="font-semibold text-slate-200 text-sm">{currentNode.title}</h4>
                <p className="text-xs text-teal-400 font-mono">{currentNode.subtitle}</p>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                Active Component
              </span>
            </div>
            <p className="text-xs text-slate-300 mb-3">{currentNode.desc}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
              {currentNode.details.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-900/80 p-2 rounded border border-slate-800/60">
                  <ArrowRight className="w-3 h-3 text-teal-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
