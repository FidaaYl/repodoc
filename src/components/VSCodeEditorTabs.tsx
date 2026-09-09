import React from 'react';
import { FileCode, X, ChevronRight, Sparkles } from 'lucide-react';
import { OpenTab } from '@/types';

interface VSCodeEditorTabsProps {
  tabs: OpenTab[];
  activeTabPath: string;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string) => void;
  repoKey: string;
}

export function VSCodeEditorTabs({
  tabs,
  activeTabPath,
  onSelectTab,
  onCloseTab,
  repoKey
}: VSCodeEditorTabsProps) {
  const activeTab = tabs.find(t => t.path === activeTabPath);
  const pathSegments = activeTab ? activeTab.path.split('/') : [];

  return (
    <div className="bg-[#181818] border-b border-[#2b2b2b] select-none shrink-0">
      <div className="flex items-center overflow-x-auto h-9">
        {tabs.map((tab) => {
          const isActive = tab.path === activeTabPath;
          return (
            <div
              key={tab.path}
              onClick={() => onSelectTab(tab.path)}
              className={isActive ? "h-full px-3.5 flex items-center gap-2 bg-[#1f1f1f] text-slate-200 border-t-2 border-cyan-400 border-r border-[#2b2b2b] text-xs font-code cursor-pointer group" : "h-full px-3.5 flex items-center gap-2 bg-[#141414] text-slate-400 hover:bg-[#1b1b1b] hover:text-slate-300 border-t-2 border-transparent border-r border-[#2b2b2b] text-xs font-code cursor-pointer group"}
            >
              <FileCode className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span className="truncate max-w-[140px]">{tab.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.path);
                }}
                className="p-0.5 rounded hover:bg-[#333333] text-slate-500 hover:text-slate-200 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>

      {activeTab && (
        <div className="h-6 px-4 bg-[#1e1e1e] border-t border-[#2b2b2b]/40 flex items-center gap-1.5 text-[11px] font-mono text-slate-500 overflow-x-auto">
          <span className="text-slate-400">{repoKey}</span>
          {pathSegments.map((segment, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
              <span className={idx === pathSegments.length - 1 ? "text-cyan-300 font-medium" : "text-slate-400"}>
                {segment}
              </span>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
export default VSCodeEditorTabs;
