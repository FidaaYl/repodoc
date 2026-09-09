import React from 'react';
import { BookOpen, Key, HelpCircle, GitFork, Star, Github } from 'lucide-react';
import { RepoMetadata } from '@/types';

interface HeaderProps {
  metadata: RepoMetadata | null;
  onOpenApiKey: () => void;
  onOpenArchitecture: () => void;
  hasApiKey: boolean;
}

export function Header({ metadata, onOpenApiKey, onOpenArchitecture, hasApiKey }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070a13]/90 backdrop-blur-md px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 p-[1px] shadow-lg shadow-cyan-500/20">
            <div className="h-full w-full bg-[#0d1527] rounded-[11px] flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white tracking-tight">RepoDoc</h1>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                RAG Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Interactive Codebase Intelligence</p>
          </div>
        </div>

        {metadata && (
          <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#0d1527] border border-slate-800 text-xs text-slate-300 font-mono">
            <span className="font-semibold text-cyan-400">{metadata.fullName}</span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-amber-400">
              <Star className="h-3 w-3 fill-amber-400/20" /> {metadata.stars.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <GitFork className="h-3 w-3" /> {metadata.forks.toLocaleString()}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
              {metadata.totalChunks} chunks indexed
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenArchitecture}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d1527] hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-white transition-colors"
          >
            <HelpCircle className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">How RAG Works</span>
          </button>

          <button
            onClick={onOpenApiKey}
            className={hasApiKey ? "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors" : "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-colors"}
          >
            <Key className="h-3.5 w-3.5" />
            <span>{hasApiKey ? "API Key Active" : "Set Gemini Key"}</span>
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-lg bg-[#0d1527] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
export default Header;
