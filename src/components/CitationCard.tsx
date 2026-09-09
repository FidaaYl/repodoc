import React, { useState } from 'react';
import { FileCode, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { SearchResult } from '@/types';

interface CitationCardProps {
  citation: SearchResult;
  index: number;
}

export function CitationCard({ citation, index }: CitationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(citation.chunk.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const relevancePct = Math.round(citation.similarity * 100);

  return (
    <div className="rounded-lg border border-slate-800 bg-[#0d1527] hover:border-slate-700 transition-all overflow-hidden text-xs">
      <div className="flex items-center justify-between px-3 py-2 bg-[#121c33] border-b border-slate-800/80 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center justify-center h-4 w-4 rounded-full bg-cyan-500/20 text-cyan-400 font-mono text-[10px] font-bold">
            {index + 1}
          </span>
          <FileCode className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
          <span className="font-mono font-medium text-slate-200 truncate">
            {citation.chunk.filePath}
          </span>
          <span className="text-[11px] font-mono text-slate-400 shrink-0">
            L{citation.chunk.startLine}-{citation.chunk.endLine}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-mono text-[10px] border border-cyan-500/20">
            <span>{relevancePct}% match</span>
          </div>

          <button
            onClick={handleCopy}
            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Copy snippet"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          </button>

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-3 bg-[#080d19] overflow-x-auto border-t border-slate-800/50">
          <pre className="font-mono text-[11px] text-slate-300 leading-relaxed">
            <code>{citation.chunk.content}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
export default CitationCard;
