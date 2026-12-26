import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { getProjectBySlug } from '@/lib/api';
import { renderMarkdownBlocks } from '@/utils/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };
  return { title: project.title, description: project.summary };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const blocks = renderMarkdownBlocks(project.description || project.summary);

  return (
    <article className="section-container py-16 max-w-4xl space-y-8">
      <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-[#F4F1EA] transition">
        <ArrowLeft className="w-4 h-4" /> Back to projects
      </Link>

      <div className="space-y-4">
        <span className="badge-pill text-[#5CC4B8]">{project.category}</span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F4F1EA]">
          {project.title}
        </h1>
        <p className="text-lg text-stone-300 leading-relaxed">{project.summary}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          {project.live_url && (
            <a href={project.live_url} target="_blank" rel="noreferrer" className="btn-primary">
              <span>Live Preview</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noreferrer" className="btn-outline">
              <Github className="w-4 h-4" />
              <span>View Source</span>
            </a>
          )}
        </div>
      </div>

      {project.image_url && (
        <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#12161F]">
          <img src={project.image_url} alt={project.title} className="w-full max-h-[460px] object-cover" />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(project.tech_stack || []).map((tech) => (
          <span key={tech} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-mono text-stone-200">
            {tech}
          </span>
        ))}
      </div>

      <div className="glass-panel p-8 space-y-4">
        {blocks.map((block, idx) => {
          if (block.type === 'h2') return <h2 key={idx} className="text-2xl font-bold text-[#F4F1EA] pt-2">{block.text}</h2>;
          if (block.type === 'h3') return <h3 key={idx} className="text-xl font-semibold text-[#F4F1EA] pt-1">{block.text}</h3>;
          if (block.type === 'li') return <p key={idx} className="text-stone-300 pl-4 relative before:content-['•'] before:text-[#E69B56] before:absolute before:left-0">{block.text}</p>;
          return <p key={idx} className="text-stone-300 leading-relaxed">{block.text}</p>;
        })}
      </div>
    </article>
  );
}
