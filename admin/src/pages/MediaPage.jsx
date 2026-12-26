import React, { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check, Loader2, Image as ImageIcon } from 'lucide-react';
import { apiFetch, uploadImage } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function MediaPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const fileRef = useRef(null);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    apiFetch('/media')
      .then(setItems)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadImage(file, file.name);
      toast.success('Uploaded to Media Library.');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this image from disk and database?')) return;
    try {
      await apiFetch(`/media/${id}`, { method: 'DELETE' });
      toast.success('Media deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  function copyUrl(item) {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    toast.success('URL copied to clipboard.');
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Media Library</h1>
          <p className="text-sm text-stone-500 mt-1">Upload images directly via Multer to your custom CMS backend.</p>
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading media library...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center">
            <ImageIcon className="w-6 h-6" />
          </div>
          <p className="font-semibold text-stone-800">No uploaded images yet</p>
          <p className="text-sm text-stone-500">Click Upload Image to store assets on your backend server.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="card overflow-hidden flex flex-col">
              <div className="h-40 bg-stone-100">
                <img src={item.url} alt={item.alt_text || item.original_name} className="w-full h-full object-cover" />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                <p className="text-xs font-medium text-stone-900 truncate" title={item.original_name}>
                  {item.original_name}
                </p>
                <p className="text-[11px] text-stone-500">
                  {(item.size / 1024).toFixed(1)} KB · {item.mime_type.replace('image/', '').toUpperCase()}
                </p>
                <div className="flex gap-2 mt-auto pt-2">
                  <button onClick={() => copyUrl(item)} className="btn-secondary py-1 px-2.5 text-xs flex-1">
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy URL'}</span>
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="btn-danger py-1 px-2">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
