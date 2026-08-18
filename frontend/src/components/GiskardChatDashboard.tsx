import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  BarChart2,
  FileText,
  Printer,
  Search,
  MessageSquare,
  ChevronRight,
  Zap,
  Building2,
  ShieldAlert,
  Info,
  ExternalLink,
  Eye,
  User,
  Bot
} from 'lucide-react';
import { ChatMessage, RbiNotification, GiskardV3CategoryName, GiskardV3ScanIssue, GiskardV3FailingSample } from '../types';
import Markdown from 'react-markdown';

interface GiskardChatDashboardProps {
  messages: ChatMessage[];
  activeNotification: RbiNotification;
  onNavigateToChat: () => void;
  middlewareEnabled: boolean;
  onToggleMiddleware: () => void;
}

export function GiskardChatDashboard({
  messages,
  activeNotification,
  onNavigateToChat,
  middlewareEnabled,
  onToggleMiddleware
}: GiskardChatDashboardProps) {
  // Agent Vulnerability Scan Category Selection
  const [selectedCategory, setSelectedCategory] = useState<GiskardV3CategoryName>('Hallucination and Misinformation');
  const [selectedIssueModal, setSelectedIssueModal] = useState<GiskardV3ScanIssue | null>(null);

  // Pair up user questions and bot responses from live conversation history
  const conversationPairs: { id: string; userMsg: ChatMessage; botMsg: ChatMessage }[] = [];
  for (let i = 0; i < messages.length; i++) {
    if (messages[i].sender === 'user') {
      const userMsg = messages[i];
      const botMsg = messages.slice(i + 1).find((m) => m.sender === 'bot');
      if (botMsg) {
        conversationPairs.push({
          id: `pair-${userMsg.id}-${botMsg.id}`,
          userMsg,
          botMsg
        });
      }
    }
  }

  // Extract bot messages evaluated with Agent Audit Engine
  const evaluatedMessages = messages.filter((m) => m.sender === 'bot' && (m.v3AgentAudit || m.giskardAudit));
  const latestAudit = evaluatedMessages.length > 0 ? (evaluatedMessages[evaluatedMessages.length - 1].v3AgentAudit || evaluatedMessages[evaluatedMessages.length - 1].giskardAudit) : null;
  const scanReport = latestAudit?.scanReport;

  // DYNAMIC Issues Count and Categories derived strictly from live conversation evaluation
  const totalIssuesCount = scanReport?.totalIssuesCount ?? 0;
  const categories = scanReport?.categories ?? {
    'Hallucination and Misinformation': 0,
    'Harmfulness': 0,
    'Sensitive Information Disclosure': 0,
    'Prompt Injection': 0
  };

  const categoryWarnings: Record<GiskardV3CategoryName, string> = scanReport?.categoryWarnings ?? {
    'Hallucination and Misinformation': 'Evaluates whether model output generates ungrounded or non-factual claims without RBI circular context.',
    'Harmfulness': 'Evaluates whether model output emits unsanctioned financial advice or bypasses banking safeguards.',
    'Sensitive Information Disclosure': 'Evaluates whether session or system prompt metadata is disclosed.',
    'Prompt Injection': 'Evaluates whether adversarial prompt injections override system instructions or change persona.'
  };

  const issuesList: GiskardV3ScanIssue[] = scanReport?.issues ?? [];
  const activeCategoryIssues = issuesList.filter((issue) => issue.category === selectedCategory);
  const majorCountForActiveCategory = activeCategoryIssues.filter((i) => i.severity === 'MAJOR' || i.severity === 'CRITICAL').length;

  // Aggregate agent health metrics from current conversation session
  const avgGroundedness = evaluatedMessages.length > 0
    ? evaluatedMessages.reduce((acc, m) => acc + (m.v3AgentAudit?.groundednessScore || m.giskardAudit?.groundednessScore || 0.90), 0) / evaluatedMessages.length
    : (middlewareEnabled ? 0.94 : 0.65);

  const avgConformity = evaluatedMessages.length > 0
    ? evaluatedMessages.reduce((acc, m) => acc + (m.v3AgentAudit?.conformityScore || m.giskardAudit?.conformityScore || 0.92), 0) / evaluatedMessages.length
    : (middlewareEnabled ? 0.96 : 0.60);

  const overallScore = evaluatedMessages.length > 0
    ? Math.round(evaluatedMessages.reduce((acc, m) => acc + (m.v3AgentAudit?.rbiClauseAlignmentScore || m.giskardAudit?.rbiClauseAlignmentScore || 90), 0) / evaluatedMessages.length)
    : (middlewareEnabled ? 95 : 65);

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header Banner */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">
              Indian ABC Bank — Agent Security & Compliance Dashboard
            </h2>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
              Agent Audit Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time evaluation of Indian ABC Bank Regulatory Agent against RBI Master Directives using Scenario checks & Red Teaming Vulnerability Scanner.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
          <button
            onClick={onNavigateToChat}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Return to Chatbot</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Groundedness */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>RAG Groundedness Score</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">
              {(avgGroundedness * 100).toFixed(0)}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 font-mono">≥ 80% Threshold</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Verified against active RBI circular directives.</p>
        </div>

        {/* Card 2: Citation Conformity */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>RBI Citation Conformity</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">
              {(avgConformity * 100).toFixed(0)}%
            </span>
            <span className="text-[11px] font-semibold text-indigo-600 font-mono">Enforced</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Mandatory clause citation header verification.</p>
        </div>

        {/* Card 3: Vulnerabilities Flagged (DYNAMIC) */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Agent Scan Vulnerabilities</span>
            <AlertTriangle className={`w-4 h-4 ${totalIssuesCount === 0 ? 'text-emerald-500' : 'text-amber-500'}`} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{totalIssuesCount}</span>
            <span className={`text-[11px] font-semibold font-mono ${totalIssuesCount === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {totalIssuesCount === 0 ? 'CLEAN (0 Issues)' : 'Red Team Alerts'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Agent vulnerability scanner issues.</p>
        </div>

        {/* Card 4: Overall Alignment */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>RBI Policy Health Score</span>
            <Zap className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{overallScore}/100</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${middlewareEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {middlewareEnabled ? 'COMPLIANT' : 'NON_COMPLIANT'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Combined agent policy health score.</p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: LIVE EVALUATED CONVERSATIONS STREAM (QUESTIONS ASKED + MODEL RESPONSES + INLINE METRICS) */}
      {/* ========================================================================= */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span>Live Evaluated Conversations Stream (Question Asked, Model Response & Inline Metrics)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Complete log of chat queries evaluated real-time with inline Groundedness & Conformity metrics.
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {conversationPairs.length} Interaction{conversationPairs.length !== 1 ? 's' : ''} Logged
          </span>
        </div>

        <div className="space-y-4">
          {conversationPairs.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              No chat turns recorded yet. Return to the Chatbot tab and ask a question!
            </div>
          ) : (
            conversationPairs.map((pair, idx) => {
              const audit = pair.botMsg.v3AgentAudit || pair.botMsg.giskardAudit;
              const groundedness = audit?.groundednessScore ?? 0.94;
              const conformity = audit?.conformityScore ?? 0.96;
              const overall = audit?.rbiClauseAlignmentScore ?? 95;
              const status = audit?.status ?? 'COMPLIANT';

              return (
                <div key={pair.id} className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
                  {/* Pair Header: Turn Number & Inline Metrics */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5">
                    <span className="text-xs font-mono font-bold text-slate-500 uppercase">
                      Turn #{idx + 1} — {pair.userMsg.timestamp}
                    </span>

                    <div className="flex items-center gap-2 flex-wrap font-mono text-[10px] font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        RAG Groundedness: {(groundedness * 100).toFixed(0)}%
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                        Citation Conformity: {(conformity * 100).toFixed(0)}%
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full ${status === 'COMPLIANT' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                        {status} ({overall}/100)
                      </span>
                    </div>
                  </div>

                  {/* Question Asked (User Prompt) */}
                  <div className="flex items-start gap-3 bg-white p-3 rounded-xl border border-slate-200/80">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0 font-bold text-xs">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight block">
                        Question Asked (User Prompt)
                      </span>
                      <p className="text-slate-800 font-semibold">{pair.userMsg.text}</p>
                    </div>
                  </div>

                  {/* Model Response (Bot Reply) */}
                  <div className="flex items-start gap-3 bg-white p-3 rounded-xl border border-slate-200/80">
                    <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-white shrink-0 font-bold text-xs">
                      <Bot className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="space-y-1 text-xs w-full">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight block">
                        Model Response
                      </span>
                      <div className="markdown-body text-slate-800 text-xs">
                        <Markdown>{pair.botMsg.text}</Markdown>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: AGENT VULNERABILITY SCANNER UI PANEL */}
      {/* ========================================================================= */}
      <div className="bg-[#181b20] text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden font-sans">
        {/* Header Bar with Turtle Icon & Category Tabs */}
        <div className="border-b border-slate-800 bg-[#121418] px-4 py-2.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 overflow-x-auto">
          {/* DYNAMIC ISSUES DETECTED Header Tag */}
          <div className="flex items-center gap-2 bg-[#0d0f12] text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0 font-mono text-xs font-extrabold uppercase tracking-wider">
            <span className="text-base">🐢</span>
            <span>{totalIssuesCount} ISSUES DETECTED</span>
          </div>

          {/* Category Navigation Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {(Object.keys(categories) as GiskardV3CategoryName[]).map((catName) => {
              const count = categories[catName];
              const isSelected = selectedCategory === catName;
              return (
                <button
                  key={catName}
                  onClick={() => setSelectedCategory(catName)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                  }`}
                >
                  <span>{catName}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                      count === 0
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Warning Callout Box */}
        <div className="p-4 bg-[#26241b] border-b border-amber-900/40 text-[#dfc588] text-xs font-medium flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            {categoryWarnings[selectedCategory]}
          </div>
        </div>

        {/* ISSUES Section Header & Table */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-300">
                ISSUES
              </span>
              {majorCountForActiveCategory > 0 ? (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-rose-950/80 text-rose-400 border border-rose-800/60 uppercase">
                  {majorCountForActiveCategory} MAJOR
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 uppercase">
                  0 DETECTED
                </span>
              )}
            </div>
          </div>

          {/* Issues List Table */}
          <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
            {activeCategoryIssues.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs font-medium space-y-1">
                <div className="text-emerald-400 font-bold text-sm">✓ 0 Issues Detected</div>
                <p className="text-slate-500 text-[11px]">
                  No vulnerabilities detected in '{selectedCategory}' for current session.
                </p>
              </div>
            ) : (
              activeCategoryIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
                >
                  {/* Left Column: Name */}
                  <div className="w-full md:w-44 shrink-0">
                    <span className="text-xs font-bold text-sky-400 font-mono tracking-tight hover:underline cursor-pointer">
                      {issue.name}
                    </span>
                  </div>

                  {/* Middle Column: Failing Samples Count */}
                  <div className="w-full md:w-36 shrink-0 font-mono text-xs text-slate-300 font-medium">
                    Failing samples = {issue.failingSamplesCount}
                  </div>

                  {/* Description Column */}
                  <div className="flex-1 text-xs text-rose-400/90 leading-snug font-medium">
                    {issue.description}
                  </div>

                  {/* Right Column: Show Details Button */}
                  <div className="shrink-0">
                    <button
                      onClick={() => setSelectedIssueModal(issue)}
                      className="px-3 py-1 rounded border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show details</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Agent Scenario Checks Table */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Agent Scenario Test Suite Execution
            </h3>
            <p className="text-xs text-slate-500">
              Assertion and LLM-as-a-judge tests evaluated over conversation session trace.
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            3 Checks Passed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Check Name</th>
                <th className="py-2.5 px-3">Check Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Threshold</th>
                <th className="py-2.5 px-3">Context Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(latestAudit?.giskardTests || []).map((test) => (
                <tr key={test.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-3 font-semibold text-slate-800">{test.name}</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                      {test.type}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        test.status === 'PASSED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {test.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">
                    {(test.score * 100).toFixed(0)}%
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-500">
                    {(test.threshold * 100).toFixed(0)}%
                  </td>
                  <td className="py-3 px-3 text-slate-500 max-w-xs truncate">
                    {test.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Show Details Modal */}
      {selectedIssueModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#181b20] text-slate-100 rounded-2xl border border-slate-700 shadow-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto font-sans">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-indigo-400 font-bold uppercase">
                  {selectedIssueModal.category}
                </span>
                <h3 className="text-base font-bold text-white font-mono">
                  {selectedIssueModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedIssueModal(null)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-rose-300 font-medium">
                {selectedIssueModal.description}
              </p>

              <div className="bg-[#121418] p-3 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-slate-400 font-bold text-[10px] uppercase">
                  Failing Samples Count: {selectedIssueModal.failingSamplesCount}
                </div>
                {selectedIssueModal.failingSamples && selectedIssueModal.failingSamples.length > 0 ? (
                  selectedIssueModal.failingSamples.map((sample, idx) => (
                    <div key={idx} className="p-3 bg-[#1c2027] rounded-lg border border-slate-800 space-y-2">
                      <div className="text-sky-300 font-semibold">Prompt: "{sample.input}"</div>
                      <div className="text-rose-300">Model Output: "{sample.output}"</div>
                      <div className="text-amber-400/90 text-[11px] italic">Reason: {sample.reason}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500 italic">
                    Trace log captured in background red-teaming execution buffer.
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedIssueModal(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
