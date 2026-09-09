import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RepoDoc — Interactive GitHub Repository Q&A with RAG',
  description: 'Turn any public GitHub repository into an interactive searchable knowledge base powered by Vector Embeddings and Gemini 2.0 Flash.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en' className='dark'>
      <body className='min-h-screen bg-[#070a13] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200'>
        {children}
      </body>
    </html>
  );
}
