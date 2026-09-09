import { GoogleGenerativeAI } from "@google/generative-ai";
import { SearchResult, RepoMetadata } from "@/types";

export function buildAugmentedPrompt(
  question: string,
  metadata: RepoMetadata,
  searchResults: SearchResult[]
): string {
  const contextBlocks = searchResults.map((res, i) => {
    return `### Source Snippet #${i + 1} (Relevance: ${(res.similarity * 100).toFixed(1)}%)
File: ${res.chunk.filePath} (Lines ${res.chunk.startLine}-${res.chunk.endLine})
\`\`\`${res.chunk.language}
${res.chunk.content}
\`\`\``;
  }).join("\n\n");

  return `You are RepoDoc, an expert senior software architect, code navigator, and conversational AI assistant.
You are helping a developer explore and understand the GitHub repository: **${metadata.fullName}** (${metadata.language}).

Repository Description: ${metadata.description}

Here is the retrieved codebase context:
=========================================
${contextBlocks}
=========================================

USER QUESTION:
${question}

INSTRUCTIONS:
1. Provide a comprehensive, direct, and conversational explanation answering the user's question clearly.
2. Ground your explanation in the retrieved code snippets above.
3. Whenever referencing specific functions, classes, interfaces, or logic, cite the exact file and line range using Markdown tags like [src/index.ts:L1-L10].
4. Include clean, syntax-highlighted code snippets where helpful.
5. If the user asks general or conceptual questions, feel free to give helpful context while relating it back to this repository.`;
}

export async function* streamGeminiResponse(
  prompt: string,
  apiKey?: string,
  question?: string,
  searchResults?: SearchResult[],
  metadata?: RepoMetadata
): AsyncGenerator<string, void, unknown> {
  const key = apiKey || process.env.GEMINI_API_KEY;

  if (!key) {
    yield "⚠️ No API key found. Please add your Gemini key in the settings or .env.local.";
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    // Use gemini-3.6-flash for latest free generation
    const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
    const result = await model.generateContentStream(prompt);
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) yield text;
    }
  } catch (err: unknown) {
    console.error("Gemini generation error:", err);
    yield `\n\n**Error communicating with Gemini API:** ${(err as Error).message}\nPlease check your API key in settings.`;
  }
}
