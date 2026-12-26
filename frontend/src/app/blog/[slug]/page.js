import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { getBlogBySlug } from '@/lib/api';
import { formatDate, renderMarkdownBlocks } from '@/utils/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: 'Post Not Found' };
  return { title: blog.title, description: blog.excerpt };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) notFound();

  const blocks = renderMarkdownBlocks(blog.content);

  return (
    <article className="section-container py-16 max-w-3xl space-y-8">
      <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-[#F4F1EA] transition">
        <ArrowLeft className="w-4 h-4" /> Back to blog
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
          <span className="badge-pill text-[#5CC4B8]">{blog.category}</span>
          <span>{formatDate(blog.published_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {blog.reading_time} min read
          </span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA] leading-tight">
          {blog.title}
        </h1>
        <p className="text-lg text-stone-300 leading-relaxed">{blog.excerpt}</p>
      </header>

      {blog.cover_image && (
        <div className="rounded-2xl overflow-hidden border border-white/10">
          <img src={blog.cover_image} alt={blog.title} className="w-full max-h-[420px] object-cover" />
        </div>
      )}

      <div className="glass-panel p-8 space-y-5">
        {blocks.map((block, idx) => {
          if (block.type === 'h2') return <h2 key={idx} className="text-2xl font-bold text-[#F4F1EA] pt-2">{block.text}</h2>;
          if (block.type === 'h3') return <h3 key={idx} className="text-xl font-semibold text-[#F4F1EA] pt-1">{block.text}</h3>;
          if (block.type === 'li') return <p key={idx} className="text-stone-300 pl-4 relative before:content-['•'] before:text-[#E69B56] before:absolute before:left-0">{block.text}</p>;
          return <p key={idx} className="text-stone-300 leading-relaxed">{block.text}</p>;
        })}
      </div>

      {(blog.tags || []).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {blog.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs font-mono text-stone-300">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
