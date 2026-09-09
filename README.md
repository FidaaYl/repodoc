# RepoDoc - Interactive GitHub Repository Q&A with RAG & Vector Search

RepoDoc is an open-source, zero-cost AI tool that turns any public GitHub repository into an interactive, queryable knowledge base using **Retrieval-Augmented Generation (RAG)**, **Vector Embeddings**, and **Gemini 2.0 Flash**.

---

## Quickstart

### 1. Install Dependencies
`ash
npm install
`

### 2. Configure Environment
Create a .env.local file:
`env
GEMINI_API_KEY=your_free_gemini_api_key
GITHUB_TOKEN=optional_github_token
`
*(Or enter your free key directly in the browser UI!)*

### 3. Run Development Server
`ash
npm run dev
`
Open [http://localhost:3000](http://localhost:3000) to start exploring codebases.

---

## Tech Stack
- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Modern Dark Developer UI
- **AI/LLM**: Google Gemini 2.0 Flash (Streaming)
- **Embeddings**: Google Gemini text-embedding-004 + Deterministic Local Vectorizer
- **Vector Search**: In-Memory Cosine Similarity Engine
- **Icons**: Lucide React

---

## Interview Q&A Guide
- **What is RAG?** Retrieval-Augmented Generation bridges static LLM knowledge with real-time codebase documents by fetching only the top-K relevant chunks before generation.
- **How is chunking handled?** Sliding window with 45 lines and 10 line overlap preserving exact line metadata.
- **How does Cosine Similarity work?** Computes the cosine of the angle between query and document vectors: dot product divided by magnitude product.
