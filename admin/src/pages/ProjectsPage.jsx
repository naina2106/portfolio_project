import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, ExternalLink, Loader2, Search } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ImageUploadField from '../components/ImageUploadField';

const emptyProject = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  tech_stack_text: '',
  category: 'Full-Stack',
  live_url: '',
  github_url: '',
  image_url: '',
  featured: false,
  status: 'published',
  sort_order: 0,
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/projects')
      .then(setProjects)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  function openNew() {
    setEditing(null);
    setForm(emptyProject);
    setModalOpen(true);
  }

  function openEdit(project) {
    setEditing(project);
    setForm({
      ...project,
      tech_stack_text: (project.tech_stack || []).join(', '),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        summary: form.summary,
        description: form.description,
        tech_stack: form.tech_stack_text
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        category: form.category,
        live_url: form.live_url,
        github_url: form.github_url,
        image_url: form.image_url,
        featured: Boolean(form.featured),
        status: form.status,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editing) {
        await apiFetch(`/projects/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Project updated.');
      } else {
        await apiFetch('/projects', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Project created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this project?')) return;
    try {
      await apiFetch(`/projects/${id}`, { method: 'DELETE' });
      toast.success('Project deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Projects</h1>
          <p className="text-sm text-stone-500 mt-1">Showcase featured builds, case studies, and links.</p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          className="input-field pl-10"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading projects...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((project) => (
            <div key={project.id} className="card overflow-hidden flex flex-col">
              {project.image_url && (
                <div className="h-44 bg-stone-100 overflow-hidden">
                  <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-stone-900">{project.title}</h3>
                      {project.featured && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">{project.category} · /{project.slug}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${project.status === 'published' ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-stone-600'}`}>
                    {project.status}
                  </span>
                </div>

                <p className="text-sm text-stone-600 mt-3 line-clamp-2 flex-1">{project.summary}</p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(project.tech_stack || []).slice(0, 5).map((tech) => (
                    <span key={tech} className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-stone-700">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                  <div className="flex gap-2">
                    {project.live_url && (
                      <a href={project.live_url} target="_blank" rel="noreferrer" className="text-xs text-teal-700 hover:underline inline-flex items-center gap-1">
                        Live <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(project)} className="btn-secondary py-1.5 px-3 text-xs">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => handleDelete(project.id)} className="btn-danger">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'New Project'}
        subtitle="Changes appear live on the Next.js portfolio immediately."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Title</label>
              <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Category</label>
              <input className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label-text">Short Summary</label>
            <textarea rows={2} className="input-field" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} required />
          </div>

          <div>
            <label className="label-text">Detailed Description / Case Study</label>
            <textarea rows={5} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div>
            <label className="label-text">Tech Stack (comma-separated)</label>
            <input className="input-field" placeholder="Next.js, Node.js, PostgreSQL" value={form.tech_stack_text} onChange={(e) => setForm({ ...form, tech_stack_text: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Live URL</label>
              <input className="input-field" value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} />
            </div>
            <div>
              <label className="label-text">GitHub URL</label>
              <input className="input-field" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
            </div>
          </div>

          <ImageUploadField label="Cover Image" value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="label-text">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="label-text">Sort Order</label>
              <input type="number" className="input-field" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-stone-700 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded border-stone-300 text-teal-600 focus:ring-teal-500"
              />
              Featured on Home
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-accent">
              {saving ? 'Saving...' : editing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
