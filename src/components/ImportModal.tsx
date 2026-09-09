import React, { useState, useRef } from "react";
import { X, Upload, FolderUp, FileCode, Github, Sparkles, Loader2, Check, ArrowRight } from "lucide-react";
import { RepoFile } from "@/types";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportGithub: (url: string) => Promise<void>;
  onImportLocalFiles: (projectName: string, files: RepoFile[]) => Promise<void>;
  isIndexing: boolean;
}

const SAMPLE_REPOS = [
  { name: "pmndrs/zustand", label: "Zustand (React State)" },
  { name: "colinhacks/zod", label: "Zod (TypeScript Validation)" },
  { name: "expressjs/express", label: "Express (Node.js API)" },
  { name: "facebook/react", label: "React (Core UI)" },
];

export function ImportModal({
  isOpen,
  onClose,
  onImportGithub,
  onImportLocalFiles,
  isIndexing
}: ImportModalProps) {
  const [activeTab, setActiveTab] = useState<"github" | "local" | "snippet">("github");
  const [githubUrl, setGithubUrl] = useState("");
  const [projectName, setProjectName] = useState("my-custom-project");
  const [snippetName, setSnippetName] = useState("app.ts");
  const [snippetCode, setSnippetCode] = useState("");
  const [selectedLocalFiles, setSelectedLocalFiles] = useState<RepoFile[]>([]);
  const [isReadingFiles, setIsReadingFiles] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleGithubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl.trim() || isIndexing) return;
    await onImportGithub(githubUrl.trim());
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setIsReadingFiles(true);
    const parsedFiles: RepoFile[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      // Skip node_modules, .git, images/binaries
      const relativePath = file.webkitRelativePath || file.name;
      if (
        relativePath.includes("node_modules/") ||
        relativePath.includes(".git/") ||
        relativePath.includes(".next/") ||
        relativePath.includes("dist/") ||
        relativePath.match(/\.(png|jpg|jpeg|gif|webp|svg|ico|pdf|zip|exe|dll)$/i)
      ) {
        continue;
      }

      try {
        const text = await file.text();
        parsedFiles.push({
          path: relativePath,
          size: file.size,
          content: text,
          language: relativePath.split(".").pop() || "typescript"
        });
      } catch (err) {
        console.warn("Error reading file:", relativePath, err);
      }
    }

    setSelectedLocalFiles(parsedFiles);
    setIsReadingFiles(false);
  };

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLocalFiles.length === 0 || isIndexing) return;
    await onImportLocalFiles(projectName, selectedLocalFiles);
    onClose();
  };

  const handleSnippetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snippetCode.trim() || isIndexing) return;
    const file: RepoFile = {
      path: snippetName.trim() || "snippet.ts",
      size: snippetCode.length,
      content: snippetCode,
      language: snippetName.split(".").pop() || "typescript"
    };
    await onImportLocalFiles("code-snippet", [file]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#27272a] flex items-center justify-between bg-[#121214]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-zinc-200">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">Import Codebase or Files</h2>
              <p className="text-[11px] text-zinc-400">Load GitHub repos, local files, or code snippets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#27272a] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="px-5 py-3 border-b border-[#27272a] bg-[#141416]">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#09090b] rounded-lg border border-[#27272a]">
            <button
              onClick={() => setActiveTab("github")}
              className={
                activeTab === "github"
                  ? "py-1.5 px-2 rounded-md bg-[#27272a] text-zinc-100 font-medium text-[11px] flex items-center justify-center gap-1.5 shadow-sm border border-[#3f3f46] transition-all"
                  : "py-1.5 px-2 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-[#18181b] text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              }
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub Repo</span>
            </button>

            <button
              onClick={() => setActiveTab("local")}
              className={
                activeTab === "local"
                  ? "py-1.5 px-2 rounded-md bg-[#27272a] text-zinc-100 font-medium text-[11px] flex items-center justify-center gap-1.5 shadow-sm border border-[#3f3f46] transition-all"
                  : "py-1.5 px-2 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-[#18181b] text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              }
            >
              <FolderUp className="h-3.5 w-3.5 text-cyan-400" />
              <span>Local Files</span>
            </button>

            <button
              onClick={() => setActiveTab("snippet")}
              className={
                activeTab === "snippet"
                  ? "py-1.5 px-2 rounded-md bg-[#27272a] text-zinc-100 font-medium text-[11px] flex items-center justify-center gap-1.5 shadow-sm border border-[#3f3f46] transition-all"
                  : "py-1.5 px-2 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-[#18181b] text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              }
            >
              <FileCode className="h-3.5 w-3.5 text-amber-400" />
              <span>Paste Code</span>
            </button>
          </div>
        </div>

        {/* Tab 1: GitHub URL */}
        {activeTab === "github" && (
          <form onSubmit={handleGithubSubmit} className="p-5 space-y-4 text-xs">
            <div>
              <label className="text-[11px] font-medium text-zinc-200 block mb-1.5">
                GitHub Repository URL or <span className="font-mono text-cyan-400">owner/repo</span>
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="e.g. facebook/react or https://github.com/expressjs/express"
                disabled={isIndexing}
                className="w-full h-8.5 px-3 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-xs text-zinc-100 placeholder:text-zinc-600 font-mono outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Or Pick a Featured Codebase:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {SAMPLE_REPOS.map((r) => (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() => {
                      setGithubUrl(r.name);
                      onImportGithub(r.name).then(() => onClose());
                    }}
                    className="p-2 rounded bg-[#09090b] hover:bg-[#202023] border border-[#27272a] hover:border-cyan-500/30 text-left transition-colors"
                  >
                    <div className="font-mono text-[11px] text-zinc-200">{r.name}</div>
                    <div className="text-[9px] text-zinc-500 truncate">{r.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-7 px-3 rounded-md bg-[#27272a] hover:bg-[#3f3f46] text-zinc-300 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isIndexing || !githubUrl.trim()}
                className="h-7 px-4 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                {isIndexing ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Index Repository</span>}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Local Files Upload */}
        {activeTab === "local" && (
          <form onSubmit={handleLocalSubmit} className="p-5 space-y-4 text-xs">
            <div>
              <label className="text-[11px] font-medium text-zinc-200 block mb-1.5">Workspace / Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="my-project"
                className="w-full h-8 px-3 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-xs text-zinc-100 placeholder:text-zinc-600 font-mono outline-none transition-colors"
              />
            </div>

            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              type="file"
              // @ts-ignore
              webkitdirectory=""
              directory=""
              ref={folderInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-4 rounded-lg bg-[#09090b] hover:bg-[#202023] border border-dashed border-[#3f3f46] hover:border-cyan-500/50 flex flex-col items-center justify-center gap-2 text-center transition-all group cursor-pointer"
              >
                <FileCode className="h-5 w-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium text-zinc-200">Select Files</span>
                <span className="text-[9px] text-zinc-500">Pick individual code files</span>
              </button>

              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="p-4 rounded-lg bg-[#09090b] hover:bg-[#202023] border border-dashed border-[#3f3f46] hover:border-cyan-500/50 flex flex-col items-center justify-center gap-2 text-center transition-all group cursor-pointer"
              >
                <FolderUp className="h-5 w-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium text-zinc-200">Select Folder</span>
                <span className="text-[9px] text-zinc-500">Upload entire project folder</span>
              </button>
            </div>

            {selectedLocalFiles.length > 0 && (
              <div className="p-2.5 rounded-lg bg-[#121214] border border-[#27272a] text-[11px] space-y-1">
                <div className="flex items-center justify-between text-zinc-200 font-semibold">
                  <span>Selected {selectedLocalFiles.length} files</span>
                  <span className="text-cyan-400 font-mono text-[10px]">Ready to index</span>
                </div>
                <div className="max-h-20 overflow-y-auto font-mono text-[10px] text-zinc-400 space-y-0.5">
                  {selectedLocalFiles.slice(0, 5).map((f, idx) => (
                    <div key={idx} className="truncate">• {f.path} ({Math.round(f.size / 1024)}k)</div>
                  ))}
                  {selectedLocalFiles.length > 5 && (
                    <div className="text-zinc-500 italic">+ {selectedLocalFiles.length - 5} more files</div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-7 px-3 rounded-md bg-[#27272a] hover:bg-[#3f3f46] text-zinc-300 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isIndexing || selectedLocalFiles.length === 0}
                className="h-7 px-4 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                {isIndexing ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Index Local Files</span>}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Paste Code Snippet */}
        {activeTab === "snippet" && (
          <form onSubmit={handleSnippetSubmit} className="p-5 space-y-3 text-xs">
            <div>
              <label className="text-[11px] font-medium text-zinc-200 block mb-1">File Name</label>
              <input
                type="text"
                value={snippetName}
                onChange={(e) => setSnippetName(e.target.value)}
                placeholder="e.g. authService.ts or model.py"
                className="w-full h-7 px-3 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-xs text-zinc-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-200 block mb-1">Paste Code</label>
              <textarea
                value={snippetCode}
                onChange={(e) => setSnippetCode(e.target.value)}
                rows={6}
                placeholder="// Paste any code snippet here to test..."
                className="w-full p-2.5 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-[11px] text-zinc-100 font-mono outline-none leading-relaxed"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-7 px-3 rounded-md bg-[#27272a] hover:bg-[#3f3f46] text-zinc-300 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isIndexing || !snippetCode.trim()}
                className="h-7 px-4 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                {isIndexing ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>Index Snippet</span>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
export default ImportModal;
