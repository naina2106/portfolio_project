import { getSkills } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Skills' };

export default async function SkillsPage() {
  const skills = await getSkills();
  const grouped = skills.reduce((acc, skill) => {
    const key = skill.category || 'General';
    acc[key] = acc[key] || [];
    acc[key].push(skill);
    return acc;
  }, {});

  return (
    <div className="section-container py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Expertise</p>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA]">Skills & Tech Stack</h1>
        <p className="text-stone-400 leading-relaxed">
          Tools, frameworks, and architectural disciplines used daily across frontend interfaces, custom APIs, and production deployments.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(grouped).map(([category, list]) => (
          <section key={category} className="glass-panel p-6 space-y-5">
            <h2 className="text-xl font-semibold text-[#F4F1EA] flex items-center justify-between">
              <span>{category}</span>
              <span className="text-xs font-mono text-stone-500">{list.length} skills</span>
            </h2>
            <div className="space-y-4">
              {list.map((skill) => (
                <div key={skill.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-stone-200">{skill.name}</span>
                    <span className="font-mono text-xs text-[#5CC4B8]">{skill.proficiency}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E69B56] to-[#5CC4B8]"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
