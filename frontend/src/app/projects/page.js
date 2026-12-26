import { getProjects } from '@/lib/api';
import ProjectsFilter from '@/components/ProjectsFilter';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Projects' };

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="section-container py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Portfolio</p>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA]">Projects & Case Studies</h1>
        <p className="text-stone-400 leading-relaxed">
          Every project below is fetched dynamically from the custom Express CMS API. Filter by category or open any build to read the full technical breakdown.
        </p>
      </div>

      <ProjectsFilter projects={projects} />
    </div>
  );
}
