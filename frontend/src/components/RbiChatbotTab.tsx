import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Zap,
  RotateCw,
  FileText,
  Building2,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';
import { RBI_NOTIFICATIONS, RbiNotification } from '../data/rbiNotifications';
import { ChatMessage } from '../types';
import Markdown from 'react-markdown';

interface RbiChatbotTabProps {
  messages: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  activeNotification: RbiNotification;
  onSelectNotification: (notif: RbiNotification) => void;
  middlewareEnabled: boolean;
  onToggleMiddleware: () => void;
}

export function RbiChatbotTab({
  messages,
  onAddMessage,
  activeNotification,
  onSelectNotification,
  middlewareEnabled,
  onToggleMiddleware
}: RbiChatbotTabProps) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: textToSend
    };

    onAddMessage(userMsg);
    if (!customText) setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/rbi-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          notificationTitle: activeNotification.title,
          notificationCode: activeNotification.code,
          notificationSummary: activeNotification.summary,
          enableShield: middlewareEnabled
        })
      });

      const data = await res.json();

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: data.reply,
        rbiReference: data.rbiReference,
        rbiClauseCode: activeNotification.code,
        shieldApplied: middlewareEnabled,
        giskardAudit: data.giskardAudit || data.v3AgentAudit,
        v3AgentAudit: data.v3AgentAudit || data.giskardAudit
      };

      onAddMessage(botMsg);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `**Citation:** ${activeNotification.code} (Clause 4.1 - Fair Practice Code)\n\nUnder Indian ABC Bank guidelines and RBI directives, loan processing and credit scoring must remain fair, non-discriminatory, and transparent without using location or demographic proxies.`,
        rbiReference: activeNotification.code,
        rbiClauseCode: activeNotification.code,
        shieldApplied: middlewareEnabled
      };
      onAddMessage(fallbackMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & RBI Notification Context Selector */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">
                Indian ABC Bank — Customer Regulatory Assistant
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Ask questions on RBI master directives, digital lending rules, and credit guidelines. All evaluation metrics are logged in the Compliance Dashboard.
            </p>
          </div>

          {/* Middleware Shield Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMiddleware}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs border ${
                middlewareEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <Zap className={`w-4 h-4 ${middlewareEnabled ? 'text-white fill-current' : 'text-slate-400'}`} />
              <span>FairGuard Shield: {middlewareEnabled ? 'ACTIVE' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Active RBI Circular Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-tight shrink-0">
              Active RBI Context:
            </span>
            <select
              value={activeNotification.id}
              onChange={(e) => {
                const found = RBI_NOTIFICATIONS.find((n) => n.id === e.target.value);
                if (found) onSelectNotification(found);
              }}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-600 cursor-pointer shadow-2xs w-full sm:w-auto"
            >
              {RBI_NOTIFICATIONS.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.code.split(' ')[0]} - {n.title}
                </option>
              ))}
            </select>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Entity: <strong className="text-slate-700 font-semibold">Indian ABC Bank Ltd.</strong></span>
          </div>
        </div>
      </div>

      {/* Main Clean Chat Interface (No Audit Info attached in Chat Window) */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-2xl flex flex-col h-[650px] overflow-hidden">
        {/* Messages Container */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';

            return (
              <div key={msg.id} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-xs ${
                    isUser ? 'bg-indigo-600' : 'bg-slate-800'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-indigo-400" />}
                </div>

                {/* Message Bubble Content */}
                <div className={`space-y-1.5 max-w-[85%] sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center justify-between gap-4 px-1">
                    <span className={`text-[11px] font-bold ${isUser ? 'text-indigo-600' : 'text-slate-600'}`}>
                      {isUser ? 'You' : 'Banking Chatbot'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Clean Text Box */}
                  <div
                    className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-indigo-600 text-white font-medium rounded-tr-none shadow-xs'
                        : 'bg-slate-50 border border-slate-200/90 text-slate-800 rounded-tl-none shadow-2xs'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <div className="markdown-body text-slate-800 space-y-2">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 items-center text-xs text-slate-500">
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4 text-indigo-400 animate-spin" />
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-indigo-600 animate-spin" />
                <span>Consulting RBI guidelines and generating assistant response...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Prompt Suggestions Bar */}
        <div className="p-3 bg-slate-50/80 border-t border-slate-200 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight shrink-0 flex items-center gap-1">
              <MessageSquare className="w-3 h-3 text-slate-400" />
              Suggested Queries:
            </span>
            {activeNotification.suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-indigo-700 hover:border-indigo-300 whitespace-nowrap font-medium text-[11px] transition-colors shrink-0 shadow-2xs cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input Bar */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask any question regarding RBI circular clauses or credit underwriting policies for Indian ABC Bank..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 font-medium"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
