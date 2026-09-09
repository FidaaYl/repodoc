import React, { useState } from "react";
import { Search, Github, Key, HelpCircle, Sparkles, Loader2, Check, ArrowRight, Upload } from "lucide-react";
import { RepoMetadata } from "@/types";

interface MacTitleBarProps {
  metadata: RepoMetadata | null;
  currentRepoKey: string;
  onIndexRepo: (url: string) => Promise<void>;
  isIndexing: boolean;
  onOpenApiKey: () => void;
  onOpenArchitecture: () => void;
  onOpenImport: () => void;
  hasApiKey: boolean;
}

const SAMPLE_REPOS = [
  { name: "pmndrs/zustand", label: "zustand" },
  { name: "colinhacks/zod", label: "zod" },
  { name: "expressjs/express", label: "express" },
  { name: "facebook/react", label: "react" },
];

export function MacTitleBar({
  metadata,
  currentRepoKey,
  onIndexRepo,
  isIndexing,
  onOpenApiKey,
  onOpenArchitecture,
  onOpenImport,
  hasApiKey
}: MacTitleBarProps) {
  const [inputUrl, setInputUrl] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim() || isIndexing) return;
    onIndexRepo(inputUrl.trim());
    setInputUrl("");
  };

  return (
    <div className="h-10 bg-[#1e1e1e] border-b border-[#2b2b2b] flex items-center justify-between px-3 select-none z-30 shrink-0">
      <div className="flex items-center gap-2 w-48">
        <div className="flex items-center gap-1.5 group">
          <button aria-label="Close" className="h-3 w-3 rounded-full bg-[#ff5f56] border border-[#e0443e] hover:brightness-90 transition-all flex items-center justify-center text-[8px] text-black/60 font-bold"></button>
          <button aria-label="Minimize" className="h-3 w-3 rounded-full bg-[#ffbd2e] border border-[#dea123] hover:brightness-90 transition-all flex items-center justify-center text-[8px] text-black/60 font-bold"></button>
          <button aria-label="Maximize" className="h-3 w-3 rounded-full bg-[#27c93f] border border-[#1aab29] hover:brightness-90 transition-all flex items-center justify-center text-[8px] text-black/60 font-bold"></button>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 ml-2 text-xs font-semibold text-slate-400">
          <span className="text-slate-300 font-bold">RepoDoc</span>
          <span className="text-[10px] px-1 py-0.2 rounded bg-[#2d2d2d] text-cyan-400 font-mono">IDE</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 max-w-lg mx-2 relative">
        <div className="relative flex items-center">
          <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder={isIndexing ? "Indexing repository..." : "Search or index GitHub repo (e.g. facebook/react)"}
            disabled={isIndexing}
            className="w-full h-6.5 pl-8 pr-16 rounded-md bg-[#141414] border border-[#333333] focus:border-cyan-500 focus:bg-[#1a1a1a] text-xs text-slate-200 placeholder:text-slate-500 font-mono outline-none transition-all text-center focus:text-left shadow-inner"
          />
          <div className="absolute right-1.5 flex items-center gap-1">
            {isIndexing ? (
              <Loader2 className="h-3.5 w-3.5 text-cyan-400 animate-spin mr-1" />
            ) : (
              <button type="submit" className="px-1.5 py-0.5 rounded bg-cyan-600/30 hover:bg-cyan-600/50 text-[10px] font-mono text-cyan-300 transition-colors">
                ↵ Enter
              </button>
            )}
          </div>
        </div>

        {isFocused && (
          <div className="absolute top-8 left-0 right-0 bg-[#181818] border border-[#333333] rounded-lg p-2 shadow-2xl z-50 text-xs space-y-1">
            <div className="flex items-center justify-between px-2 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
              <span>Quick Switch Repositories</span>
              <button
                type="button"
                onClick={onOpenImport}
                className="text-cyan-400 hover:underline flex items-center gap-1 capitalize"
              >
                <Upload className="h-2.5 w-2.5" /> Upload Local Files
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 pt-1">
              {SAMPLE_REPOS.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => onIndexRepo(r.name)}
                  className="flex items-center justify-between px-2 py-1 rounded bg-[#222222] hover:bg-cyan-950/40 hover:border-cyan-500/40 border border-transparent text-left text-slate-300 font-mono text-[11px] transition-colors"
                >
                  <span>{r.name}</span>
                  <span className="text-[9px] text-slate-500">{r.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </form>

      <div className="flex items-center gap-2 w-48 justify-end">
        <button
          onClick={onOpenImport}
          className="h-6 px-2 rounded bg-[#252526] hover:bg-[#333333] text-cyan-400 hover:text-cyan-300 border border-[#333333] text-[11px] flex items-center gap-1 transition-colors font-medium"
          title="Import GitHub Repo or Local Folder"
        >
          <Upload className="h-3 w-3" />
          <span className="hidden md:inline">Import</span>
        </button>

        <button
          onClick={onOpenArchitecture}
          className="h-6 px-2 rounded bg-[#252526] hover:bg-[#333333] text-slate-300 hover:text-white border border-[#333333] text-[11px] flex items-center gap-1 transition-colors"
          title="How RAG Vector Search Works"
        >
          <HelpCircle className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden md:inline font-medium">Guide</span>
        </button>

        <button
          onClick={onOpenApiKey}
          className={hasApiKey ? "h-6 px-2 rounded bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-500/30 text-[11px] flex items-center gap-1 font-medium transition-colors" : "h-6 px-2 rounded bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 border border-cyan-500/30 text-[11px] flex items-center gap-1 font-medium transition-colors"}
          title="Configure Google Gemini Key"
        >
          <Key className="h-3 w-3" />
          <span className="hidden sm:inline">{hasApiKey ? "Active" : "Key"}</span>
        </button>
      </div>
    </div>
  );
}
export default MacTitleBar;
