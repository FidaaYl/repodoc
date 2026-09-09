import { RepoChunk, RepoFile } from '@/types';

const CHUNK_LINE_SIZE = 45;
const OVERLAP_LINES = 10;

export function chunkFile(file: RepoFile, repoKey: string): RepoChunk[] {
  if (!file.content) return [];

  const lines = file.content.split('\n');
  const chunks: RepoChunk[] = [];

  if (lines.length <= CHUNK_LINE_SIZE) {
    chunks.push({
      id: repoKey + ':' + file.path + ':1-' + lines.length,
      repoKey,
      filePath: file.path,
      startLine: 1,
      endLine: lines.length,
      content: '// [File: ' + file.path + ' | Lines 1-' + lines.length + ']\n' + file.content,
      language: file.language
    });
    return chunks;
  }

  let start = 0;
  while (start < lines.length) {
    const end = Math.min(start + CHUNK_LINE_SIZE, lines.length);
    const chunkLines = lines.slice(start, end);
    const startLineNum = start + 1;
    const endLineNum = end;

    const formattedContent = '// [File: ' + file.path + ' | Lines ' + startLineNum + '-' + endLineNum + ']\n' + chunkLines.join('\n');

    chunks.push({
      id: repoKey + ':' + file.path + ':' + startLineNum + '-' + endLineNum,
      repoKey,
      filePath: file.path,
      startLine: startLineNum,
      endLine: endLineNum,
      content: formattedContent,
      language: file.language
    });

    if (end >= lines.length) break;
    start += (CHUNK_LINE_SIZE - OVERLAP_LINES);
  }

  return chunks;
}

export function chunkRepository(files: RepoFile[], repoKey: string): RepoChunk[] {
  const allChunks: RepoChunk[] = [];
  for (const file of files) {
    const chunks = chunkFile(file, repoKey);
    allChunks.push(...chunks);
  }
  return allChunks;
}
