import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Printer,
  RotateCw,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BENCHMARK_MODELS } from '../data/models';
import { AiAdvisorReport, ModelType } from '../types';
import { getAuditRunSummary } from '../utils/fairnessEngine';

interface AiAdvisorReportTabProps {
  modelId: ModelType;
}

export function AiAdvisorReportTab({ modelId }: AiAdvisorReportTabProps) {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;
  const summary = getAuditRunSummary(modelId);

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AiAdvisorReport | null>(null);

  const fetchAiReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/audit/ai-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId,
          metrics: summary.metrics,
          vulnerabilities: summary.vulnerabilities
        })
      });
      const data = await res.json();
      setReport(data);
    } catch (err) {
      console.error('Failed to fetch AI report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAiReport();
  }, [modelId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">
              AI Executive Compliance Audit Report & Remediation Roadmap
            </h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
              Gemini 3.6 Flash Server-Side
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated regulatory compliance analysis across EEOC 80% Rule, EU AI Act Annex III, and NIST AI RMF.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAiReport}
            disabled={loading}
            className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
            <span>Re-analyze</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-white" />
            <span>Print Audit Certificate</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-12 text-center space-y-3">
          <RotateCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-800">Gemini 3.6 Flash Analyzing Model Audit Artifacts...</p>
          <p className="text-xs text-slate-500">Evaluating EEOC 80% Rule, subgroup parity gaps, and proxy features...</p>
        </div>
      ) : report ? (
        <div className="space-y-6 print:text-black">
          {/* Executive Certificate Card */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-indigo-600 block">
                  Official Algorithmic Audit Certificate
                </span>
                <h3 className="text-lg font-extrabold text-slate-800">{model.name}</h3>
                <p className="text-xs text-slate-500">Audit Reference ID: FG-AUDIT-2026-981A</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-right">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Compliance Rating</span>
                <span className="text-xl font-bold font-mono text-amber-600">
                  {summary.complianceStatus.replace('_', ' ')}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-xl border border-slate-200">
              {report.summary}
            </p>
          </div>

          {/* Regulatory Compliance Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <h4 className="font-semibold text-xs text-slate-800">EEOC 80% Four-Fifths Rule</h4>
              </div>
              <p className="text-xs text-slate-600">{report.regulatoryCompliance.eeocRuleStatus}</p>
            </div>

            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <h4 className="font-semibold text-xs text-slate-800">EU AI Act (High-Risk)</h4>
              </div>
              <p className="text-xs text-slate-600">{report.regulatoryCompliance.euAiActTier}</p>
            </div>

            <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <h4 className="font-semibold text-xs text-slate-800">NIST AI RMF Alignment</h4>
              </div>
              <p className="text-xs text-slate-600">{report.regulatoryCompliance.nistRmfAlignment}</p>
            </div>
          </div>

          {/* Root Causes */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-tight text-rose-600">
              Identified Root Cause Drivers of Algorithmic Bias
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {report.rootCauses.map((cause, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                  <span>{cause}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actionable Remediation Roadmap */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Actionable FairGuard Remediation Roadmap
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {report.actionableRemediations.map((rem, idx) => (
                <div key={idx} className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200">
                    {rem.phase}
                  </span>
                  <h4 className="font-semibold text-xs text-slate-800">{rem.title}</h4>
                  <p className="text-xs text-slate-600">{rem.description}</p>
                  <div className="pt-2 border-t border-indigo-100 text-[11px] font-mono text-emerald-700 font-semibold">
                    Expected Gain: {rem.expectedFairnessGain}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
