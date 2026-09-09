import React, { useState } from "react";
import { X, Cpu, GitBranch, Binary, Sparkles, Database, Check, ArrowRight, ShieldCheck } from "lucide-react";

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    num: "01",
    title: "AST-Aware Code Chunking",
    tag: "GitHub API + AST Parser",
    summary: "Recursively crawls repo trees and slices code into 45-line sliding windows with 10-line overlap.",
    detail: "Maintains function context, scope headers, and exact file-path metadata (startLine to endLine) to eliminate broken code boundaries.",
    badge: "Sliding Window 45L / 10L",
  },
  {
    num: "02",
    title: "High-Dimensional Vector Embeddings",
    tag: "text-embedding-004",
    summary: "Converts raw code chunks into 768-dimensional mathematical vector spaces.",
    detail: "Captures semantic relationships, variable naming conventions, and algorithmic patterns rather than simple keyword matches.",
    badge: "768-Dim Dense Vectors",
  },
  {
    num: "03",
    title: "Cosine Similarity Vector Ranking",
    tag: "In-Memory Euclidean Vector Math",
    summary: "Calculates angular distance between the user query vector and all chunk vectors.",
    detail: "Formula: cos(θ) = (A · B) / (||A|| ||B||). Top-K closest chunks are extracted with zero database overhead in <5ms.",
    badge: "cos(θ) = A · B / (||A|| ||B||)",
  },
  {
    num: "04",
    title: "Augmented Generation & Line Citations",
    tag: "Gemini 2.0 Flash Streaming",
    summary: "Injects retrieved snippets into a strictly-grounded system prompt.",
    detail: "Streams technical responses with exact source references. Clicking a citation opens the file and highlights the line range.",
    badge: "100% Grounded Line Citations",
  },
];

export function ArchitectureModal({ isOpen, onClose }: ArchitectureModalProps) {
  const [activeStep, setActiveStep] = useState(0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#27272a] flex items-center justify-between bg-[#121214]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-zinc-200">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">RAG Architecture & Pipeline</h2>
              <p className="text-[11px] text-zinc-400">How RepoDoc indexes, retrieves, and explains codebases</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#27272a] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pipeline Step Selector */}
        <div className="px-5 py-3 border-b border-[#27272a] bg-[#141416]">
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#09090b] rounded-lg border border-[#27272a]">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  onClick={() => setActiveStep(idx)}
                  className={
                    isActive
                      ? "py-1.5 px-2 rounded-md bg-[#27272a] text-zinc-100 font-medium text-[11px] font-mono flex items-center justify-center gap-1.5 shadow-sm border border-[#3f3f46] transition-all"
                      : "py-1.5 px-2 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-[#18181b] text-[11px] font-mono flex items-center justify-center gap-1.5 transition-colors"
                  }
                >
                  <span className={isActive ? "text-cyan-400 font-bold" : "text-zinc-500"}>{step.num}</span>
                  <span className="hidden sm:inline truncate">{step.title.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Content */}
        <div className="p-5 space-y-4 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                  Step {STEPS[activeStep].num}
                </span>
                <span className="text-[11px] font-mono text-zinc-400">{STEPS[activeStep].tag}</span>
              </div>
              <h3 className="text-sm font-semibold text-zinc-100">{STEPS[activeStep].title}</h3>
            </div>
            <div className="px-2 py-1 rounded bg-[#09090b] border border-[#27272a] text-[10px] font-mono text-zinc-400 shrink-0">
              {STEPS[activeStep].badge}
            </div>
          </div>

          <p className="text-zinc-300 leading-relaxed bg-[#09090b] p-3 rounded-lg border border-[#27272a]">
            {STEPS[activeStep].summary}
          </p>

          <p className="text-[11px] text-zinc-400 leading-relaxed pl-1">
            {STEPS[activeStep].detail}
          </p>

          {/* RAG vs Brute-force Box */}
          <div className="pt-2 border-t border-[#27272a]">
            <div className="p-3 rounded-lg bg-[#121214] border border-[#27272a] space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Why RAG out-performs naive ChatGPT copy-paste:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-zinc-400">
                <div className="p-2 rounded bg-[#18181b] border border-[#27272a]">
                  <div className="font-semibold text-zinc-200 mb-0.5">95%+ Token Savings</div>
                  <span>Retrieves only top 3-5 relevant slices instead of entire codebases.</span>
                </div>
                <div className="p-2 rounded bg-[#18181b] border border-[#27272a]">
                  <div className="font-semibold text-zinc-200 mb-0.5">Zero Hallucinations</div>
                  <span>Every claim is backed by exact file line numbers (L46-90).</span>
                </div>
                <div className="p-2 rounded bg-[#18181b] border border-[#27272a]">
                  <div className="font-semibold text-zinc-200 mb-0.5">$0 Zero Cost</div>
                  <span>Runs entirely on Gemini 2.0 free tier & in-memory vector math.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#27272a] bg-[#121214] flex items-center justify-between">
          <div className="text-[11px] text-zinc-500 font-mono">
            Step {activeStep + 1} of {STEPS.length}
          </div>
          <div className="flex items-center gap-2">
            {activeStep < STEPS.length - 1 ? (
              <button
                onClick={() => setActiveStep(prev => prev + 1)}
                className="h-7 px-3 rounded-md bg-[#27272a] hover:bg-[#3f3f46] text-zinc-200 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <span>Next Step</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="h-7 px-3.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold transition-colors"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default ArchitectureModal;
