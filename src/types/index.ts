export interface RepoFile {
  path: string;
  size: number;
  content: string;
  language: string;
}

export interface RepoChunk {
  id: string;
  repoKey: string;
  filePath: string;
  startLine: number;
  endLine: number;
  content: string;
  language: string;
  embedding?: number[];
}

export interface SearchResult {
  chunk: RepoChunk;
  similarity: number;
}

export interface RepoMetadata {
  owner: string;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
  defaultBranch: string;
  totalFiles: number;
  totalChunks: number;
  indexedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number | string;
  citations?: SearchResult[];
}

export interface OpenTab {
  path: string;
  title: string;
  language: string;
  content: string;
  highlightRange?: { startLine: number; endLine: number };
}
