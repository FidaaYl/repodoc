"use client";

import React, { useState, useEffect } from "react";
import { MacTitleBar } from "@/components/MacTitleBar";
import { VSCodeActivityBar } from "@/components/VSCodeActivityBar";
import { VSCodeSidebar } from "@/components/VSCodeSidebar";
import { VSCodeEditorTabs } from "@/components/VSCodeEditorTabs";
import { VSCodeCodeViewer } from "@/components/VSCodeCodeViewer";
import { VSCodeChatPanel } from "@/components/VSCodeChatPanel";
import { VSCodeStatusBar } from "@/components/VSCodeStatusBar";
import { ArchitectureModal } from "@/components/ArchitectureModal";
import { ApiKeyModal } from "@/components/ApiKeyModal";
import { ImportModal } from "@/components/ImportModal";
import { RepoMetadata, RepoFile, ChatMessage, OpenTab, SearchResult } from "@/types";

const DEMO_FILES: RepoFile[] = [
  {
    path: "src/vanilla.ts",
    size: 2400,
    language: "typescript",
    content: `// [File: src/vanilla.ts | Lines 1-45]
export interface StoreApi<T> {
  setState: (partial: any, replace?: boolean) => void;
  getState: () => T;
  getInitialState: () => T;
  subscribe: (listener: (state: T, prevState: T) => void) => () => void;
}

export const createStoreImpl = (createState: any) => {
  type Listener = (state: any, prevState: any) => void;
  let state: any;
  const listeners: Set<Listener> = new Set();

  const setState = (partial: any, replace?: boolean) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace ?? (typeof nextState !== "object" || nextState === null))
        ? nextState
        : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };

  const getState = () => state;
  const getInitialState = () => state;
  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const api = { setState, getState, getInitialState, subscribe };
  state = createState(setState, getState, api);
  return api;
};`
  },
  {
    path: "src/react.ts",
    size: 1800,
    language: "typescript",
    content: `// [File: src/react.ts | Lines 1-35]
import ReactExports from "react";
import useSyncExternalStoreExports from "use-sync-external-store/shim/with-selector.js";

const { useSyncExternalStoreWithSelector } = useSyncExternalStoreExports;

export function useStore<TState, StateSlice>(
  api: any,
  selector: (state: TState) => StateSlice = (s: any) => s,
  equalityFn?: (a: StateSlice, b: StateSlice) => boolean,
) {
  const slice = useSyncExternalStoreWithSelector(
    api.subscribe,
    api.getState,
    api.getServerState || api.getState,
    selector,
    equalityFn,
  );
  ReactExports.useDebugValue(slice);
  return slice;
}`
  },
  {
    path: "src/index.ts",
    size: 400,
    language: "typescript",
    content: `// [File: src/index.ts | Lines 1-10]
export * from "./vanilla";
export * from "./react";
export { create } from "./react";
export default { create: (fn: any) => fn };`
  }
];

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [isApiKeyOpen, setIsApiKeyOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [activeView, setActiveView] = useState<"explorer" | "search" | "rag">("explorer");

  const [currentRepoKey, setCurrentRepoKey] = useState("pmndrs/zustand");
  const [metadata, setMetadata] = useState<RepoMetadata | null>({
    owner: "pmndrs",
    name: "zustand",
    fullName: "pmndrs/zustand",
    description: "🐻 Bear necessities for state management in React",
    stars: 48500,
    forks: 1600,
    language: "TypeScript",
    defaultBranch: "main",
    totalFiles: 3,
    totalChunks: 3,
    indexedAt: new Date().toISOString()
  });
  const [filesList, setFilesList] = useState<RepoFile[]>(DEMO_FILES);
  const [openTabs, setOpenTabs] = useState<OpenTab[]>([
    { path: "src/vanilla.ts", title: "vanilla.ts", language: "typescript", content: DEMO_FILES[0].content },
    { path: "src/react.ts", title: "react.ts", language: "typescript", content: DEMO_FILES[1].content }
  ]);
  const [activeTabPath, setActiveTabPath] = useState("src/vanilla.ts");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isIndexing, setIsIndexing] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem("repodoc_gemini_key");
    const savedToken = localStorage.getItem("repodoc_gh_token");
    if (savedKey) setApiKey(savedKey);
    if (savedToken) setGithubToken(savedToken);
  }, []);

  const handleSaveCredentials = (newKey: string, newToken: string) => {
    setApiKey(newKey);
    setGithubToken(newToken);
    if (newKey) localStorage.setItem("repodoc_gemini_key", newKey);
    else localStorage.removeItem("repodoc_gemini_key");
    if (newToken) localStorage.setItem("repodoc_gh_token", newToken);
    else localStorage.removeItem("repodoc_gh_token");
  };

  const handleIndexRepo = async (repoUrl: string) => {
    setIsIndexing(true);
    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, apiKey, githubToken })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ingestion failed");

      setMetadata(data.metadata);
      setCurrentRepoKey(data.metadata.fullName);
      if (data.sampleFiles && data.sampleFiles.length > 0) {
        setFilesList(data.sampleFiles);
        const first = data.sampleFiles[0];
        const newTab: OpenTab = {
          path: first.path,
          title: first.path.split("/").pop() || first.path,
          language: first.language,
          content: first.content || "// " + first.path
        };
        setOpenTabs([newTab]);
        setActiveTabPath(newTab.path);
      }
      setMessages([{
        id: "init-" + Date.now(),
        role: "assistant",
        content: `✅ Successfully indexed **${data.metadata.fullName}** (${data.filesCount} files, ${data.chunksCount} vector chunks).

Ask me anything about how the architecture, functions, or state patterns work!`,
        timestamp: Date.now()
      }]);
    } catch (err: unknown) {
      alert("Error indexing repository: " + (err as Error).message);
    } finally {
      setIsIndexing(false);
    }
  };

  const handleImportLocalFiles = async (projectName: string, customFiles: RepoFile[]) => {
    setIsIndexing(true);
    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName, customFiles, apiKey })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      setMetadata(data.metadata);
      setCurrentRepoKey(data.metadata.fullName);
      if (data.files && data.files.length > 0) {
        setFilesList(data.files);
        const first = data.files[0];
        const newTab: OpenTab = {
          path: first.path,
          title: first.path.split("/").pop() || first.path,
          language: first.language,
          content: first.content || "// " + first.path
        };
        setOpenTabs([newTab]);
        setActiveTabPath(newTab.path);
      }
      setMessages([{
        id: "init-" + Date.now(),
        role: "assistant",
        content: `📁 Successfully loaded local workspace **${data.metadata.fullName}** (${data.filesCount} files, ${data.chunksCount} chunks indexed).

Ask me anything about your uploaded files or code logic!`,
        timestamp: Date.now()
      }]);
    } catch (err: unknown) {
      alert("Error importing files: " + (err as Error).message);
    } finally {
      setIsIndexing(false);
    }
  };

  const handleSelectFile = (file: RepoFile) => {
    const existing = openTabs.find(t => t.path === file.path);
    if (!existing) {
      const newTab: OpenTab = {
        path: file.path,
        title: file.path.split("/").pop() || file.path,
        language: file.language,
        content: file.content || "// " + file.path
      };
      setOpenTabs(prev => [...prev, newTab]);
    }
    setActiveTabPath(file.path);
  };

  const handleCloseTab = (path: string) => {
    const nextTabs = openTabs.filter(t => t.path !== path);
    setOpenTabs(nextTabs);
    if (activeTabPath === path && nextTabs.length > 0) {
      setActiveTabPath(nextTabs[nextTabs.length - 1].path);
    }
  };

  const handleJumpToCitation = (filePath: string, startLine: number, endLine: number) => {
    const file = filesList.find(f => f.path === filePath) || {
      path: filePath,
      size: 1024,
      content: "// Code snippet for " + filePath,
      language: "typescript",
    };

    const existing = openTabs.find(t => t.path === filePath);
    if (existing) {
      setOpenTabs(prev => prev.map(t => t.path === filePath ? { ...t, highlightRange: { startLine, endLine } } : t));
    } else {
      const newTab: OpenTab = {
        path: file.path,
        title: file.path.split("/").pop() || file.path,
        language: file.language,
        content: file.content,
        highlightRange: { startLine, endLine }
      };
      setOpenTabs(prev => [...prev, newTab]);
    }
    setActiveTabPath(filePath);
  };

  const handleSendMessage = async (query: string) => {
    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      content: query,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);

    const botMsgId = "bot-" + Date.now();
    const botPlaceholder: ChatMessage = {
      id: botMsgId,
      role: "assistant",
      content: "",
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, botPlaceholder]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, repoKey: currentRepoKey, apiKey })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Chat query failed");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");
      const decoder = new TextDecoder();
      let accumulated = "";
      let citations: SearchResult[] = [];
      let parsedMeta = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        accumulated += text;

        if (!parsedMeta && accumulated.includes("---CITATION_META_END---\n")) {
          const parts = accumulated.split("---CITATION_META_END---\n");
          try {
            const metaObj = JSON.parse(parts[0]);
            if (metaObj.type === "citations") {
              citations = metaObj.citations;
            }
          } catch {}
          accumulated = parts[1] || "";
          parsedMeta = true;
        }

        if (parsedMeta) {
          setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, content: accumulated, citations } : m));
        }
      }
    } catch (err: unknown) {
      setMessages(prev => prev.map(m => m.id === botMsgId ? {
        ...m,
        content: "⚠️ Error: " + (err as Error).message
      } : m));
    } finally {
      setIsStreaming(false);
    }
  };

  const activeTab = openTabs.find(t => t.path === activeTabPath) || null;

  return (
    <div className="min-h-screen p-2 md:p-6 lg:p-8 flex items-center justify-center">
      <div className="w-full max-w-[1600px] h-[92vh] max-h-[1050px] bg-[#1e1e1e] rounded-xl border border-[#383838] shadow-2xl shadow-black/80 flex flex-col overflow-hidden ring-1 ring-white/10">
        <MacTitleBar
          metadata={metadata}
          currentRepoKey={currentRepoKey}
          onIndexRepo={handleIndexRepo}
          isIndexing={isIndexing}
          onOpenApiKey={() => setIsApiKeyOpen(true)}
          onOpenArchitecture={() => setIsArchOpen(true)}
          onOpenImport={() => setIsImportOpen(true)}
          hasApiKey={Boolean(apiKey)}
        />

        <div className="flex-1 flex overflow-hidden">
          <VSCodeActivityBar
            activeView={activeView}
            setActiveView={setActiveView}
            onOpenImport={() => setIsImportOpen(true)}
            onOpenSettings={() => setIsApiKeyOpen(true)}
            onOpenArchitecture={() => setIsArchOpen(true)}
          />

          <VSCodeSidebar
            activeView={activeView}
            metadata={metadata}
            files={filesList}
            openTabs={openTabs}
            activeTabPath={activeTabPath}
            onSelectFile={handleSelectFile}
            onCloseTab={handleCloseTab}
            onAskPrompt={(qText) => handleSendMessage(qText)}
            onOpenImport={() => setIsImportOpen(true)}
          />

          <div className="flex-1 flex flex-col min-w-0 bg-[#1f1f1f]">
            <VSCodeEditorTabs
              tabs={openTabs}
              activeTabPath={activeTabPath}
              onSelectTab={(p) => setActiveTabPath(p)}
              onCloseTab={handleCloseTab}
              repoKey={currentRepoKey}
            />

            <VSCodeCodeViewer tab={activeTab} />
          </div>

          <VSCodeChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            isStreaming={isStreaming}
            repoKey={currentRepoKey}
            onJumpToCitation={handleJumpToCitation}
          />
        </div>

        <VSCodeStatusBar
          metadata={metadata}
          hasApiKey={Boolean(apiKey)}
          isStreaming={isStreaming}
        />
      </div>

      <ApiKeyModal
        isOpen={isApiKeyOpen}
        onClose={() => setIsApiKeyOpen(false)}
        onSave={handleSaveCredentials}
        currentApiKey={apiKey}
        currentGithubToken={githubToken}
      />

      <ArchitectureModal
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportGithub={handleIndexRepo}
        onImportLocalFiles={handleImportLocalFiles}
        isIndexing={isIndexing}
      />
    </div>
  );
}
