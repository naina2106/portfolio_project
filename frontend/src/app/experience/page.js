import { Briefcase, GraduationCap } from 'lucide-react';
import { getExperience } from '@/lib/api';
import { formatDate } from '@/utils/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Experience' };

export default async function ExperiencePage() {
  const items = await getExperience();

  return (
    <div className="section-container py-16 space-y-12 max-w-4xl">
      <div className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Timeline</p>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA]">Experience & Education</h1>
        <p className="text-stone-400 leading-relaxed">
          Roles, engineering leadership, and academic milestones powering my approach to shipping resilient software.
        </p>
      </div>

      <div className="relative pl-8 border-l border-white/15 space-y-8">
        {items.map((item) => (
          <div key={item.id} className="relative">
            <span className={`absolute -left-[45px] top-1.5 w-7 h-7 rounded-full border border-white/15 flex items-center justify-center ${
              item.type === 'education' ? 'bg-[#E69B56]/20 text-[#E69B56]' : 'bg-[#5CC4B8]/20 text-[#5CC4B8]'
            }`}>
              {item.type === 'education' ? <GraduationCap className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
            </span>

            <div className="glass-panel p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h2 className="text-lg font-semibold text-[#F4F1EA]">{item.role}</h2>
                  <p className="text-sm text-[#5CC4B8]">{item.company}{item.location ? ` · ${item.location}` : ''}</p>
                </div>
                <span className="text-xs font-mono text-stone-400">
                  {formatDate(item.start_date)} — {item.is_current ? 'Present' : formatDate(item.end_date)}
                </span>
              </div>
              {item.description && (
                <p className="text-sm text-stone-300 leading-relaxed">{item.description}</p>
              )}
              {(item.highlights || []).length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {item.highlights.map((h, i) => (
                    <li key={i} className="text-sm text-stone-400 pl-4 relative before:content-['•'] before:text-[#E69B56] before:absolute before:left-0">
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
