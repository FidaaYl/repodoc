import { NextRequest, NextResponse } from "next/server";
import { parseGitHubUrl, fetchRepoMetadata, fetchRepoFiles } from "@/lib/github";
import { chunkRepository } from "@/lib/chunker";
import { generateEmbedding } from "@/lib/embeddings";
import { saveRepoIndex } from "@/lib/vectorStore";
import { RepoChunk, RepoFile, RepoMetadata } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { repoUrl, customFiles, projectName, apiKey, githubToken } = body;

    let files: RepoFile[] = [];
    let repoKey = "";
    let metadata: RepoMetadata;

    // Case A: Custom Local Files Upload
    if (customFiles && Array.isArray(customFiles) && customFiles.length > 0) {
      const name = projectName ? projectName.trim().replace(/[^a-zA-Z0-9_-]/g, "-") : "local-project";
      repoKey = "local/" + name.toLowerCase();

      files = customFiles.map((f: any) => ({
        path: f.path || f.name || "file.ts",
        size: f.size || (f.content ? f.content.length : 100),
        content: f.content || "",
        language: f.language || f.path?.split(".").pop() || "typescript"
      }));

      metadata = {
        owner: "local",
        name: name,
        fullName: repoKey,
        description: "📁 Local workspace uploaded directly from machine",
        stars: 0,
        forks: 0,
        language: files[0]?.language || "TypeScript",
        defaultBranch: "main",
        totalFiles: files.length,
        totalChunks: 0,
        indexedAt: new Date().toISOString()
      };
    }
    // Case B: GitHub Repository URL
    else if (repoUrl) {
      const parsed = parseGitHubUrl(repoUrl);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid GitHub URL. Use owner/repo or https://github.com/owner/repo" }, { status: 400 });
      }

      const { owner, repo } = parsed;
      repoKey = (owner + "/" + repo).toLowerCase();

      metadata = await fetchRepoMetadata(owner, repo, githubToken);
      files = await fetchRepoFiles(owner, repo, metadata.defaultBranch, githubToken);

      if (files.length === 0) {
        return NextResponse.json({ error: "No code files found in repository" }, { status: 404 });
      }
    } else {
      return NextResponse.json({ error: "Either repoUrl or customFiles is required" }, { status: 400 });
    }

    const rawChunks = chunkRepository(files, repoKey);
    const embeddedChunks: RepoChunk[] = [];

    for (let i = 0; i < rawChunks.length; i += 8) {
      const batch = rawChunks.slice(i, i + 8);
      const batchPromises = batch.map(async (c) => {
        const emb = await generateEmbedding(c.content, apiKey);
        return { ...c, embedding: emb };
      });
      const batchResults = await Promise.all(batchPromises);
      embeddedChunks.push(...batchResults);
    }

    metadata.totalFiles = files.length;
    metadata.totalChunks = embeddedChunks.length;
    metadata.indexedAt = new Date().toISOString();

    saveRepoIndex(repoKey, metadata, embeddedChunks);

    return NextResponse.json({
      success: true,
      metadata,
      filesCount: files.length,
      chunksCount: embeddedChunks.length,
      files: files,
      sampleFiles: files.slice(0, 30).map(f => ({ path: f.path, size: f.size, language: f.language, content: f.content }))
    });
  } catch (err: unknown) {
    console.error("Ingest error:", err);
    return NextResponse.json({ error: (err as Error).message || "Ingestion failed" }, { status: 500 });
  }
}
