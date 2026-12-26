import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Check } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptyService = { title: '', description: '', icon: 'code', features_text: '', price_label: '', sort_order: 0 };

export default function ServicesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyService);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/services')
      .then(setItems)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  function openEdit(item) {
    setEditing(item);
    setForm({ ...item, features_text: (item.features || []).join('\n') });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        description: form.description,
        icon: form.icon,
        price_label: form.price_label,
        sort_order: Number(form.sort_order) || 0,
        features: form.features_text.split('\n').map((f) => f.trim()).filter(Boolean),
      };
      if (editing) {
        await apiFetch(`/services/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Service updated.');
      } else {
        await apiFetch('/services', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Service created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this service?')) return;
    try {
      await apiFetch(`/services/${id}`, { method: 'DELETE' });
      toast.success('Service deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Services</h1>
          <p className="text-sm text-stone-500 mt-1">Define your service packages and deliverables.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyService); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading services...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {items.map((service) => (
            <div key={service.id} className="card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-stone-900">{service.title}</h3>
                {service.price_label && (
                  <span className="rounded-full bg-teal-50 text-teal-700 px-2.5 py-0.5 text-[11px] font-medium shrink-0">
                    {service.price_label}
                  </span>
                )}
              </div>
              <p className="text-sm text-stone-600 mt-2">{service.description}</p>
              <ul className="mt-4 space-y-1.5 flex-1">
                {(service.features || []).map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs text-stone-600">
                    <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-stone-100">
                <button onClick={() => openEdit(service)} className="btn-secondary py-1.5 px-3 text-xs">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(service.id)} className="btn-danger">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service' : 'Add Service'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Title</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Price Label</label>
              <input className="input-field" placeholder="From $3,500" value={form.price_label} onChange={(e) => setForm({ ...form, price_label: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Icon Key</label>
              <select className="input-field" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                <option value="code">Code</option>
                <option value="layers">Layers</option>
                <option value="zap">Zap</option>
                <option value="palette">Palette</option>
                <option value="shield">Shield</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Included Features (one per line)</label>
            <textarea rows={4} className="input-field" value={form.features_text} onChange={(e) => setForm({ ...form, features_text: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-accent">{editing ? 'Update' : 'Create Service'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
