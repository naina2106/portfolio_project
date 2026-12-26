import Link from 'next/link';
import { ArrowUpRight, Github } from 'lucide-react';

export default function ProjectCard({ project }) {
  return (
    <article className="glass-panel overflow-hidden group flex flex-col hover:border-[#E69B56]/40 transition duration-300">
      <Link href={`/projects/${project.slug}`} className="block relative h-52 overflow-hidden bg-[#181D28]">
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-500 text-sm font-mono">
            {project.category}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/80 via-transparent to-transparent" />
        <span className="absolute top-3 left-3 rounded-full bg-[#0B0D12]/75 backdrop-blur border border-white/10 px-3 py-1 text-[11px] font-medium text-stone-200">
          {project.category}
        </span>
      </Link>

      <div className="p-6 flex-1 flex flex-col">
        <Link href={`/projects/${project.slug}`} className="group/title inline-flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-[#F4F1EA] group-hover/title:text-[#E69B56] transition">
            {project.title}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-stone-500 group-hover/title:text-[#E69B56] shrink-0 transition" />
        </Link>

        <p className="text-sm text-stone-400 mt-2.5 leading-relaxed line-clamp-2 flex-1">
          {project.summary}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {(project.tech_stack || []).slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-[11px] font-mono text-stone-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/10 text-xs">
          <Link href={`/projects/${project.slug}`} className="font-medium text-[#E69B56] hover:underline">
            Read case study
          </Link>
          <div className="flex items-center gap-3">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="text-stone-400 hover:text-[#F4F1EA] inline-flex items-center gap-1">
                <Github className="w-3.5 h-3.5" /> Code
              </a>
            )}
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="text-stone-400 hover:text-[#F4F1EA] inline-flex items-center gap-1">
                Live <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
