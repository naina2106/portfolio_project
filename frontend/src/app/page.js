import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Layers,
  Zap,
  Palette,
  Shield,
  Star,
  Check,
  Clock,
} from 'lucide-react';
import {
  getAbout,
  getProjects,
  getSkills,
  getServices,
  getTestimonials,
  getBlogs,
} from '@/lib/api';
import ProjectCard from '@/components/ProjectCard';
import { formatDate } from '@/utils/format';

export const dynamic = 'force-dynamic';

const iconMap = {
  code: Code2,
  layers: Layers,
  zap: Zap,
  palette: Palette,
  shield: Shield,
};

export default async function HomePage() {
  const [about, projects, skills, services, testimonials, blogs] = await Promise.all([
    getAbout(),
    getProjects('?featured=true'),
    getSkills(),
    getServices(),
    getTestimonials(),
    getBlogs(),
  ]);

  const featuredProjects = projects.slice(0, 3);
  const topSkills = skills.slice(0, 8);
  const latestBlogs = blogs.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 ambient-grid">
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#E69B56]/15 blur-[120px]" />
        <div className="pointer-events-none absolute top-32 right-0 w-[360px] h-[360px] rounded-full bg-[#5CC4B8]/10 blur-[110px]" />

        <div className="section-container relative py-20 sm:py-28">
          <div className="max-w-3xl space-y-6 animate-fade-up">
            <div className="badge-pill">
              <span className="w-2 h-2 rounded-full bg-[#5CC4B8]" />
              <span>{about.availability || 'Available for select projects'}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#F4F1EA] leading-[1.08]">
              {about.headline}
            </h1>

            <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
              {about.bio}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/projects" className="btn-primary">
                <span>View Selected Work</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/contact" className="btn-outline">
                <span>Start a Project</span>
              </Link>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Years Experience', value: `${about.years_experience}+` },
              { label: 'Shipped Projects', value: `${about.projects_completed}+` },
              { label: 'Happy Clients', value: `${about.happy_clients}+` },
              { label: 'CMS Architecture', value: 'Custom Built' },
            ].map((stat) => (
              <div key={stat.label} className="glass-panel p-5">
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F1EA]">
                  {stat.value}
                </p>
                <p className="text-xs text-stone-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="section-container py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Selected Work</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#F4F1EA] mt-2">
              Featured Projects
            </h2>
          </div>
          <Link href="/projects" className="text-sm font-medium text-stone-300 hover:text-[#E69B56] inline-flex items-center gap-1">
            Browse all projects <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Services */}
      {services.length > 0 && (
        <section className="border-y border-white/10 bg-[#0E1118]/70">
          <div className="section-container py-20 space-y-10">
            <div className="max-w-xl">
              <p className="text-xs font-mono uppercase tracking-widest text-[#5CC4B8]">Capabilities</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#F4F1EA] mt-2">
                How I Help Teams Ship Faster
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {services.map((service) => {
                const Icon = iconMap[service.icon] || Code2;
                return (
                  <div key={service.id} className="glass-panel p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2.5 rounded-xl bg-[#E69B56]/15 text-[#E69B56]">
                        <Icon className="w-5 h-5" />
                      </div>
                      {service.price_label && (
                        <span className="text-xs font-mono text-stone-300">{service.price_label}</span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-[#F4F1EA]">{service.title}</h3>
                    <p className="text-sm text-stone-400 mt-2 leading-relaxed">{service.description}</p>
                    <ul className="mt-5 space-y-2 flex-1">
                      {(service.features || []).map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-stone-300">
                          <Check className="w-3.5 h-3.5 text-[#5CC4B8] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Skills Snapshot */}
      {topSkills.length > 0 && (
        <section className="section-container py-20 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Stack</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#F4F1EA] mt-2">
                Core Technologies
              </h2>
            </div>
            <Link href="/skills" className="text-sm font-medium text-stone-300 hover:text-[#E69B56] inline-flex items-center gap-1">
              Full skills matrix <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topSkills.map((skill) => (
              <div key={skill.id} className="glass-panel p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#F4F1EA]">{skill.name}</span>
                  <span className="text-xs font-mono text-stone-400">{skill.proficiency}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E69B56] to-[#5CC4B8]"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
                <p className="text-[11px] text-stone-500">{skill.category}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-y border-white/10 bg-[#0E1118]/70">
          <div className="section-container py-20 space-y-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#5CC4B8]">Testimonials</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#F4F1EA] mt-2">
                Trusted by Product Leaders
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <div key={item.id} className="glass-panel p-6 flex flex-col">
                  <div className="flex gap-1 text-[#E69B56] mb-4">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#E69B56]" />
                    ))}
                  </div>
                  <p className="text-sm text-stone-300 leading-relaxed flex-1">“{item.quote}”</p>
                  <div className="mt-5 pt-4 border-t border-white/10">
                    <p className="text-sm font-semibold text-[#F4F1EA]">{item.name}</p>
                    <p className="text-xs text-stone-400">
                      {item.role}{item.company ? `, ${item.company}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Writing */}
      {latestBlogs.length > 0 && (
        <section className="section-container py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Writing</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#F4F1EA] mt-2">
                Latest Engineering Notes
              </h2>
            </div>
            <Link href="/blog" className="text-sm font-medium text-stone-300 hover:text-[#E69B56] inline-flex items-center gap-1">
              All articles <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestBlogs.map((blog) => (
              <Link key={blog.id} href={`/blog/${blog.slug}`} className="glass-panel p-6 flex flex-col hover:border-[#E69B56]/40 transition group">
                <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
                  <span className="text-[#5CC4B8]">{blog.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {blog.reading_time} min
                  </span>
                </div>
                <h3 className="font-semibold text-[#F4F1EA] group-hover:text-[#E69B56] transition leading-snug">
                  {blog.title}
                </h3>
                <p className="text-sm text-stone-400 mt-2.5 line-clamp-3 flex-1">{blog.excerpt}</p>
                <p className="text-xs text-stone-500 mt-4">{formatDate(blog.published_at)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-container pt-6">
        <div className="glass-panel p-8 sm:p-12 text-center space-y-5 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#E69B56]/10 via-transparent to-[#5CC4B8]/10" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F1EA] relative">
            Ready to build something enduring?
          </h2>
          <p className="text-stone-300 max-w-xl mx-auto relative">
            Tell me about your product, timeline, or custom CMS requirements. I typically respond within one business day.
          </p>
          <div className="pt-2 relative">
            <Link href="/contact" className="btn-primary">
              <span>Get in Touch</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
