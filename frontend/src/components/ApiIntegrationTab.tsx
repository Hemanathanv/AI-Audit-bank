import { Check, Code2, Copy, Terminal, Zap } from 'lucide-react';
import { useState } from 'react';
import { CODE_SNIPPETS } from '../data/codeSnippets';

export function ApiIntegrationTab() {
  const [activeSnippet, setActiveSnippet] = useState<'express' | 'pythonFastApi' | 'curl' | 'giskard'>('express');
  const [copied, setCopied] = useState(false);

  const getSnippetContent = () => {
    switch (activeSnippet) {
      case 'express':
        return CODE_SNIPPETS.expressMiddleware;
      case 'pythonFastApi':
        return CODE_SNIPPETS.pythonFastApi;
      case 'curl':
        return CODE_SNIPPETS.curl;
      case 'giskard':
        return CODE_SNIPPETS.giskardSdk;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getSnippetContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">API Integration & Pipeline Middleware SDKs</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Integrate FairGuard Pipeline Filter Shield into any AI model stack in under 5 minutes.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-3.5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Code!' : 'Copy Code Snippet'}</span>
        </button>
      </div>

      {/* Code Snippet Selector Tabs */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="flex border-b border-slate-200 bg-slate-50 p-2 overflow-x-auto gap-2">
          <button
            onClick={() => setActiveSnippet('express')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
              activeSnippet === 'express'
                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Node.js / Express Middleware
          </button>

          <button
            onClick={() => setActiveSnippet('pythonFastApi')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
              activeSnippet === 'pythonFastApi'
                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Python FastAPI Filter
          </button>

          <button
            onClick={() => setActiveSnippet('curl')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
              activeSnippet === 'curl'
                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            cURL HTTP Proxy
          </button>

          <button
            onClick={() => setActiveSnippet('giskard')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
              activeSnippet === 'giskard'
                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Python Giskard Audit Script
          </button>
        </div>

        {/* Code Display Area (Dark Terminal View) */}
        <div className="p-5 bg-slate-900 font-mono text-xs overflow-x-auto text-slate-200 leading-relaxed">
          <pre>{getSnippetContent()}</pre>
        </div>
      </div>

      {/* Integration Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1.5">
          <span className="text-xs font-mono font-bold text-indigo-600">01. Install SDK</span>
          <h4 className="font-semibold text-slate-800 text-xs">npm install @fairguard/express-sdk</h4>
          <p className="text-xs text-slate-500">Zero native dependencies. Works seamlessly with Express v4 or Express v5.</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1.5">
          <span className="text-xs font-mono font-bold text-indigo-600">02. Attach Shield</span>
          <h4 className="font-semibold text-slate-800 text-xs">app.use(fairGuard.pipelineFilter())</h4>
          <p className="text-xs text-slate-500">Intercepts model payloads in under 12ms without disrupting prediction throughput.</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1.5">
          <span className="text-xs font-mono font-bold text-indigo-600">03. Audit Telemetry</span>
          <h4 className="font-semibold text-slate-800 text-xs">Receive X-FairGuard Headers</h4>
          <p className="text-xs text-slate-500">Returns Disparate Impact telemetry headers & SHAP feature attributions on every response.</p>
        </div>
      </div>
    </div>
  );
}
