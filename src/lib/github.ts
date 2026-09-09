import { RepoFile, RepoMetadata } from '@/types';

const IGNORED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp',
  '.mp4', '.mp3', '.pdf', '.zip', '.tar', '.gz', '.woff', '.woff2', '.ttf', '.eot',
  '.lock', '.map', '.min.js', '.min.css', '.wasm', '.bin', '.exe', '.dll', '.so', '.dylib',
  '.pyc', '.pyo', '.pyd', '.DS_Store'
]);

const IGNORED_DIRECTORIES = new Set([
  '.git', '.github', 'node_modules', 'dist', 'build', 'out', '.next', 'coverage',
  '.vscode', '.idea', '__pycache__', 'vendor', 'target', 'bin', 'obj'
]);

export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const cleaned = url.trim().replace(/\/+$/, '');
  const match = cleaned.match(/(?:github\.com\/|^)([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+)/);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
}

export function detectLanguage(filePath: string): string {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  const langMap: Record<string, string> = {
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.py': 'python',
    '.go': 'go',
    '.rs': 'rust',
    '.java': 'java',
    '.cpp': 'cpp',
    '.c': 'c',
    '.h': 'c',
    '.hpp': 'cpp',
    '.cs': 'csharp',
    '.php': 'php',
    '.rb': 'ruby',
    '.swift': 'swift',
    '.kt': 'kotlin',
    '.sql': 'sql',
    '.json': 'json',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.md': 'markdown',
    '.html': 'html',
    '.css': 'css'
  };
  return langMap[ext] || 'text';
}

export async function fetchRepoMetadata(owner: string, repo: string, token?: string): Promise<RepoMetadata> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'RepoDoc-RAG-App'
  };
  if (token) headers['Authorization'] = 'token ' + token;

  const res = await fetch('https://api.github.com/repos/' + owner + '/' + repo, { headers });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Repository not found or is private');
    if (res.status === 403) throw new Error('GitHub API rate limit exceeded. Please add a GitHub token.');
    throw new Error('GitHub API error: ' + res.statusText);
  }

  const data = await res.json();
  return {
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description || 'No description provided.',
    stars: data.stargazers_count || 0,
    forks: data.forks_count || 0,
    language: data.language || 'Codebase',
    defaultBranch: data.default_branch || 'main',
    totalFiles: 0,
    totalChunks: 0,
    indexedAt: new Date().toISOString()
  };
}

export async function fetchRepoFiles(owner: string, repo: string, branch: string, token?: string): Promise<RepoFile[]> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'RepoDoc-RAG-App'
  };
  if (token) headers['Authorization'] = 'token ' + token;

  const treeRes = await fetch('https://api.github.com/repos/' + owner + '/' + repo + '/git/trees/' + branch + '?recursive=1', { headers });
  if (!treeRes.ok) {
    throw new Error('Failed to fetch file tree for repository');
  }

  const treeData = await treeRes.json();
  if (!treeData.tree || !Array.isArray(treeData.tree)) {
    throw new Error('Invalid repository tree structure received from GitHub.');
  }

  const filesToFetch = treeData.tree.filter((item: { path: string; type: string; size?: number }) => {
    if (item.type !== 'blob') return false;
    const parts = item.path.split('/');
    if (parts.some((p: string) => IGNORED_DIRECTORIES.has(p))) return false;
    const ext = item.path.slice(item.path.lastIndexOf('.')).toLowerCase();
    if (IGNORED_EXTENSIONS.has(ext)) return false;
    if (item.size && item.size > 80 * 1024) return false;
    return true;
  }).slice(0, 45);

  const results: RepoFile[] = [];
  const BATCH_SIZE = 8;
  for (let i = 0; i < filesToFetch.length; i += BATCH_SIZE) {
    const batch = filesToFetch.slice(i, i + BATCH_SIZE);
    const batchPromises = batch.map(async (file: { path: string; size?: number }) => {
      try {
        const rawUrl = 'https://raw.githubusercontent.com/' + owner + '/' + repo + '/' + branch + '/' + file.path;
        const rawRes = await fetch(rawUrl, { headers: token ? { Authorization: 'token ' + token } : {} });
        if (!rawRes.ok) return null;
        const text = await rawRes.text();
        return {
          path: file.path,
          size: file.size || text.length,
          content: text,
          language: detectLanguage(file.path)
        };
      } catch {
        return null;
      }
    });

    const batchResults = await Promise.all(batchPromises);
    for (const r of batchResults) {
      if (r && r.content && r.content.trim().length > 0) {
        results.push(r);
      }
    }
  }

  return results;
}
