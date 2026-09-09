import React, { useState, useEffect, useRef } from "react";
import { Copy, Check, FileCode, Layers, Terminal } from "lucide-react";
import { OpenTab } from "@/types";

interface VSCodeCodeViewerProps {
  tab: OpenTab | null;
}

export function VSCodeCodeViewer({ tab }: VSCodeCodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const highlightedRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (tab?.highlightRange && highlightedRef.current) {
      highlightedRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [tab?.highlightRange]);

  const handleCopy = () => {
    if (!tab) return;
    navigator.clipboard.writeText(tab.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!tab) {
    return (
      <div className="flex-1 bg-[#1f1f1f] flex flex-col items-center justify-center text-slate-500 p-8 select-none">
        <div className="h-16 w-16 rounded-2xl bg-[#141414] border border-[#2b2b2b] flex items-center justify-center text-slate-600 mb-4">
          <FileCode className="h-8 w-8" />
        </div>
        <h3 className="text-sm font-semibold text-slate-400 mb-1">No File Selected</h3>
        <p className="text-xs text-slate-600 text-center max-w-sm">
          Select a file from the Explorer on the left, or click a citation in the Copilot Chat to inspect its implementation.
        </p>
      </div>
    );
  }

  const lines = tab.content.split("\n");
  const hlStart = tab.highlightRange?.startLine || -1;
  const hlEnd = tab.highlightRange?.endLine || -1;

  return (
    <div className="flex-1 bg-[#1f1f1f] flex flex-col overflow-hidden relative">
      <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
        {tab.highlightRange && (
          <div className="px-2.5 py-1 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono flex items-center gap-1.5 shadow-lg backdrop-blur-md animate-pulse">
            <Layers className="h-3 w-3" />
            <span>Citing Lines {hlStart}-{hlEnd}</span>
          </div>
        )}
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md bg-[#2d2d2d]/90 hover:bg-[#3d3d3d] text-slate-400 hover:text-white border border-[#3d3d3d] text-xs transition-colors shadow-md backdrop-blur-sm"
          title="Copy File Contents"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="flex-1 overflow-auto font-code text-xs leading-5 p-4">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = lineNum >= hlStart && lineNum <= hlEnd;
              return (
                <tr
                  key={idx}
                  ref={lineNum === hlStart ? highlightedRef : null}
                  className={isHighlighted ? "citation-highlight bg-cyan-950/20" : "hover:bg-[#282828]"}
                >
                  <td className="w-12 text-right pr-4 text-slate-600 select-none font-mono text-[11px] align-top">
                    {lineNum}
                  </td>
                  <td className={isHighlighted ? "text-cyan-100 font-medium whitespace-pre pl-2 font-mono" : "text-slate-300 whitespace-pre pl-2 font-mono"}>
                    {line || " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default VSCodeCodeViewer;
