import React, { useState } from "react";
import { ChevronDown, ChevronRight, FileCode, Folder, Star, GitFork, Sparkles, Search, Layers, X, Upload } from "lucide-react";
import { RepoMetadata, RepoFile, OpenTab } from "@/types";

interface VSCodeSidebarProps {
  activeView: "explorer" | "search" | "rag";
  metadata: RepoMetadata | null;
  files: RepoFile[];
  openTabs: OpenTab[];
  activeTabPath: string;
  onSelectFile: (file: RepoFile) => void;
  onCloseTab: (path: string) => void;
  onAskPrompt: (query: string) => void;
  onOpenImport: () => void;
}

export function VSCodeSidebar({
  activeView,
  metadata,
  files,
  openTabs,
  activeTabPath,
  onSelectFile,
  onCloseTab,
  onAskPrompt,
  onOpenImport
}: VSCodeSidebarProps) {
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isOpenEditorsOpen, setIsOpenEditorsOpen] = useState(true);
  const [searchFilter, setSearchFilter] = useState("");

  const filteredFiles = files.filter(f => f.path.toLowerCase().includes(searchFilter.toLowerCase()));

  const getFileIconColor = (path: string) => {
    if (path.endsWith(".ts") || path.endsWith(".tsx")) return "text-[#3178c6]";
    if (path.endsWith(".js") || path.endsWith(".jsx")) return "text-[#f7df1e]";
    if (path.endsWith(".json")) return "text-[#cbcb41]";
    if (path.endsWith(".md")) return "text-[#519aba]";
    if (path.endsWith(".py")) return "text-[#3572A5]";
    return "text-slate-400";
  };

  return (
    <div className="w-60 bg-[#181818] border-r border-[#2b2b2b] flex flex-col select-none overflow-hidden shrink-0">
      <div className="h-9 px-3 flex items-center justify-between border-b border-[#2b2b2b]/60">
        <span className="text-[11px] font-bold text-slate-300 tracking-wider uppercase">
          {activeView === "explorer" ? "Explorer" : "Search Code"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenImport}
            className="h-5 px-1.5 rounded bg-[#252526] hover:bg-[#333333] border border-[#333333] text-[10px] font-mono text-cyan-400 flex items-center gap-1 transition-colors"
            title="Import Repo or Local Files"
          >
            <Upload className="h-2.5 w-2.5" />
            <span>Import</span>
          </button>
          {metadata && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#252526] text-slate-400">
              {files.length}
            </span>
          )}
        </div>
      </div>

      <div className="p-2 border-b border-[#2b2b2b]/50">
        <div className="relative">
          <Search className="h-3 w-3 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filter files..."
            className="w-full h-6 pl-6 pr-2 rounded bg-[#1f1f1f] border border-[#333333] focus:border-cyan-500 text-[11px] text-slate-200 placeholder:text-slate-500 font-mono outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden font-code text-xs">
        {openTabs.length > 0 && (
          <div>
            <div
              onClick={() => setIsOpenEditorsOpen(!isOpenEditorsOpen)}
              className="h-6 px-2 flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-200 hover:bg-[#202020] cursor-pointer"
            >
              {isOpenEditorsOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              <span className="uppercase tracking-wider text-[10px]">Open Editors</span>
            </div>
            {isOpenEditorsOpen && (
              <div className="py-0.5 space-y-0.5">
                {openTabs.map((t) => (
                  <div
                    key={t.path}
                    onClick={() => {
                      const f = files.find(file => file.path === t.path);
                      if (f) onSelectFile(f);
                    }}
                    className={activeTabPath === t.path ? "h-6 px-4 flex items-center justify-between text-[11px] bg-[#2a2d2e] text-white cursor-pointer group" : "h-6 px-4 flex items-center justify-between text-[11px] text-slate-400 hover:bg-[#202020] hover:text-slate-200 cursor-pointer group"}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <FileCode className={"h-3 w-3 shrink-0 " + getFileIconColor(t.path)} />
                      <span className="truncate">{t.title}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab(t.path);
                      }}
                      className="opacity-0 group-hover:opacity-100 hover:bg-[#383838] rounded p-0.5 text-slate-400 hover:text-white transition-opacity"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-1">
          <div
            onClick={() => setIsExplorerOpen(!isExplorerOpen)}
            className="h-6 px-2 flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-200 hover:bg-[#202020] cursor-pointer"
          >
            {isExplorerOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            <span className="uppercase tracking-wider text-[10px] truncate">
              {metadata ? metadata.name.toUpperCase() : "WORKSPACE"}
            </span>
          </div>

          {isExplorerOpen && (
            <div className="py-0.5">
              {filteredFiles.length === 0 ? (
                <div className="px-6 py-4 text-center text-[11px] text-slate-500">
                  <p className="mb-2">No files loaded</p>
                  <button
                    onClick={onOpenImport}
                    className="px-2.5 py-1 rounded bg-[#252526] hover:bg-[#333333] text-cyan-400 border border-[#333333] text-[10px] font-mono inline-flex items-center gap-1"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Import Files</span>
                  </button>
                </div>
              ) : (
                filteredFiles.map((file) => {
                  const isActive = activeTabPath === file.path;
                  return (
                    <div
                      key={file.path}
                      onClick={() => onSelectFile(file)}
                      className={isActive ? "h-6 px-4 flex items-center justify-between text-[11px] bg-[#2a2d2e] text-cyan-300 font-medium cursor-pointer" : "h-6 px-4 flex items-center justify-between text-[11px] text-slate-400 hover:bg-[#202020] hover:text-slate-200 cursor-pointer"}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <FileCode className={"h-3 w-3 shrink-0 " + getFileIconColor(file.path)} />
                        <span className="truncate">{file.path}</span>
                      </div>
                      <span className="text-[9px] text-slate-600 shrink-0 font-mono">
                        {Math.round(file.size / 1024)}k
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {metadata && (
        <div className="p-2.5 bg-[#141414] border-t border-[#2b2b2b] text-[11px] space-y-1.5 shrink-0">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-semibold text-slate-300 truncate max-w-[120px]">{metadata.fullName}</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">
              {metadata.language}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-500">
            {metadata.owner !== "local" ? (
              <>
                <span className="flex items-center gap-1 text-amber-400/80">
                  <Star className="h-2.5 w-2.5 fill-amber-400/20" /> {metadata.stars.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <GitFork className="h-2.5 w-2.5" /> {metadata.forks.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="text-emerald-400 font-mono">Local Workspace</span>
            )}
            <span className="text-cyan-400/80 font-mono ml-auto">
              {metadata.totalChunks} chunks
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
export default VSCodeSidebar;
