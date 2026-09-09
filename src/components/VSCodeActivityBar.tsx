import React from "react";
import { Files, Search, Upload, Cpu, Settings } from "lucide-react";

interface VSCodeActivityBarProps {
  activeView: "explorer" | "search" | "rag";
  setActiveView: (view: "explorer" | "search" | "rag") => void;
  onOpenImport: () => void;
  onOpenSettings: () => void;
  onOpenArchitecture: () => void;
}

export function VSCodeActivityBar({
  activeView,
  setActiveView,
  onOpenImport,
  onOpenSettings,
  onOpenArchitecture
}: VSCodeActivityBarProps) {
  return (
    <div className="w-12 bg-[#141414] border-r border-[#2b2b2b] flex flex-col justify-between items-center py-2 select-none z-20 shrink-0">
      <div className="flex flex-col items-center gap-1 w-full">
        <button
          onClick={() => setActiveView("explorer")}
          className={activeView === "explorer" ? "w-full h-11 flex items-center justify-center text-white border-l-2 border-cyan-400 bg-[#1e1e1e]/60 transition-colors" : "w-full h-11 flex items-center justify-center text-slate-500 hover:text-slate-300 border-l-2 border-transparent transition-colors"}
          title="Explorer (Files)"
        >
          <Files className="h-5 w-5" />
        </button>

        <button
          onClick={() => setActiveView("search")}
          className={activeView === "search" ? "w-full h-11 flex items-center justify-center text-white border-l-2 border-cyan-400 bg-[#1e1e1e]/60 transition-colors" : "w-full h-11 flex items-center justify-center text-slate-500 hover:text-slate-300 border-l-2 border-transparent transition-colors"}
          title="Search Codebase"
        >
          <Search className="h-5 w-5" />
        </button>

        <button
          onClick={onOpenImport}
          className="w-full h-11 flex items-center justify-center text-slate-500 hover:text-cyan-400 border-l-2 border-transparent transition-colors"
          title="Import GitHub Repo or Local Folder"
        >
          <Upload className="h-5 w-5" />
        </button>

        <button
          onClick={onOpenArchitecture}
          className="w-full h-11 flex items-center justify-center text-slate-500 hover:text-slate-300 border-l-2 border-transparent transition-colors"
          title="RAG Vector Pipeline Architecture"
        >
          <Cpu className="h-5 w-5 text-cyan-400/80" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-1 w-full">
        <button
          onClick={onOpenSettings}
          className="w-full h-11 flex items-center justify-center text-slate-500 hover:text-slate-300 border-l-2 border-transparent transition-colors"
          title="Credentials & Settings"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
export default VSCodeActivityBar;
