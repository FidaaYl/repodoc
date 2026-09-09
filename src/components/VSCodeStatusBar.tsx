import React from "react";
import { GitBranch, Radio, Database, CheckCircle2 } from "lucide-react";
import { RepoMetadata } from "@/types";

interface VSCodeStatusBarProps {
  metadata: RepoMetadata | null;
  hasApiKey: boolean;
  isStreaming: boolean;
}

export function VSCodeStatusBar({ metadata, hasApiKey, isStreaming }: VSCodeStatusBarProps) {
  return (
    <div className="h-6 bg-[#007acc] text-white flex items-center justify-between px-3 text-[11px] font-mono select-none z-30 shrink-0 shadow-inner">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
          <GitBranch className="h-3 w-3" />
          <span>{metadata ? metadata.defaultBranch : "main"}*</span>
        </div>

        <div className="flex items-center gap-1.5 hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
          <Radio className={isStreaming ? "h-2.5 w-2.5 animate-ping text-amber-300" : "h-2.5 w-2.5 text-emerald-300"} />
          <span>{isStreaming ? "Gemini 2.0 Streaming..." : "Gemini 2.0 Flash (Online)"}</span>
        </div>

        {metadata && (
          <div className="hidden sm:flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
            <Database className="h-3 w-3 text-cyan-200" />
            <span>{metadata.totalChunks} Chunks (768-dim)</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden md:inline hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
          UTF-8
        </span>
        <span className="hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
          {metadata?.language || "TypeScript"}
        </span>
        <div className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded cursor-pointer transition-colors">
          <CheckCircle2 className="h-3 w-3 text-emerald-200" />
          <span>Prettier</span>
        </div>
      </div>
    </div>
  );
}
export default VSCodeStatusBar;
