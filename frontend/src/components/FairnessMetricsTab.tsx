import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
  Users
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { BENCHMARK_MODELS } from '../data/models';
import { ModelType } from '../types';
import { getSubgroupSlices } from '../utils/fairnessEngine';

interface FairnessMetricsTabProps {
  modelId: ModelType;
}

export function FairnessMetricsTab({ modelId }: FairnessMetricsTabProps) {
  const model = BENCHMARK_MODELS[modelId] || BENCHMARK_MODELS.credit;
  const subgroups = getSubgroupSlices(modelId);

  const [selectedAttributeFilter, setSelectedAttributeFilter] = useState<string>('All');

  const filteredSubgroups =
    selectedAttributeFilter === 'All'
      ? subgroups
      : subgroups.filter((s) => s.attribute === selectedAttributeFilter);

  const attributesList = ['All', ...Array.from(new Set(subgroups.map((s) => s.attribute)))];

  // Data for Recharts Bar Chart
  const chartData = filteredSubgroups.map((s) => ({
    group: s.groupName,
    selectionRate: Math.round(s.selectionRate * 100),
    accuracy: Math.round(s.accuracy * 100),
    disparateImpact: Math.round(s.disparateImpact * 100)
  }));

  const disparateImpactRatio = model.metrics.disparateImpactRatio;
  const satisfies80Rule = disparateImpactRatio >= 0.80;

  return (
    <div className="space-y-6">
      {/* Top Fairness Score Overview Card */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-tight text-slate-400">
              Algorithmic Fairness Score
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
              EEOC & EU AI Act Criteria
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-slate-800 font-mono">
              {model.metrics.overallFairnessScore}
              <span className="text-lg text-slate-400 font-normal">/100</span>
            </span>

            <span
              className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                satisfies80Rule
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {satisfies80Rule ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
              {satisfies80Rule ? 'EEOC COMPLIANT (Pass)' : '80% RULE WARNING'}
            </span>
          </div>

          <p className="text-xs text-slate-500 max-w-xl">
            Audit evaluation compares favorable selection rates and error parity across protected sensitive groups in{' '}
            <span className="text-indigo-600 font-semibold">{model.name}</span>.
          </p>
        </div>

        {/* Core Metric Gauges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Disparate Impact</span>
            <span className={`text-xl font-bold font-mono ${satisfies80Rule ? 'text-emerald-600' : 'text-rose-600'}`}>
              {disparateImpactRatio.toFixed(2)}
            </span>
            <span className="text-[9px] text-slate-400 block font-medium">Target &gt; 0.80</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Demographic Parity</span>
            <span className="text-xl font-bold font-mono text-amber-600">
              {(model.metrics.demographicParityDiff * 100).toFixed(1)}%
            </span>
            <span className="text-[9px] text-slate-400 block font-medium">Target &lt; 10%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Equalized Odds</span>
            <span className="text-xl font-bold font-mono text-indigo-600">
              {(model.metrics.equalizedOddsDiff * 100).toFixed(1)}%
            </span>
            <span className="text-[9px] text-slate-400 block font-medium">FPR/TPR Parity</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Accuracy</span>
            <span className="text-xl font-bold font-mono text-slate-800">
              {(model.metrics.accuracy * 100).toFixed(0)}%
            </span>
            <span className="text-[9px] text-slate-400 block font-medium">Global Match</span>
          </div>
        </div>
      </div>

      {/* Recharts Subgroup Selection Rate Comparison Chart */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              Subgroup Selection Rate & Parity Breakdown (%)
            </h3>
            <p className="text-xs text-slate-500">Comparison of positive favorable decisions across demographic slices</p>
          </div>

          {/* Filter Attribute */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Attribute Slice:</span>
            <div className="flex gap-1 bg-slate-50 p-1 rounded-md border border-slate-200">
              {attributesList.map((attr) => (
                <button
                  key={attr}
                  onClick={() => setSelectedAttributeFilter(attr)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors ${
                    selectedAttributeFilter === attr
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {attr}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="group" stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#4f46e5' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="selectionRate" name="Selection Rate (%)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="accuracy" name="Group Accuracy (%)" fill="#818cf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Subgroup Metrics Table */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Demographic Subgroup Slice Audit Matrix
          </h3>
          <span className="text-xs text-slate-500 font-mono">Sample Size N = 4,620</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 uppercase text-[10px] tracking-wider font-bold">
                <th className="p-3">Demographic Subgroup</th>
                <th className="p-3">Attribute</th>
                <th className="p-3 text-right">Sample N</th>
                <th className="p-3 text-right">Selection Rate</th>
                <th className="p-3 text-right">Accuracy</th>
                <th className="p-3 text-right">False Pos. Rate</th>
                <th className="p-3 text-right">False Neg. Rate</th>
                <th className="p-3 text-right">Disparate Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredSubgroups.map((sub, idx) => {
                const isPrivileged = sub.groupName.includes('Privileged') || sub.disparateImpact >= 0.95;
                const satisfies80 = sub.disparateImpact >= 0.80;

                return (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-medium text-slate-800 flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isPrivileged ? 'bg-indigo-600' : 'bg-amber-500'}`} />
                      {sub.groupName}
                    </td>
                    <td className="p-3 text-slate-500">{sub.attribute}</td>
                    <td className="p-3 text-right font-mono text-slate-500">{sub.sampleSize}</td>
                    <td className="p-3 text-right font-mono font-semibold text-indigo-600">
                      {(sub.selectionRate * 100).toFixed(1)}%
                    </td>
                    <td className="p-3 text-right font-mono text-slate-700">{(sub.accuracy * 100).toFixed(1)}%</td>
                    <td className="p-3 text-right font-mono text-amber-600 font-semibold">
                      {(sub.falsePositiveRate * 100).toFixed(1)}%
                    </td>
                    <td className="p-3 text-right font-mono text-rose-600 font-semibold">
                      {(sub.falseNegativeRate * 100).toFixed(1)}%
                    </td>
                    <td className="p-3 text-right font-mono">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          satisfies80
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {sub.disparateImpact.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subgroup Confusion Matrix Comparison */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldAlert className="w-4 h-4 text-indigo-600" />
          Subgroup Confusion Matrix Asymmetry
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Privileged Group Matrix */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Privileged Group (e.g., Male / Majority)</span>
              <span className="text-[10px] text-indigo-600 font-mono font-semibold">Accuracy: 89%</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">True Positives</span>
                <span className="text-lg font-bold text-emerald-700">1,420</span>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">False Positives (Err)</span>
                <span className="text-lg font-bold text-amber-700">110</span>
              </div>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">False Negatives (Rej)</span>
                <span className="text-lg font-bold text-rose-700">125</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">True Negatives</span>
                <span className="text-lg font-bold text-slate-800">795</span>
              </div>
            </div>
          </div>

          {/* Unprivileged Group Matrix */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Unprivileged Group (e.g., Female / Minority)</span>
              <span className="text-[10px] text-amber-600 font-mono font-semibold">Accuracy: 83%</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">True Positives</span>
                <span className="text-lg font-bold text-emerald-700">890</span>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">False Positives (Err)</span>
                <span className="text-lg font-bold text-amber-700">240</span>
              </div>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">False Negatives (Rej)</span>
                <span className="text-lg font-bold text-rose-700">310</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase font-sans font-bold">True Negatives</span>
                <span className="text-lg font-bold text-slate-800">740</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
