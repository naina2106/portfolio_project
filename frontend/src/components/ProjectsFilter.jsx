'use client';

import { useState } from 'react';
import ProjectCard from './ProjectCard';

export default function ProjectsFilter({ projects = [] }) {
  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))];
  const [selected, setSelected] = useState('All');

  const filtered = selected === 'All' ? projects : projects.filter((p) => p.category === selected);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border transition ${
              selected === cat
                ? 'bg-[#E69B56] text-[#0B0D12] border-[#E69B56]'
                : 'bg-white/5 text-stone-300 border-white/10 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel p-10 text-center text-stone-400">
          No projects found in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
