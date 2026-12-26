import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Briefcase, GraduationCap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptyExp = {
  role: '',
  company: '',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
  highlights_text: '',
  type: 'work',
  sort_order: 0,
};

export default function ExperiencePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyExp);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/experience')
      .then(setItems)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  function openEdit(item) {
    setEditing(item);
    setForm({
      ...item,
      highlights_text: (item.highlights || []).join('\n'),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      const payload = {
        role: form.role,
        company: form.company,
        location: form.location,
        start_date: form.start_date,
        end_date: form.is_current ? '' : form.end_date,
        is_current: Boolean(form.is_current),
        description: form.description,
        highlights: form.highlights_text.split('\n').map((l) => l.trim()).filter(Boolean),
        type: form.type,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editing) {
        await apiFetch(`/experience/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Experience updated.');
      } else {
        await apiFetch('/experience', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Experience added.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this timeline entry?')) return;
    try {
      await apiFetch(`/experience/${id}`, { method: 'DELETE' });
      toast.success('Entry deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Experience & Timeline</h1>
          <p className="text-sm text-stone-500 mt-1">Manage career milestones and education history.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyExp); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Entry</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading timeline...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-xl ${item.type === 'education' ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}>
                  {item.type === 'education' ? <GraduationCap className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">{item.role}</h3>
                  <p className="text-sm text-stone-600">{item.company} · {item.location}</p>
                  <p className="text-xs font-mono text-stone-400 mt-0.5">
                    {item.start_date} — {item.is_current ? 'Present' : item.end_date}
                  </p>
                  {item.description && <p className="text-sm text-stone-600 mt-2">{item.description}</p>}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(item)} className="btn-secondary py-1.5 px-3 text-xs">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(item.id)} className="btn-danger">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Timeline Entry' : 'Add Timeline Entry'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Role / Degree</label>
              <input className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Company / Institution</label>
              <input className="input-field" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="work">Work</option>
                <option value="education">Education</option>
              </select>
            </div>
            <div>
              <label className="label-text">Start Date</label>
              <input className="input-field" placeholder="2024-02" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">End Date</label>
              <input className="input-field" placeholder="2025-08" disabled={form.is_current} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <label className="label-text">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-stone-700 pt-5 cursor-pointer">
              <input type="checkbox" checked={Boolean(form.is_current)} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} className="rounded border-stone-300 text-teal-600" />
              Current role
            </label>
          </div>
          <div>
            <label className="label-text">Summary</label>
            <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Highlights (one per line)</label>
            <textarea rows={4} className="input-field" value={form.highlights_text} onChange={(e) => setForm({ ...form, highlights_text: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-accent">{editing ? 'Update' : 'Add Entry'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
