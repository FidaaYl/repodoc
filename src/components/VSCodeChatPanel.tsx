import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Loader2, Code, ArrowUpRight, ExternalLink } from "lucide-react";
import { ChatMessage, SearchResult } from "@/types";

interface VSCodeChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (query: string) => Promise<void>;
  isStreaming: boolean;
  repoKey: string;
  onJumpToCitation: (filePath: string, startLine: number, endLine: number) => void;
}

const SUGGESTIONS = [
  "How does state subscription work?",
  "Explain createStore implementation",
  "How does useStore connect to React?",
  "What are the main exported types?",
];

export function VSCodeChatPanel({
  messages,
  onSendMessage,
  isStreaming,
  repoKey,
  onJumpToCitation
}: VSCodeChatPanelProps) {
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
    <div className="w-80 lg:w-96 bg-[#181818] border-l border-[#2b2b2b] flex flex-col select-none overflow-hidden shrink-0">
      <div className="h-9 px-3.5 flex items-center justify-between border-b border-[#2b2b2b]/60 bg-[#1e1e1e]">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-white">
            <Bot className="h-2.5 w-2.5" />
          </div>
          <span className="text-[11px] font-bold text-slate-200 tracking-wide uppercase">RepoDoc Copilot</span>
        </div>
        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-500/20">
          RAG v2.0
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 font-sans text-xs">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-[#252526] border border-[#333333] flex items-center justify-center text-cyan-400 shadow-md">
              <Bot className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-xs text-slate-200">Codebase Intelligence</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs">
                Ask questions about {repoKey}. Retrieved code chunks will link directly to the Editor view.
              </p>
            </div>

            <div className="w-full pt-2 space-y-1.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>Suggested Prompts</span>
              </div>
              <div className="space-y-1">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => onSendMessage(s)}
                    className="w-full text-left p-2 rounded-lg bg-[#1f1f1f] hover:bg-[#282828] border border-[#2b2b2b] hover:border-cyan-500/30 text-[11px] text-slate-300 hover:text-cyan-300 font-mono transition-all flex items-center justify-between group"
                  >
                    <span className="truncate">{s}</span>
                    <ArrowUpRight className="h-3 w-3 text-slate-600 group-hover:text-cyan-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={msg.role === "user" ? "flex flex-col items-end space-y-1" : "flex flex-col items-start space-y-1.5"}>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold px-1">
                {msg.role === "user" ? (
                  <><span>You</span><User className="h-2.5 w-2.5 text-slate-400" /></>
                ) : (
                  <><Bot className="h-2.5 w-2.5 text-cyan-400" /><span>RepoDoc Copilot</span></>
                )}
              </div>

              <div className={msg.role === "user" ? "p-3 rounded-xl rounded-tr-none bg-cyan-600/30 border border-cyan-500/30 text-white max-w-[90%] text-xs leading-relaxed" : "p-3.5 rounded-xl rounded-tl-none bg-[#1f1f1f] border border-[#2b2b2b] text-slate-200 w-full text-xs leading-relaxed space-y-2"}>
                <div className="whitespace-pre-wrap font-sans">
                  {msg.content}
                </div>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-2 border-t border-[#2b2b2b] space-y-1.5">
                    <div className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Code className="h-3 w-3" />
                      <span>Source References ({msg.citations.length})</span>
                    </div>
                    <div className="space-y-1">
                      {msg.citations.map((c, idx) => (
                        <button
                          key={idx}
                          onClick={() => onJumpToCitation(c.chunk.filePath, c.chunk.startLine, c.chunk.endLine)}
                          className="w-full flex items-center justify-between p-2 rounded bg-[#141414] hover:bg-[#252526] border border-[#2b2b2b] hover:border-cyan-500/40 text-left font-mono text-[10px] text-slate-300 hover:text-cyan-300 transition-all group"
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="px-1 py-0.2 rounded bg-[#2b2b2b] text-cyan-400 font-bold">
                              L{c.chunk.startLine}-{c.chunk.endLine}
                            </span>
                            <span className="truncate">{c.chunk.filePath}</span>
                          </div>
                          <span className="text-[9px] text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                            Open in Editor <ExternalLink className="h-2.5 w-2.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-2.5 bg-[#1e1e1e] border-t border-[#2b2b2b] flex gap-1.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={"Ask Copilot about " + repoKey + "..."}
          disabled={isStreaming}
          className="flex-1 h-8 px-3 rounded-md bg-[#141414] border border-[#333333] focus:border-cyan-500 text-xs text-slate-200 placeholder:text-slate-500 outline-none font-sans transition-all"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="h-8 px-3 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isStreaming ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
        </button>
      </form>
    </div>
  );
}
export default VSCodeChatPanel;
