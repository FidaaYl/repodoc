import { GoogleGenerativeAI } from "@google/generative-ai";

function generateDeterministicVector(text: string, dimensions = 768): number[] {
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

export async function generateEmbedding(text: string, apiKey?: string): Promise<number[]> {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    return generateDeterministicVector(text);
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
    const result = await model.embedContent(text.slice(0, 2048));
    return result.embedding.values;
  } catch (err) {
    console.warn("Gemini embedding API fallback to local vectorizer:", err);
    return generateDeterministicVector(text);
  }
}

export async function generateBatchEmbeddings(texts: string[], apiKey?: string): Promise<number[][]> {
  const results: number[][] = [];
  for (const text of texts) {
    const emb = await generateEmbedding(text, apiKey);
    results.push(emb);
  }
  return results;
}
