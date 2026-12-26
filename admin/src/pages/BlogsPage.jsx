import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ImageUploadField from '../components/ImageUploadField';

const emptyBlog = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image: '',
  tags_text: '',
  category: 'Engineering',
  published: true,
  published_at: new Date().toISOString().slice(0, 10),
};

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyBlog);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/blogs')
      .then(setBlogs)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  function openEdit(blog) {
    setEditing(blog);
    setForm({
      ...blog,
      tags_text: (blog.tags || []).join(', '),
      published_at: (blog.published_at || '').slice(0, 10),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        excerpt: form.excerpt,
        content: form.content,
        cover_image: form.cover_image,
        tags: form.tags_text.split(',').map((t) => t.trim()).filter(Boolean),
        category: form.category,
        published: Boolean(form.published),
        published_at: form.published_at,
      };
      if (editing) {
        await apiFetch(`/blogs/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Blog post updated.');
      } else {
        await apiFetch('/blogs', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Blog post published.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this blog post?')) return;
    try {
      await apiFetch(`/blogs/${id}`, { method: 'DELETE' });
      toast.success('Blog post deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Blog Posts</h1>
          <p className="text-sm text-stone-500 mt-1">Write essays and engineering notes using Markdown headings and paragraphs.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyBlog); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>New Post</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading blog posts...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {blogs.map((blog) => (
            <div key={blog.id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              {blog.cover_image && (
                <img src={blog.cover_image} alt={blog.title} className="w-full sm:w-32 h-20 rounded-lg object-cover bg-stone-100 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-stone-900">{blog.title}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${blog.published ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-stone-600'}`}>
                    {blog.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="text-sm text-stone-600 mt-1 line-clamp-1">{blog.excerpt}</p>
                <p className="text-xs text-stone-400 mt-1.5">
                  {blog.category} · {blog.reading_time} min read · {(blog.published_at || '').slice(0, 10)}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(blog)} className="btn-secondary py-1.5 px-3 text-xs">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(blog.id)} className="btn-danger">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Blog Post' : 'New Blog Post'} size="xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label-text">Title</label>
              <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Category</label>
              <input className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label-text">Excerpt</label>
            <textarea rows={2} className="input-field" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} required />
          </div>

          <div>
            <label className="label-text">Article Content (Markdown supported)</label>
            <textarea rows={10} className="input-field font-mono text-xs" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
          </div>

          <ImageUploadField label="Cover Image" value={form.cover_image} onChange={(url) => setForm({ ...form, cover_image: url })} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="label-text">Tags (comma-separated)</label>
              <input className="input-field" value={form.tags_text} onChange={(e) => setForm({ ...form, tags_text: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Publish Date</label>
              <input type="date" className="input-field" value={form.published_at} onChange={(e) => setForm({ ...form, published_at: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-stone-700 pt-5 cursor-pointer">
              <input type="checkbox" checked={Boolean(form.published)} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="rounded border-stone-300 text-teal-600" />
              Published live
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-accent">{editing ? 'Update Post' : 'Create Post'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
