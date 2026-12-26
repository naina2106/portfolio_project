import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  FileText,
  Cpu,
  Inbox,
  Briefcase,
  MessageSquareQuote,
  Sparkles,
  Image as ImageIcon,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/stats')
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-stone-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading CMS overview...</span>
      </div>
    );
  }

  const c = stats?.counts || {};
  const cards = [
    { label: 'Projects', value: c.projects ?? 0, sub: `${c.publishedProjects ?? 0} published`, icon: FolderKanban, to: '/projects' },
    { label: 'Blog Posts', value: c.blogs ?? 0, sub: `${c.publishedBlogs ?? 0} live`, icon: FileText, to: '/blogs' },
    { label: 'Skills', value: c.skills ?? 0, sub: 'Tech stack items', icon: Cpu, to: '/skills' },
    { label: 'Unread Messages', value: c.unreadMessages ?? 0, sub: `${c.messages ?? 0} total inbox`, icon: Inbox, to: '/messages', highlight: (c.unreadMessages ?? 0) > 0 },
    { label: 'Experience', value: c.experience ?? 0, sub: 'Timeline entries', icon: Briefcase, to: '/experience' },
    { label: 'Testimonials', value: c.testimonials ?? 0, sub: 'Client quotes', icon: MessageSquareQuote, to: '/testimonials' },
    { label: 'Services', value: c.services ?? 0, sub: 'Offerings', icon: Sparkles, to: '/services' },
    { label: 'Media Assets', value: c.media ?? 0, sub: 'Uploaded files', icon: ImageIcon, to: '/media' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Dashboard</h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage every section of your portfolio from one custom studio.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/projects" className="btn-primary">New Project</Link>
          <Link to="/blogs" className="btn-secondary">Write Post</Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="card p-5 hover:border-stone-300 hover:shadow-md transition group"
            >
              <div className="flex items-start justify-between">
                <div className={`p-2 rounded-lg ${card.highlight ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-stone-700'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-300 group-hover:text-stone-600 transition" />
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight text-stone-900">{card.value}</p>
              <p className="text-sm font-medium text-stone-700">{card.label}</p>
              <p className="text-xs text-stone-500 mt-0.5">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Recent Messages</h2>
            <Link to="/messages" className="text-xs font-medium text-teal-700 hover:underline">
              Open inbox
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {(stats?.recentMessages || []).length === 0 ? (
              <p className="p-5 text-sm text-stone-500">No messages yet.</p>
            ) : (
              stats.recentMessages.map((msg) => (
                <div key={msg.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-stone-900 truncate">{msg.name}</p>
                      {msg.status === 'unread' && (
                        <span className="inline-block w-2 h-2 rounded-full bg-teal-500" />
                      )}
                    </div>
                    <p className="text-xs text-stone-600 truncate">{msg.subject}</p>
                    <p className="text-xs text-stone-400 truncate mt-0.5">{msg.message}</p>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider font-medium text-stone-400 shrink-0">
                    {msg.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Recent Projects</h2>
            <Link to="/projects" className="text-xs font-medium text-teal-700 hover:underline">
              Manage all
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {(stats?.recentProjects || []).map((proj) => (
              <div key={proj.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 truncate">{proj.title}</p>
                  <p className="text-xs text-stone-500">{proj.category}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {Boolean(proj.featured) && (
                    <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 text-[11px] font-medium">
                      Featured
                    </span>
                  )}
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${proj.status === 'published' ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-stone-600'}`}>
                    {proj.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
