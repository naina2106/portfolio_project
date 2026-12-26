import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, Loader2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptyTestimonial = { name: '', role: '', company: '', quote: '', rating: 5, avatar_url: '', featured: true, sort_order: 0 };

export default function TestimonialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTestimonial);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/testimonials')
      .then(setItems)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function handleSave(e) {
    e.preventDefault();
    try {
      const payload = { ...form, rating: Number(form.rating), sort_order: Number(form.sort_order) || 0 };
      if (editing) {
        await apiFetch(`/testimonials/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Testimonial updated.');
      } else {
        await apiFetch('/testimonials', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Testimonial added.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await apiFetch(`/testimonials/${id}`, { method: 'DELETE' });
      toast.success('Testimonial deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Testimonials</h1>
          <p className="text-sm text-stone-500 mt-1">Client quotes and reviews shown on the portfolio.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyTestimonial); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Quote</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading testimonials...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((t) => (
            <div key={t.id} className="card p-5 flex flex-col">
              <div className="flex gap-0.5 text-amber-500 mb-3">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
              </div>
              <p className="text-sm text-stone-700 leading-relaxed flex-1">“{t.quote}”</p>
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-stone-900">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.role}{t.company ? `, ${t.company}` : ''}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => { setEditing(t); setForm(t); setModalOpen(true); }} className="btn-secondary py-1 px-2 text-xs">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(t.id)} className="btn-danger py-1 px-2">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Testimonial' : 'Add Testimonial'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Name</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Rating (1–5)</label>
              <input type="number" min="1" max="5" className="input-field" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Role</label>
              <input className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Company</label>
              <input className="input-field" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Quote</label>
            <textarea rows={4} className="input-field" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-accent">{editing ? 'Update' : 'Add Quote'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
