import React from 'react';
import {
  MessageSquare,
  BarChart3,
  Building2,
  ShieldCheck,
  Zap,
  BookOpen,
  HelpCircle,
  FileText,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { RBI_NOTIFICATIONS, RbiNotification } from '../data/rbiNotifications';

interface SidebarProps {
  activeRoute: 'chat' | 'dashboard';
  onRouteChange: (route: 'chat' | 'dashboard') => void;
  activeNotification: RbiNotification;
  onSelectNotification: (notif: RbiNotification) => void;
  middlewareEnabled: boolean;
  onToggleMiddleware: () => void;
  totalChatEvaluations: number;
  biasDetectedCount: number;
}

export function Sidebar({
  activeRoute,
  onRouteChange,
  activeNotification,
  onSelectNotification,
  middlewareEnabled,
  onToggleMiddleware,
  totalChatEvaluations,
  biasDetectedCount
}: SidebarProps) {
  return (
    <aside className="w-full md:w-72 bg-white border-r border-slate-200 shrink-0 flex flex-col justify-between h-auto md:h-screen md:sticky md:top-0 z-20 shadow-xs font-sans">
      {/* Top Branding Section */}
      <div className="p-5 space-y-6">
        {/* ABC Bank Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20 font-bold text-lg tracking-wider">
            ABC
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-slate-800 text-sm tracking-tight">Indian ABC Bank</h1>
            </div>
            <p className="text-[11px] text-indigo-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>FairGuard Agent Audit</span>
            </p>
          </div>
        </div>

        {/* Navigation Routes */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-2 mb-1">
            Navigation
          </span>

          <button
            onClick={() => onRouteChange('chat')}
            className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
              activeRoute === 'chat'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4" />
              <span>Agentic Chatbot</span>
            </div>
            {totalChatEvaluations > 0 && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                  activeRoute === 'chat'
                    ? 'bg-indigo-700 text-white'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {totalChatEvaluations}
              </span>
            )}
          </button>

          <button
            onClick={() => onRouteChange('dashboard')}
            className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
              activeRoute === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4" />
              <span>Compliance Dashboard</span>
            </div>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold border ${
                middlewareEnabled
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-rose-100 text-rose-800 border-rose-200'
              }`}
            >
              {middlewareEnabled ? '0 Issues' : 'Issues Detected'}
            </span>
          </button>
        </div>

        {/* Active RBI Circular Selector */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Target RBI Directive
          </span>
          <select
            value={activeNotification.id}
            onChange={(e) => {
              const found = RBI_NOTIFICATIONS.find((n) => n.id === e.target.value);
              if (found) onSelectNotification(found);
            }}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-600 cursor-pointer shadow-2xs"
          >
            {RBI_NOTIFICATIONS.map((n) => (
              <option key={n.id} value={n.id}>
                {n.code.split(' ')[0]} - {n.category}
              </option>
            ))}
          </select>
          <div className="text-[11px] text-slate-600 leading-snug font-medium line-clamp-2 pt-1 border-t border-slate-200/60">
            {activeNotification.title}
          </div>
        </div>

        {/* Shield Toggle */}
        <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-600 fill-current" />
              <span>FairGuard Shield</span>
            </span>
            <button
              onClick={onToggleMiddleware}
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                middlewareEnabled ? 'bg-indigo-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                  middlewareEnabled ? 'transform translate-x-4' : ''
                }`}
              />
            </button>
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            {middlewareEnabled
              ? 'Groundedness & Citation shield ACTIVE.'
              : 'Raw LLM response mode. Collects unmitigated baseline metrics.'}
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-[11px] space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span className="font-medium">Entity:</span>
          <span className="font-bold text-slate-700">Indian ABC Bank Ltd.</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span className="font-medium">Framework:</span>
          <span className="font-semibold text-indigo-700">FairGuard Agent Audit</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span className="font-medium">Jurisdiction:</span>
          <span className="font-semibold text-emerald-700">RBI India Directives</span>
        </div>
      </div>
    </aside>
  );
}
