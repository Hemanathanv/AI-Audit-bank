import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Play,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { useState } from 'react';
import { BENCHMARK_MODELS } from '../data/models';
import { GiskardTestResult, ModelType, VulnerabilityIssue } from '../types';
import { getGiskardTestSuite, getVulnerabilities } from '../utils/fairnessEngine';

interface GiskardAuditTabProps {
  modelId: ModelType;
}

export function GiskardAuditTab({ modelId }: GiskardAuditTabProps) {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;

  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(100);

  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityIssue[]>(() =>
    getVulnerabilities(modelId)
  );
  const [testSuite, setTestSuite] = useState<GiskardTestResult[]>(() =>
    getGiskardTestSuite(modelId)
  );

  const handleRunScan = () => {
    setIsScanning(true);
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setVulnerabilities(getVulnerabilities(modelId));
          setTestSuite(getGiskardTestSuite(modelId));
          return 100;
        }
        return prev + 25;
      });
    }, 400);
  };

  const passedTests = testSuite.filter((t) => t.status === 'PASSED').length;
  const criticalVulns = vulnerabilities.filter((v) => v.severity === 'CRITICAL').length;

  return (
    <div className="space-y-6">
      {/* Top Scan Controls Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">Giskard Automated Vulnerability Scan Engine</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
              v2.14.0
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Scans dataset for hidden intersectional bias, spurious proxy leakage, and counterfactual instability.
          </p>
        </div>

        <button
          onClick={handleRunScan}
          disabled={isScanning}
          className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          {isScanning ? (
            <>
              <RotateCw className="w-4 h-4 animate-spin text-white" />
              <span>Scanning Slices ({scanProgress}%)...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current text-white" />
              <span>Run Full Giskard Audit Scan</span>
            </>
          )}
        </button>
      </div>

      {/* Progress Bar during scan */}
      {isScanning && (
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
          <div
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{ width: `${scanProgress}%` }}
          />
        </div>
      )}

      {/* Audit Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-tight block">Giskard Tests Passed</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-600">
              {passedTests} / {testSuite.length}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({Math.round((passedTests / testSuite.length) * 100)}%)
            </span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-tight block">Critical Vulnerabilities</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-600">{criticalVulns}</span>
            <span className="text-xs text-rose-600 font-medium">Requires Remediation</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-tight block">Audited Dataset Slices</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-indigo-600">142</span>
            <span className="text-xs text-slate-500 font-medium">Subgroup Slices</span>
          </div>
        </div>
      </div>

      {/* Vulnerabilities Feed */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-rose-600" />
            Detected Intersectional Vulnerabilities
          </h3>
          <span className="text-xs font-mono text-slate-500 font-medium">{vulnerabilities.length} Issues Found</span>
        </div>

        <div className="space-y-3">
          {vulnerabilities.map((vuln) => {
            const isCritical = vuln.severity === 'CRITICAL';
            const isHigh = vuln.severity === 'HIGH';

            return (
              <div
                key={vuln.id}
                className={`p-4 rounded-xl border space-y-2 transition-all ${
                  isCritical
                    ? 'bg-rose-50/70 border-rose-200'
                    : isHigh
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : isHigh
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {vuln.severity}
                    </span>
                    <span className="text-xs font-bold text-slate-800">{vuln.category}:</span>
                    <span className="text-xs font-mono text-indigo-700 font-semibold">{vuln.sliceName}</span>
                  </div>

                  <span className="text-xs text-slate-500 font-mono">
                    Affected: {vuln.affectedSamplesCount} samples ({vuln.affectedPercentage}%)
                  </span>
                </div>

                <p className="text-xs text-slate-700">{vuln.description}</p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs">
                  <span className="font-mono text-slate-500 text-[11px] font-medium">{vuln.impactMetrics}</span>
                  <div className="text-indigo-900 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 font-medium text-[11px]">
                    Recommendation: {vuln.recommendation}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Giskard Test Suite Results */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Giskard Fairness & Robustness Unit Test Suite
          </h3>
          <span className="text-xs font-mono text-emerald-700 font-bold">{passedTests} Passed</span>
        </div>

        <div className="divide-y divide-slate-100">
          {testSuite.map((test) => {
            const isPass = test.status === 'PASSED';
            const isWarn = test.status === 'WARNING';

            return (
              <div key={test.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    {isPass ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : isWarn ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span className="font-semibold text-slate-800">{test.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                      {test.category}
                    </span>
                  </div>
                  <p className="text-slate-500 pl-6">{test.details}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0 pl-6 sm:pl-0 font-mono">
                  <span className="text-slate-400 text-[11px] font-sans">Metric: {test.metric}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      isPass
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isWarn
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {test.score.toFixed(2)} / target {test.threshold.toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
