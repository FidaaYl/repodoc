import React, { useState } from 'react';
import { Folder, FileCode, Database, Search } from 'lucide-react';

interface FileTreeDrawerProps {
  files: Array<{ path: string; size: number; language: string }>;
  totalChunks: number;
  repoName: string;
}

export function FileTreeDrawer({ files, totalChunks, repoName }: FileTreeDrawerProps) {
  const [filter, setFilter] = useState("");

  const filtered = files.filter(f => f.path.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="h-full flex flex-col bg-[#0a101f] border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-800/80 bg-[#0d1527]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4 text-cyan-400" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wider">Indexed Files</h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-slate-800 font-mono text-[10px] text-cyan-400">
            {files.length} files
          </span>
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter files..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#070a13] border border-slate-800 text-xs text-slate-200 placeholder:text-slate-600 font-mono outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No files found</div>
        ) : (
          filtered.map((f, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-800/50 text-xs font-mono group transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileCode className="h-3.5 w-3.5 text-slate-400 group-hover:text-cyan-400 shrink-0" />
                <span className="text-slate-300 truncate group-hover:text-white">{f.path}</span>
              </div>
              <span className="text-[10px] text-slate-600 shrink-0">
                {Math.round(f.size / 1024)} KB
              </span>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-[#070a13] border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-emerald-400" />
          <span>Vector Store Ready</span>
        </span>
        <span className="font-mono text-cyan-400 font-semibold">{totalChunks} Chunks</span>
      </div>
    </div>
  );
}
export default FileTreeDrawer;
