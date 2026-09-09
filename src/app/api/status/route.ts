import { NextResponse } from 'next/server';
import { getAllIndexedRepos } from '@/lib/vectorStore';

export async function GET() {
  const repos = getAllIndexedRepos();
  return NextResponse.json({
    status: 'healthy',
    indexedRepos: repos,
    hasServerApiKey: Boolean(process.env.GEMINI_API_KEY)
  });
}