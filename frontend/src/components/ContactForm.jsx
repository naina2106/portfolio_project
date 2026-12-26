'use client';

import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { submitContact } from '@/lib/api';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await submitContact(form);
      setStatus({ type: 'success', text: res.message || 'Message sent successfully!' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 space-y-5">
      {status.type === 'success' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#5CC4B8]/30 bg-[#5CC4B8]/10 px-4 py-3 text-sm text-[#5CC4B8]">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{status.text}</span>
        </div>
      )}

      {status.type === 'error' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{status.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2" htmlFor="c-name">
            Your Name
          </label>
          <input
            id="c-name"
            required
            className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-stone-500 focus:border-[#E69B56] focus:outline-none"
            placeholder="Jordan Lee"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2" htmlFor="c-email">
            Email Address
          </label>
          <input
            id="c-email"
            type="email"
            required
            className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-stone-500 focus:border-[#E69B56] focus:outline-none"
            placeholder="jordan@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2" htmlFor="c-subject">
          Subject
        </label>
        <input
          id="c-subject"
          required
          className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-stone-500 focus:border-[#E69B56] focus:outline-none"
          placeholder="Custom CMS & Portfolio Build"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2" htmlFor="c-msg">
          Message
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          minLength={10}
          className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-stone-500 focus:border-[#E69B56] focus:outline-none"
          placeholder="Tell me about your timeline, scope, and goals..."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </div>

      <button type="submit" disabled={status.type === 'loading'} className="btn-primary w-full py-3">
        {status.type === 'loading' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <span>Send Message</span>
            <Send className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
