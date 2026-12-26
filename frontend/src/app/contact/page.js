import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { getAbout } from '@/lib/api';
import ContactForm from '@/components/ContactForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const about = await getAbout();

  return (
    <div className="section-container py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Contact</p>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA]">Let&apos;s build together</h1>
        <p className="text-stone-400 leading-relaxed">
          Have a project idea, need a custom CMS architecture, or want to collaborate? Send a message—it saves straight to the CMS database inbox and triggers email notification when SMTP is configured.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <ContactForm />
        </div>

        <aside className="glass-panel p-6 space-y-6">
          <h2 className="font-semibold text-[#F4F1EA]">Direct Details</h2>
          <div className="space-y-4 text-sm text-stone-300">
            {about.email && (
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#E69B56] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-stone-500">Email</p>
                  <a href={`mailto:${about.email}`} className="hover:underline">{about.email}</a>
                </div>
              </div>
            )}
            {about.phone && (
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#E69B56] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-stone-500">Phone</p>
                  <p>{about.phone}</p>
                </div>
              </div>
            )}
            {about.location && (
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#E69B56] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-stone-500">Location</p>
                  <p>{about.location}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#5CC4B8] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500">Response Time</p>
                <p>Usually within 24 hours</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
