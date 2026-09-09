import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, Code } from 'lucide-react';
import { ChatMessage } from '@/types';
import { CitationCard } from './CitationCard';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (query: string) => Promise<void>;
  isStreaming: boolean;
  repoKey: string;
}

const SUGGESTED_QUERIES = [
  "How does the state subscription mechanism work in this repository?",
  "Explain the core API exports and main interfaces.",
  "Where is equality checking handled and how does it prevent unnecessary renders?",
  "Walk me through the file structure and key modules.",
];

export function ChatInterface({ messages, onSendMessage, isStreaming, repoKey }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-[#0a101f] border border-slate-800 rounded-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-xl shadow-cyan-500/10">
              <Bot className="h-7 w-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="font-bold text-base text-white">Ask anything about {repoKey}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                RepoDoc searches indexed vector embeddings, retrieves exact code chunks, and explains with line citations.
              </p>
            </div>

            <div className="w-full max-w-lg pt-2 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 justify-center mb-1">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Suggested questions:</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {SUGGESTED_QUERIES.map((qText, i) => (
                  <button
                    key={i}
                    onClick={() => onSendMessage(qText)}
                    className="text-left p-2.5 rounded-xl bg-[#0d1527] hover:bg-slate-800/80 border border-slate-800/90 text-xs text-slate-300 hover:text-cyan-300 transition-all font-mono"
                  >
                    → {qText}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={msg.role === "user" ? "flex gap-3.5 justify-end" : "flex gap-3.5 justify-start"}>
              {msg.role !== "user" && (
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 p-[1px] shrink-0 mt-0.5">
                  <div className="h-full w-full bg-[#0d1527] rounded-[7px] flex items-center justify-center text-cyan-400">
                    <Bot className="h-4 w-4" />
                  </div>
                </div>
              )}

              <div className={msg.role === "user" ? "max-w-2xl space-y-3 items-end" : "max-w-2xl space-y-3 items-start"}>
                <div className={msg.role === "user" ? "p-4 rounded-2xl text-xs sm:text-sm leading-relaxed bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-br-none shadow-lg shadow-cyan-600/20" : "p-4 rounded-2xl text-xs sm:text-sm leading-relaxed bg-[#0d1527] border border-slate-800 text-slate-200 rounded-bl-none shadow-md"}>
                  <div className="whitespace-pre-wrap font-sans space-y-2">
                    {msg.content}
                  </div>
                </div>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 font-semibold">
                      <Code className="h-3.5 w-3.5" />
                      <span>Retrieved Source Citations ({msg.citations.length}):</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.citations.map((cit, idx) => (
                        <CitationCard key={idx} citation={cit} index={idx} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.role === "user" && (
                <div className="h-8 w-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 md:p-4 border-t border-slate-800/80 bg-[#0d1527] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this repository..."
          disabled={isStreaming}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#070a13] border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-xs sm:text-sm text-white placeholder:text-slate-600 outline-none transition-all"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isStreaming ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </form>
    </div>
  );
}
export default ChatInterface;
