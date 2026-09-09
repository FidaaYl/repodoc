import { NextRequest, NextResponse } from "next/server";
import { generateEmbedding } from "@/lib/embeddings";
import { searchChunks, getRepoIndex } from "@/lib/vectorStore";
import { buildAugmentedPrompt, streamGeminiResponse } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { question, repoKey, apiKey } = await req.json();
    if (!question || !repoKey) {
      return NextResponse.json({ error: "Question and repoKey are required" }, { status: 400 });
    }

    const store = getRepoIndex(repoKey);
    if (!store) {
      return NextResponse.json({ error: "Repository is not indexed. Please index it first." }, { status: 404 });
    }

    const queryVector = await generateEmbedding(question, apiKey);
    const citations = searchChunks(repoKey, queryVector, 4);
    const augmentedPrompt = buildAugmentedPrompt(question, store.metadata, citations);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const metaPayload = JSON.stringify({ type: "citations", citations }) + "\n---CITATION_META_END---\n";
        controller.enqueue(encoder.encode(metaPayload));

        for await (const token of streamGeminiResponse(augmentedPrompt, apiKey, question, citations, store.metadata)) {
          controller.enqueue(encoder.encode(token));
        }
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      }
    });
  } catch (err: unknown) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: (err as Error).message || "Internal error" }, { status: 500 });
  }
}
