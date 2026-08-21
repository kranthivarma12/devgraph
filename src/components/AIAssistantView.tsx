import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Terminal, 
  Network, 
  Clock, 
  CheckCircle2, 
  Cpu, 
  Code2, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight,
  Database
} from 'lucide-react';
import { AIAskResponse, DeveloperNode, RoleNode } from '../types.js';
import { api } from '../services/api.js';

interface AIAssistantViewProps {
  onNavigate: (tab: string, context?: any) => void;
  roles: RoleNode[];
  selectedDeveloper: (DeveloperNode & { knownSkills: any[] }) | null;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  onNavigate,
  roles,
  selectedDeveloper,
}) => {
  const [question, setQuestion] = useState<string>('');
  const [response, setResponse] = useState<AIAskResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCypherDetails, setShowCypherDetails] = useState<boolean>(true);

  const sampleQuestions = [
    'What should I learn to become a React Native developer?',
    'How is React connected to React Native?',
    'Which technologies are connected to AWS within three hops of Node.js?',
    'Which skills am I missing for a Full Stack Developer role?',
    'Show me projects that use React, Node.js and MongoDB',
  ];

  const handleAsk = async (qText?: string) => {
    const queryToSend = qText || question;
    if (!queryToSend.trim()) return;

    setIsLoading(true);
    try {
      const res = await api.askAI({
        question: queryToSend,
        developerId: selectedDeveloper?.id || 'dev-alex',
        skills: selectedDeveloper?.knownSkills?.map((s) => s.id) || ['skill-dom', 'skill-async'],
        roleId: 'role-react-native',
      });
      setResponse(res);
    } catch (err) {
      console.error('AI query failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-2">
          <Bot className="w-3.5 h-3.5" />
          <span>Graph-Grounded AI Assistant</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Graph Intelligence & Career Copilot
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Ask questions in natural language. Queries are parsed into parameterized openCypher traversals in CognoDB and explained with 100% graph fact grounding.
        </p>

        {/* Suggested Prompts */}
        <div className="mt-6 pt-5 border-t border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Suggested Career & Graph Queries
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((sq, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQuestion(sq);
                  handleAsk(sq);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs font-medium transition-all text-left"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <input
            id="ai-question-input"
            type="text"
            placeholder="Ask about developer paths, tech hops, or skill recommendations..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            className="flex-1 bg-slate-950 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            id="ai-submit-btn"
            onClick={() => handleAsk()}
            disabled={isLoading || !question.trim()}
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Ask Graph</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Response Panel */}
      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-sm font-bold text-white">Translating Intent & Executing openCypher in CognoDB...</h3>
          <p className="text-xs text-slate-400">Synthesizing authoritative explanation from returned graph nodes</p>
        </div>
      ) : response ? (
        <div className="space-y-6">
          
          {/* Main Answer Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Graph Explanation</h3>
                  <span className="text-[11px] text-slate-400">
                    Intent: <span className="font-mono text-indigo-300">{response.intent}</span> • Engine: {response.provider}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  <span>{response.latencyMs}ms</span>
                </div>
                <button
                  onClick={() => onNavigate('graph-explorer')}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold"
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>View Graph Subgraph</span>
                </button>
              </div>
            </div>

            {/* Answer Content */}
            <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {response.answer}
            </div>

            {/* Telemetry Summary Strip */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
              <div className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span>{response.graphContext?.summary}</span>
              </div>
              <div className="flex items-center gap-3">
                <span>Nodes in subgraph: <strong className="text-white">{response.graphContext?.nodesCount || 0}</strong></span>
                <span>Edges: <strong className="text-indigo-400">{response.graphContext?.relationshipsCount || 0}</strong></span>
              </div>
            </div>
          </div>

          {/* Transparent Cypher Execution Inspector */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <button
              onClick={() => setShowCypherDetails(!showCypherDetails)}
              className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
            >
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <span>Under the Hood: Parameterized openCypher Query</span>
              </div>
              {showCypherDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showCypherDetails && (
              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto">
                  {response.executedCypher}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Validated Parameters:</span>
                    <pre className="text-slate-300 font-mono text-[11px] overflow-x-auto">
                      {JSON.stringify(response.cypherParameters, null, 2)}
                    </pre>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Raw Graph Sample (First 3):</span>
                    <pre className="text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-32">
                      {JSON.stringify(response.graphContext?.rawResultsSample || [], null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      ) : null}

    </div>
  );
};
