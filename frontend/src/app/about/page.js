import Link from 'next/link';
import { MapPin, Mail, ArrowRight } from 'lucide-react';
import { getAbout, getServices, getTestimonials } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'About' };

export default async function AboutPage() {
  const [about, services, testimonials] = await Promise.all([
    getAbout(),
    getServices(),
    getTestimonials(),
  ]);

  const paragraphs = String(about.extended_bio || about.bio || '').split('\n\n').filter(Boolean);

  return (
    <div className="section-container py-16 space-y-20">
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-6">
          <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">About</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F4F1EA]">
            {about.full_name}
          </h1>
          <p className="text-xl text-[#5CC4B8] font-medium">{about.subheadline}</p>
          <div className="space-y-4 text-stone-300 leading-relaxed text-base">
            <p>{about.bio}</p>
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="pt-2">
            <Link href="/contact" className="btn-primary">
              <span>Work Together</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <aside className="glass-panel p-6 space-y-5">
          {about.avatar_url && (
            <img
              src={about.avatar_url}
              alt={about.full_name}
              className="w-full h-56 rounded-xl object-cover border border-white/10"
            />
          )}
          <div className="space-y-3 text-sm">
            {about.location && (
              <p className="flex items-center gap-2.5 text-stone-300">
                <MapPin className="w-4 h-4 text-[#E69B56]" />
                <span>{about.location}</span>
              </p>
            )}
            {about.email && (
              <p className="flex items-center gap-2.5 text-stone-300">
                <Mail className="w-4 h-4 text-[#E69B56]" />
                <a href={`mailto:${about.email}`} className="hover:underline">{about.email}</a>
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10 text-center">
            <div>
              <p className="text-xl font-bold text-[#F4F1EA]">{about.years_experience}+</p>
              <p className="text-[11px] text-stone-400">Years</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#F4F1EA]">{about.projects_completed}+</p>
              <p className="text-[11px] text-stone-400">Projects</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#F4F1EA]">{about.happy_clients}+</p>
              <p className="text-[11px] text-stone-400">Clients</p>
            </div>
          </div>
        </aside>
      </section>

      {services.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#F4F1EA]">Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {services.map((s) => (
              <div key={s.id} className="glass-panel p-6 space-y-2">
                <h3 className="font-semibold text-[#F4F1EA]">{s.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{s.description}</p>
                {s.price_label && <p className="text-xs font-mono text-[#E69B56] pt-2">{s.price_label}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#F4F1EA]">Kind Words</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div key={t.id} className="glass-panel p-6 flex flex-col">
                <p className="text-sm text-stone-300 leading-relaxed flex-1">“{t.quote}”</p>
                <p className="text-sm font-semibold text-[#F4F1EA] mt-4">{t.name}</p>
                <p className="text-xs text-stone-400">{t.role}{t.company ? `, ${t.company}` : ''}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
