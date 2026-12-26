'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { formatDate } from '@/utils/format';

export default function BlogFilter({ blogs = [] }) {
  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)))];
  const [selected, setSelected] = useState('All');

  const filtered = selected === 'All' ? blogs : blogs.filter((b) => b.category === selected);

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
          No blog posts published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              className="glass-panel overflow-hidden group flex flex-col hover:border-[#E69B56]/40 transition"
            >
              {blog.cover_image && (
                <div className="h-44 overflow-hidden bg-[#181D28]">
                  <img
                    src={blog.cover_image}
                    alt={blog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
                  <span className="text-[#5CC4B8] font-medium">{blog.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {blog.reading_time} min
                  </span>
                </div>
                <h3 className="font-semibold text-[#F4F1EA] group-hover:text-[#E69B56] transition leading-snug">
                  {blog.title}
                </h3>
                <p className="text-sm text-stone-400 mt-2.5 line-clamp-3 flex-1">{blog.excerpt}</p>
                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-stone-500">
                  <span>{formatDate(blog.published_at)}</span>
                  <span className="text-[#E69B56] inline-flex items-center gap-1">
                    Read <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
