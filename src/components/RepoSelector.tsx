import React, { useState } from 'react';
import { Github, Loader2, Sparkles, Check, ArrowRight, FolderGit2 } from 'lucide-react';

interface RepoSelectorProps {
  onIndex: (repoUrl: string) => Promise<void>;
  isLoading: boolean;
  progressStep: string;
  currentRepoKey: string;
}

const SAMPLE_REPOS = [
  { name: "pmndrs/zustand", tag: "TypeScript" },
  { name: "expressjs/express", tag: "JavaScript" },
  { name: "colinhacks/zod", tag: "TypeScript" },
  { name: "facebook/react", tag: "JavaScript" },
];

export function RepoSelector({ onIndex, isLoading, progressStep, currentRepoKey }: RepoSelectorProps) {
  const [inputUrl, setInputUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim() || isLoading) return;
    onIndex(inputUrl.trim());
  };

  const handleSampleClick = (repoName: string) => {
    setInputUrl(repoName);
    onIndex(repoName);
  };

  return (
    <div className="w-full rounded-2xl bg-gradient-to-b from-[#0d1527] to-[#0a101f] border border-slate-800 p-5 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-cyan-400" />
            <span>Index a GitHub Repository</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Enter any public repo URL or choose a pre-indexed sample to explore immediately
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Github className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="e.g. facebook/react or https://github.com/pmndrs/zustand"
            disabled={isLoading}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070a13] border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-xs sm:text-sm text-white placeholder:text-slate-600 font-mono outline-none transition-all disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !inputUrl.trim()}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Indexing...</span>
            </>
          ) : (
            <>
              <span>Index & Vectorize</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {isLoading && (
        <div className="mt-3 p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 flex items-center gap-3 text-xs text-cyan-300 animate-pulse">
          <Loader2 className="h-4 w-4 animate-spin text-cyan-400 shrink-0" />
          <span className="font-mono">{progressStep || "Parsing AST tree and computing embeddings..."}</span>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-800/80">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-medium">Quick test with popular repositories:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_REPOS.map((repo) => {
            const isSelected = currentRepoKey.toLowerCase() === repo.name.toLowerCase();
            return (
              <button
                key={repo.name}
                onClick={() => handleSampleClick(repo.name)}
                disabled={isLoading}
                className={isSelected ? "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border bg-cyan-500/15 border-cyan-500/40 text-cyan-300 font-semibold transition-all" : "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border bg-[#070a13] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white transition-all"}
              >
                <span>{repo.name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                  {repo.tag}
                </span>
                {isSelected && <Check className="h-3 w-3 text-cyan-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default RepoSelector;
