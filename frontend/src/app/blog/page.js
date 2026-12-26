import { getBlogs } from '@/lib/api';
import BlogFilter from '@/components/BlogFilter';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blog' };

export default async function BlogPage() {
  const blogs = await getBlogs();

  return (
    <div className="section-container py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#E69B56]">Writing</p>
        <h1 className="text-4xl font-bold tracking-tight text-[#F4F1EA]">Engineering Blog</h1>
        <p className="text-stone-400 leading-relaxed">
          Articles on custom CMS architecture, REST API security, performance tuning, and modern frontend craft.
        </p>
      </div>

      <BlogFilter blogs={blogs} />
    </div>
  );
}
