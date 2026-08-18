import {
  Activity,
  BarChart2,
  Bot,
  Code2,
  FileText,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap
} from 'lucide-react';
import { BENCHMARK_MODELS } from '../data/models';
import { ModelType } from '../types';

interface NavbarProps {
  currentModelId: ModelType;
  onModelChange: (modelId: ModelType) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  middlewareEnabled: boolean;
  onToggleMiddleware: () => void;
  onOpenArchitecture: () => void;
  onOpenUploadModal: () => void;
}

export function Navbar({
  currentModelId,
  onModelChange,
  activeTab,
  onTabChange,
  middlewareEnabled,
  onToggleMiddleware,
  onOpenArchitecture,
  onOpenUploadModal
}: NavbarProps) {
  const currentModel = BENCHMARK_MODELS[currentModelId] || BENCHMARK_MODELS.credit;

  const tabs = [
    { id: 'rbiChat', label: 'RBI Chatbot & Giskard Audit', icon: MessageSquare },
    { id: 'inference', label: 'Live Inference & Proxy', icon: Zap },
    { id: 'metrics', label: 'Fairness Metrics & Slicing', icon: BarChart2 },
    { id: 'explainability', label: 'Explainability & SHAP', icon: Layers },
    { id: 'giskard', label: 'Giskard Audit & Scan', icon: ShieldCheck },
    { id: 'sdk', label: 'API Integration SDK', icon: Code2 },
    { id: 'report', label: 'AI Executive Report', icon: Sparkles }
  ];

  return (
    <header className="bg-white border-b border-slate-200 shadow-xs text-slate-800 sticky top-0 z-40">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Brand Logo & Status */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-xs shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-xl tracking-tight text-slate-800">
                  FairGuard<span className="text-indigo-600">AI</span>
                </h1>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
                  Giskard Engine v2.14
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Algorithmic Fairness Audit, Explainability & Pipeline Filter Shield
              </p>
            </div>
          </div>

          {/* Model Selector & Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            {/* Model Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Target:</span>
              <select
                value={currentModelId}
                onChange={(e) => onModelChange(e.target.value as ModelType)}
                className="bg-transparent text-slate-800 font-medium focus:outline-none cursor-pointer"
              >
                {Object.values(BENCHMARK_MODELS).map((model) => (
                  <option key={model.id} value={model.id} className="bg-white text-slate-800">
                    {model.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Middleware Toggle Button */}
            <button
              onClick={onToggleMiddleware}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-all shadow-xs ${
                middlewareEnabled
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
              }`}
              title="Toggle FairGuard Pipeline Filter Shield for live inference requests"
            >
              <span className={`w-2 h-2 rounded-full ${middlewareEnabled ? 'bg-emerald-300 animate-pulse' : 'bg-slate-400'}`} />
              <span>Shield: {middlewareEnabled ? 'ENABLED' : 'OFF'}</span>
            </button>

            {/* Upload Custom Dataset */}
            <button
              onClick={onOpenUploadModal}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1.5 shadow-xs transition-colors"
              title="Upload Custom Model or CSV Dataset"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Import Dataset</span>
            </button>

            {/* Architecture Flow Button */}
            <button
              onClick={onOpenArchitecture}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1.5 shadow-xs transition-colors"
              title="View Architecture Flow Diagram"
            >
              <Activity className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Flow Diagram</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/80">
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-slate-100 text-indigo-700 font-semibold border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
