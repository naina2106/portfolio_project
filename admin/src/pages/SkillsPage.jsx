import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptySkill = { name: '', category: 'Frontend', proficiency: 85, icon: 'code', sort_order: 0 };

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySkill);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/skills')
      .then(setSkills)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function handleSave(e) {
    e.preventDefault();
    try {
      const payload = { ...form, proficiency: Number(form.proficiency), sort_order: Number(form.sort_order) || 0 };
      if (editing) {
        await apiFetch(`/skills/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Skill updated.');
      } else {
        await apiFetch('/skills', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Skill added.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this skill?')) return;
    try {
      await apiFetch(`/skills/${id}`, { method: 'DELETE' });
      toast.success('Skill deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Skills</h1>
          <p className="text-sm text-stone-500 mt-1">Organize technical capabilities by category and proficiency.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptySkill); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading skills...</span>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200/70 text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-5 py-3">Skill</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Proficiency</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {skills.map((skill) => (
                <tr key={skill.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-3.5 font-medium text-stone-900">{skill.name}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                      {skill.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 w-52">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden">
                        <div className="h-full rounded-full bg-teal-600" style={{ width: `${skill.proficiency}%` }} />
                      </div>
                      <span className="text-xs font-mono text-stone-600 w-9">{skill.proficiency}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-stone-500">{skill.sort_order}</td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button onClick={() => { setEditing(skill); setForm(skill); setModalOpen(true); }} className="btn-secondary py-1 px-2.5 text-xs">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(skill.id)} className="btn-danger py-1 px-2.5">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Skill' : 'Add Skill'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Skill Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Category</label>
              <input className="input-field" list="skill-categories" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              <datalist id="skill-categories">
                <option value="Frontend" />
                <option value="Backend" />
                <option value="DevOps" />
                <option value="Design" />
                <option value="Database" />
              </datalist>
            </div>
            <div>
              <label className="label-text">Sort Order</label>
              <input type="number" className="input-field" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Proficiency ({form.proficiency}%)</label>
            <input type="range" min="1" max="100" className="w-full accent-teal-700" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-accent">{editing ? 'Update' : 'Add Skill'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
