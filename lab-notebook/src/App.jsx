import { useState, useEffect, useRef, useCallback } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { Menu, Download, FlaskConical, Edit2, Check } from 'lucide-react';
import { SYSTEM_PROMPT } from './constants/systemPrompt';
import { loadSessions, saveSessions, createSession } from './utils/storage';
import { exportToPDF } from './utils/pdfExport';
import SetupScreen from './components/SetupScreen';
import SessionSidebar from './components/SessionSidebar';
import MessageBubble from './components/MessageBubble';
import InputBar from './components/InputBar';

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

const PREFIX_TYPES = [
  ['[GAP_FLAG]', 'gap-flag'],
  ['[SUMMARY]', 'summary'],
  ['[PROTOCOL]', 'protocol'],
  ['[ANALYSIS]', 'analysis'],
  ['[REPORT]', 'report'],
];

function detectType(content) {
  for (const [prefix, type] of PREFIX_TYPES) {
    if (content.startsWith(prefix)) return type;
  }
  return 'standard';
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [sessions, setSessions] = useState(() => loadSessions());
  const [currentSessionId, setCurrentSessionId] = useState(() => {
    const s = loadSessions();
    const keys = Object.keys(s);
    return keys.length > 0 ? keys[keys.length - 1] : null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const chatEndRef = useRef(null);
  const clientRef = useRef(null);
  const abortRef = useRef(null);

  // Initialize Anthropic client once
  useEffect(() => {
    if (API_KEY) {
      clientRef.current = new Anthropic({
        apiKey: API_KEY,
        dangerouslyAllowBrowser: true,
      });
    }
    return () => abortRef.current?.abort();
  }, []);

  // Persist sessions on change
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, streamingContent]);

  const currentSession = currentSessionId ? sessions[currentSessionId] : null;
  const messages = currentSession?.messages ?? [];

  // ── Session management ──

  function newSession() {
    const session = createSession();
    setSessions((prev) => ({ ...prev, [session.id]: session }));
    setCurrentSessionId(session.id);
    setSidebarOpen(false);
  }

  function selectSession(id) {
    setCurrentSessionId(id);
    setSidebarOpen(false);
  }

  function deleteSession(id) {
    setSessions((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (currentSessionId === id) {
      const remaining = Object.keys(sessions).filter((k) => k !== id);
      setCurrentSessionId(remaining.length > 0 ? remaining[remaining.length - 1] : null);
    }
  }

  function renameSession(id, name) {
    setSessions((prev) => ({
      ...prev,
      [id]: { ...prev[id], name },
    }));
  }

  function pushMessage(sessionId, message) {
    setSessions((prev) => ({
      ...prev,
      [sessionId]: {
        ...prev[sessionId],
        messages: [...(prev[sessionId]?.messages ?? []), message],
      },
    }));
  }

  // ── Chat ──

  const sendMessage = useCallback(
    async (text = input) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming || !currentSessionId || !clientRef.current) return;

      // Create or ensure session exists
      let sessionId = currentSessionId;

      const userMsg = {
        id: makeId(),
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
        type: 'user',
      };

      // Snapshot current messages before state update
      const historyForApi = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: trimmed },
      ];

      pushMessage(sessionId, userMsg);
      setInput('');
      setIsStreaming(true);
      setStreamingContent('');

      abortRef.current = new AbortController();

      try {
        let fullContent = '';

        const stream = clientRef.current.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 3000,
          system: SYSTEM_PROMPT,
          messages: historyForApi,
        });

        for await (const event of stream) {
          if (abortRef.current.signal.aborted) break;
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            fullContent += event.delta.text;
            setStreamingContent(fullContent);
          }
        }

        if (!abortRef.current.signal.aborted && fullContent) {
          pushMessage(sessionId, {
            id: makeId(),
            role: 'assistant',
            content: fullContent,
            timestamp: Date.now(),
            type: detectType(fullContent),
          });
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        pushMessage(sessionId, {
          id: makeId(),
          role: 'assistant',
          content: `Sorry, there was an error: ${err.message}`,
          timestamp: Date.now(),
          type: 'error',
        });
      } finally {
        setIsStreaming(false);
        setStreamingContent('');
      }
    },
    [input, isStreaming, currentSessionId, messages]
  );

  // ── Setup screen ──
  if (!API_KEY) return <SetupScreen />;

  // ── Main layout ──
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-200 flex items-center gap-2 px-3 py-2.5 safe-top flex-shrink-0 z-10">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2.5 rounded-xl hover:bg-gray-100 active:bg-gray-200 transition-colors"
          title="Sessions"
        >
          <Menu className="w-5 h-5 text-gray-700" />
        </button>

        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <FlaskConical className="w-4 h-4 text-indigo-500 flex-shrink-0" />
          {editingName && currentSession ? (
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    renameSession(currentSessionId, nameInput);
                    setEditingName(false);
                  }
                  if (e.key === 'Escape') setEditingName(false);
                }}
                className="flex-1 min-w-0 text-sm font-medium border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <button
                onClick={() => {
                  renameSession(currentSessionId, nameInput);
                  setEditingName(false);
                }}
                className="p-1 text-green-600 hover:text-green-700"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              className="flex-1 min-w-0 text-left flex items-center gap-1.5 group"
              onClick={() => {
                if (currentSession) {
                  setNameInput(currentSession.name);
                  setEditingName(true);
                }
              }}
              title="Rename experiment"
            >
              <span className="text-sm font-semibold text-gray-800 truncate">
                {currentSession?.name ?? 'No experiment selected'}
              </span>
              {currentSession && (
                <Edit2 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              )}
            </button>
          )}
        </div>

        {currentSession && messages.length > 0 && (
          <button
            onClick={() => exportToPDF(currentSession)}
            className="p-2.5 rounded-xl hover:bg-gray-100 active:bg-gray-200 transition-colors"
            title="Export as PDF"
          >
            <Download className="w-5 h-5 text-gray-700" />
          </button>
        )}
      </header>

      {/* ── Sidebar overlay ── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 flex">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-40 flex flex-col">
            <SessionSidebar
              sessions={sessions}
              currentSessionId={currentSessionId}
              onSelect={selectSession}
              onNew={newSession}
              onDelete={deleteSession}
              onRename={renameSession}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ── Chat area ── */}
      <main className="flex-1 overflow-y-auto chat-scroll">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
          {!currentSession ? (
            <EmptyState onNew={newSession} />
          ) : messages.length === 0 ? (
            <WelcomeState name={currentSession.name} />
          ) : (
            <>
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}

              {/* Streaming in-progress bubble */}
              {isStreaming && streamingContent && (
                <MessageBubble
                  message={{
                    id: 'streaming',
                    role: 'assistant',
                    content: streamingContent,
                    timestamp: Date.now(),
                    type: detectType(streamingContent),
                  }}
                  isStreaming
                />
              )}

              {/* Typing indicator when waiting for first token */}
              {isStreaming && !streamingContent && (
                <div className="flex items-start gap-2">
                  <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                    <div className="flex gap-1 items-center h-5">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={chatEndRef} className="h-1" />
        </div>
      </main>

      {/* ── Input bar ── */}
      {currentSession && (
        <InputBar
          value={input}
          onChange={setInput}
          onSend={() => sendMessage()}
          disabled={isStreaming || !currentSessionId}
          isStreaming={isStreaming}
        />
      )}
    </div>
  );
}

function EmptyState({ onNew }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="text-6xl mb-5">🧪</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">No experiment selected</h2>
      <p className="text-gray-500 text-sm mb-6 max-w-xs">
        Start a new session to begin designing and documenting an experiment with AI guidance.
      </p>
      <button
        onClick={onNew}
        className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
      >
        Start New Experiment
      </button>
    </div>
  );
}

function WelcomeState({ name }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="text-6xl mb-5">🔬</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">{name}</h2>
      <p className="text-gray-500 text-sm max-w-xs">
        Describe your experiment to get started. The AI will interview you to build a complete,
        reproducible experimental design record.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-xs text-left">
        {[
          '💡 Try: "I want to coat ITO glass with PEDOT:PSS"',
          '📋 Say "summarize" to see confirmed parameters',
          '📝 Say "draft protocol" to get execution steps',
          '📊 Say "write up" to draft a report',
        ].map((hint) => (
          <div key={hint} className="text-xs text-gray-400 bg-white border border-gray-100 rounded-lg px-3 py-2">
            {hint}
          </div>
        ))}
      </div>
    </div>
  );
}
