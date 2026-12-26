import React, { useRef, useState } from 'react';
import { Upload, Loader2, X } from 'lucide-react';
import { uploadImage } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function ImageUploadField({ label = 'Image URL', value = '', onChange, placeholder = 'https://... or upload a file' }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const toast = useToast();

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadImage(file, file.name);
      onChange(uploaded.url);
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <label className="label-text">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          className="input-field"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-secondary shrink-0"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Uploading' : 'Upload'}</span>
        </button>
      </div>
      {value && (
        <div className="relative inline-block mt-1">
          <img
            src={value}
            alt="Preview"
            className="h-20 w-36 rounded-lg object-cover border border-stone-200 bg-stone-50"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute -top-2 -right-2 rounded-full bg-stone-900 p-1 text-white shadow hover:bg-red-600 transition"
            title="Clear image"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
