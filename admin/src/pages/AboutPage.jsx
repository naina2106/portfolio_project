import React, { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/ImageUploadField';

export default function AboutPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    apiFetch('/about')
      .then((data) =>
        setForm({
          ...data,
          social_links: {
            github: data.social_links?.github || '',
            linkedin: data.social_links?.linkedin || '',
            twitter: data.social_links?.twitter || '',
            website: data.social_links?.website || '',
          },
        })
      )
      .catch((err) => toast.error(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch('/about', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setForm(updated);
      toast.success('About profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <div className="flex items-center justify-center py-24 text-stone-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading profile...</span>
      </div>
    );
  }

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));
  const updateSocial = (key, val) =>
    setForm((prev) => ({ ...prev, social_links: { ...prev.social_links, [key]: val } }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">About Profile</h1>
          <p className="text-sm text-stone-500 mt-1">
            Powers your Hero section, About page, footer, and contact details.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-accent">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6 space-y-5">
          <h2 className="font-semibold text-stone-900">Identity & Story</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Full Name</label>
              <input className="input-field" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required />
            </div>
            <div>
              <label className="label-text">Subheadline / Role</label>
              <input className="input-field" value={form.subheadline} onChange={(e) => update('subheadline', e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label-text">Hero Headline</label>
            <input className="input-field" value={form.headline} onChange={(e) => update('headline', e.target.value)} required />
          </div>

          <div>
            <label className="label-text">Short Bio</label>
            <textarea rows={3} className="input-field" value={form.bio} onChange={(e) => update('bio', e.target.value)} required />
          </div>

          <div>
            <label className="label-text">Extended Bio (About Page)</label>
            <textarea rows={5} className="input-field" value={form.extended_bio} onChange={(e) => update('extended_bio', e.target.value)} />
          </div>

          <ImageUploadField
            label="Profile Avatar Image"
            value={form.avatar_url || ''}
            onChange={(url) => update('avatar_url', url)}
          />
        </div>

        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-stone-900">Key Metrics</h2>
            <div>
              <label className="label-text">Years Experience</label>
              <input type="number" className="input-field" value={form.years_experience} onChange={(e) => update('years_experience', Number(e.target.value))} />
            </div>
            <div>
              <label className="label-text">Projects Completed</label>
              <input type="number" className="input-field" value={form.projects_completed} onChange={(e) => update('projects_completed', Number(e.target.value))} />
            </div>
            <div>
              <label className="label-text">Happy Clients</label>
              <input type="number" className="input-field" value={form.happy_clients} onChange={(e) => update('happy_clients', Number(e.target.value))} />
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-stone-900">Contact & Links</h2>
            <div>
              <label className="label-text">Availability Badge</label>
              <input className="input-field" value={form.availability} onChange={(e) => update('availability', e.target.value)} />
            </div>
            <div>
              <label className="label-text">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => update('location', e.target.value)} />
            </div>
            <div>
              <label className="label-text">Email</label>
              <input type="email" className="input-field" value={form.email} onChange={(e) => update('email', e.target.value)} />
            </div>
            <div>
              <label className="label-text">GitHub URL</label>
              <input className="input-field" value={form.social_links?.github || ''} onChange={(e) => updateSocial('github', e.target.value)} />
            </div>
            <div>
              <label className="label-text">LinkedIn URL</label>
              <input className="input-field" value={form.social_links?.linkedin || ''} onChange={(e) => updateSocial('linkedin', e.target.value)} />
            </div>
            <div>
              <label className="label-text">Twitter / X URL</label>
              <input className="input-field" value={form.social_links?.twitter || ''} onChange={(e) => updateSocial('twitter', e.target.value)} />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
