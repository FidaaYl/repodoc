import React, { useState } from "react";
import { X, Key, ExternalLink, ShieldCheck, Check } from "lucide-react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apiKey: string, githubToken: string) => void;
  currentApiKey: string;
  currentGithubToken: string;
}

export function ApiKeyModal({
  isOpen,
  onClose,
  onSave,
  currentApiKey,
  currentGithubToken
}: ApiKeyModalProps) {
  const [key, setKey] = useState(currentApiKey);
  const [token, setToken] = useState(currentGithubToken);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(key.trim(), token.trim());
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#27272a] flex items-center justify-between bg-[#121214]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-zinc-200">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">API Credentials</h2>
              <p className="text-[11px] text-zinc-400">Stored locally in your browser</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#27272a] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Google Gemini API Key</label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-cyan-400 hover:underline flex items-center gap-0.5"
              >
                Get free key <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full h-8 px-3 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-xs text-zinc-100 placeholder:text-zinc-600 font-mono outline-none transition-colors"
            />
            <p className="text-[10px] text-zinc-500 mt-1">
              Powers real-time RAG embeddings (text-embedding-004) and Gemini 2.0 Flash.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-medium text-zinc-200">GitHub Personal Token (Optional)</label>
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-zinc-400 hover:underline flex items-center gap-0.5"
              >
                Create token <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_..."
              className="w-full h-8 px-3 rounded-md bg-[#09090b] border border-[#27272a] focus:border-cyan-500 text-xs text-zinc-100 placeholder:text-zinc-600 font-mono outline-none transition-colors"
            />
            <p className="text-[10px] text-zinc-500 mt-1">
              Increases GitHub REST API rate limits from 60 req/hr to 5,000 req/hr.
            </p>
          </div>

          {/* Privacy Callout */}
          <div className="p-2.5 rounded-lg bg-[#121214] border border-[#27272a] flex items-center gap-2 text-[11px] text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Keys are stored in browser localStorage and never sent to any server.</span>
          </div>

          {/* Actions */}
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
              className="h-7 px-3.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              {saved ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Credentials</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default ApiKeyModal;
