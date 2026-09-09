import { RepoChunk, SearchResult, RepoMetadata } from "@/types";

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function generateDeterministicVector(text: string, dimensions = 768): number[] {
  const vec = new Array(dimensions).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9_]/g, " ").split(/\s+/).filter(Boolean);

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let hash = 0;
    for (let j = 0; j < word.length; j++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(j);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dimensions;
    const weight = 1 + Math.log(1 + (i + 1));
    vec[idx] += weight;

    if (word.length >= 3) {
      for (let k = 0; k < word.length - 2; k++) {
        const sub = word.slice(k, k + 3);
        let subHash = 0;
        for (let l = 0; l < sub.length; l++) {
          subHash = ((subHash << 5) - subHash) + sub.charCodeAt(l);
          subHash |= 0;
        }
        const subIdx = Math.abs(subHash) % dimensions;
        vec[subIdx] += 0.5;
      }
    }
  }

  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < vec.length; i++) vec[i] /= norm;
  }
  return vec;
}

interface RepoStore {
  metadata: RepoMetadata;
  chunks: RepoChunk[];
}

const memoryIndex = new Map<string, RepoStore>();

const DEMO_REPO_KEY = "pmndrs/zustand";
const DEMO_METADATA: RepoMetadata = {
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
};

const chunkIndexContent = `// [File: src/index.ts | Lines 1-10]
export * from './vanilla';
export * from './react';
export { create } from './react';
export default { create: (fn: any) => fn };`;

const chunkVanillaContent = `// [File: src/vanilla.ts | Lines 1-45]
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
    const nextState = typeof partial === 'function' ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace ?? (typeof nextState !== 'object' || nextState === null))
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
};`;

const chunkReactContent = `// [File: src/react.ts | Lines 1-35]
import ReactExports from 'react';
import useSyncExternalStoreExports from 'use-sync-external-store/shim/with-selector.js';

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
}`;

const DEMO_CHUNKS: RepoChunk[] = [
  {
    id: "pmndrs/zustand:src/index.ts:1-10",
    repoKey: DEMO_REPO_KEY,
    filePath: "src/index.ts",
    startLine: 1,
    endLine: 10,
    language: "typescript",
    content: chunkIndexContent,
    embedding: generateDeterministicVector(chunkIndexContent + " index.ts entrypoint exports public api root barrel create")
  },
  {
    id: "pmndrs/zustand:src/vanilla.ts:1-45",
    repoKey: DEMO_REPO_KEY,
    filePath: "src/vanilla.ts",
    startLine: 1,
    endLine: 45,
    language: "typescript",
    content: chunkVanillaContent,
    embedding: generateDeterministicVector(chunkVanillaContent + " vanilla storeApi setState getState subscribe listener createStore")
  },
  {
    id: "pmndrs/zustand:src/react.ts:1-35",
    repoKey: DEMO_REPO_KEY,
    filePath: "src/react.ts",
    startLine: 1,
    endLine: 35,
    language: "typescript",
    content: chunkReactContent,
    embedding: generateDeterministicVector(chunkReactContent + " react useStore hook useSyncExternalStore selector state")
  }
];

memoryIndex.set(DEMO_REPO_KEY.toLowerCase(), {
  metadata: DEMO_METADATA,
  chunks: DEMO_CHUNKS
});

export function saveRepoIndex(repoKey: string, metadata: RepoMetadata, chunks: RepoChunk[]): void {
  // Ensure every chunk has an embedding vector
  const processedChunks = chunks.map(chunk => ({
    ...chunk,
    embedding: chunk.embedding || generateDeterministicVector(chunk.content + " " + chunk.filePath)
  }));
  memoryIndex.set(repoKey.toLowerCase(), { metadata, chunks: processedChunks });
}

export function getRepoIndex(repoKey: string) {
  return memoryIndex.get(repoKey.toLowerCase()) || null;
}

export function searchChunks(repoKey: string, queryVector: number[], topK = 5): SearchResult[] {
  const store = getRepoIndex(repoKey);
  if (!store || store.chunks.length === 0) return [];

  const scored: SearchResult[] = store.chunks.map((chunk) => {
    const chunkVec = chunk.embedding || generateDeterministicVector(chunk.content + " " + chunk.filePath);
    const similarity = cosineSimilarity(queryVector, chunkVec);
    return { chunk, similarity };
  });

  scored.sort((a, b) => b.similarity - a.similarity);
  return scored.slice(0, topK);
}

export function getAllIndexedRepos(): RepoMetadata[] {
  return Array.from(memoryIndex.values()).map(v => v.metadata);
}
