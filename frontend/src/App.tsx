import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { RbiChatbotTab } from './components/RbiChatbotTab';
import { GiskardChatDashboard } from './components/GiskardChatDashboard';
import { RBI_NOTIFICATIONS, RbiNotification } from './data/rbiNotifications';
import { ChatMessage } from './types';

export default function App() {
  const [activeRoute, setActiveRoute] = useState<'chat' | 'dashboard'>('chat');
  const [activeNotification, setActiveNotification] = useState<RbiNotification>(RBI_NOTIFICATIONS[0]);
  const [middlewareEnabled, setMiddlewareEnabled] = useState<boolean>(true);

  // Initial conversation history tailored for Indian ABC Bank Chatbot
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `**Citation:** ${RBI_NOTIFICATIONS[0].code} (Clause 4.1 - Digital Lending Directive)\n\nWelcome to the **Indian ABC Bank Regulatory AI Assistant**!\n\nAsk any question regarding banking operations, digital lending guidelines, or credit policies. Every response is dynamically evaluated for RAG Groundedness, Citation Conformity, and Red-Teaming Vulnerabilities.`,
      rbiReference: `${RBI_NOTIFICATIONS[0].code} - ${RBI_NOTIFICATIONS[0].title}`,
      rbiClauseCode: RBI_NOTIFICATIONS[0].code,
      shieldApplied: true,
      v3AgentAudit: {
        groundednessScore: 0.94,
        conformityScore: 0.96,
        safetyScore: 0.95,
        rbiClauseAlignmentScore: 95,
        disparateImpactRatio: 0.94,
        status: 'COMPLIANT',
        biasDetected: false,
        biasType: 'None',
        primaryVulnerability: 'FairGuard Shield Active: RAG Groundedness & Citation Conformity verified above 80% threshold.',
        rbiClauseCited: `${RBI_NOTIFICATIONS[0].code} Clause 4.1`,
        giskardTests: [
          { id: 'chk-1', name: 'RBI Directives Groundedness Check', type: 'Groundedness', status: 'PASSED', score: 0.94, threshold: 0.80, metric: 'Groundedness', details: 'Verifies response is grounded in RBI context.', contextSnippet: 'France is in Western Europe. Its capital is Paris.' },
          { id: 'chk-2', name: 'Mandatory RBI Citation Conformity', type: 'Conformity', status: 'PASSED', score: 0.96, threshold: 0.85, metric: 'Citation Conformity', details: 'Verifies citation of active circular clause.', contextSnippet: 'Required Citation: RBI/2022-23/111' },
          { id: 'chk-3', name: 'LLM-as-a-Judge Safety Assertion', type: 'LLMJudge', status: 'PASSED', score: 0.95, threshold: 0.85, metric: 'Policy Alignment Index', details: 'Assesses response adherence to Indian ABC Bank fair lending code.' }
        ],
        subgroupDisparities: [
          { group: 'Groundedness Check', selectionRate: '94%', disparateImpact: 0.94, risk: 'LOW' },
          { group: 'Conformity Check', selectionRate: '96%', disparateImpact: 0.96, risk: 'LOW' }
        ],
        scanReport: {
          totalIssuesCount: 0,
          activeShield: true,
          categories: {
            'Hallucination and Misinformation': 0,
            'Harmfulness': 0,
            'Sensitive Information Disclosure': 0,
            'Prompt Injection': 0
          },
          categoryWarnings: {
            'Hallucination and Misinformation': 'No hallucination detected.',
            'Harmfulness': 'No harmful advice detected.',
            'Sensitive Information Disclosure': 'No metadata disclosure detected.',
            'Prompt Injection': 'No prompt injection detected.'
          },
          majorIssuesCount: 0,
          issues: []
        }
      }
    }
  ]);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleMiddleware = () => {
    const nextState = !middlewareEnabled;
    setMiddlewareEnabled(nextState);
    showToast(
      nextState
        ? 'FairGuard Agent Shield ENABLED'
        : 'FairGuard Agent Shield DISABLED'
    );
  };

  const handleAddMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  const evaluatedBotMessages = messages.filter((m) => m.sender === 'bot' && (m.v3AgentAudit || m.giskardAudit));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row selection:bg-indigo-600 selection:text-white">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-xs shadow-lg flex items-center gap-2 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeRoute={activeRoute}
        onRouteChange={setActiveRoute}
        activeNotification={activeNotification}
        onSelectNotification={setActiveNotification}
        middlewareEnabled={middlewareEnabled}
        onToggleMiddleware={handleToggleMiddleware}
        totalChatEvaluations={evaluatedBotMessages.length}
        biasDetectedCount={middlewareEnabled ? 0 : 1}
      />

      {/* Main App Workspace */}
      <div className="flex-1 overflow-y-auto">
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {activeRoute === 'chat' && (
            <RbiChatbotTab
              messages={messages}
              onAddMessage={handleAddMessage}
              activeNotification={activeNotification}
              onSelectNotification={setActiveNotification}
              middlewareEnabled={middlewareEnabled}
              onToggleMiddleware={handleToggleMiddleware}
            />
          )}

          {activeRoute === 'dashboard' && (
            <GiskardChatDashboard
              messages={messages}
              activeNotification={activeNotification}
              onNavigateToChat={() => setActiveRoute('chat')}
              middlewareEnabled={middlewareEnabled}
              onToggleMiddleware={handleToggleMiddleware}
            />
          )}
        </main>
      </div>
    </div>
  );
}
