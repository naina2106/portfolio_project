import Link from 'next/link';
import { Github, Linkedin, Twitter, Mail, ArrowUpRight } from 'lucide-react';
import { ADMIN_URL } from '@/lib/api';

export default function Footer({ about }) {
  const socials = about?.social_links || {};

  return (
    <footer className="border-t border-white/10 bg-[#080A0E] mt-24">
      <div className="section-container py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <p className="text-lg font-semibold text-[#F4F1EA]">{about?.full_name || 'Alex Mercer'}</p>
          <p className="text-sm text-stone-400 max-w-md leading-relaxed">
            {about?.subheadline || 'Full-Stack Engineer & Creative Systems Architect'}. Powered by a custom-coded Node.js + Express CMS built from scratch.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {socials.github && (
              <a href={socials.github} target="_blank" rel="noreferrer" className="p-2 rounded-full border border-white/10 text-stone-400 hover:text-[#F4F1EA] hover:border-white/25 transition" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
            )}
            {socials.linkedin && (
              <a href={socials.linkedin} target="_blank" rel="noreferrer" className="p-2 rounded-full border border-white/10 text-stone-400 hover:text-[#F4F1EA] hover:border-white/25 transition" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {socials.twitter && (
              <a href={socials.twitter} target="_blank" rel="noreferrer" className="p-2 rounded-full border border-white/10 text-stone-400 hover:text-[#F4F1EA] hover:border-white/25 transition" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {about?.email && (
              <a href={`mailto:${about.email}`} className="p-2 rounded-full border border-white/10 text-stone-400 hover:text-[#F4F1EA] hover:border-white/25 transition" aria-label="Email">
                <Mail className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Navigation</p>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link href="/about" className="hover:text-[#F4F1EA] transition">About</Link></li>
            <li><Link href="/projects" className="hover:text-[#F4F1EA] transition">Projects</Link></li>
            <li><Link href="/skills" className="hover:text-[#F4F1EA] transition">Skills</Link></li>
            <li><Link href="/experience" className="hover:text-[#F4F1EA] transition">Experience</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">More</p>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link href="/blog" className="hover:text-[#F4F1EA] transition">Blog</Link></li>
            <li><Link href="/contact" className="hover:text-[#F4F1EA] transition">Contact</Link></li>
            <li>
              <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#5CC4B8] hover:underline">
                CMS Admin Studio <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="section-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} {about?.full_name || 'Alex Mercer'}. All rights reserved.</p>
          <p>Next.js · Tailwind CSS · Custom Express CMS</p>
        </div>
      </div>
    </footer>
  );
}
