// ============================================================
// FILE UPLOAD DROPZONE COMPONENT
// Supports:
// - Drag-and-drop or click-to-browse file selection
// - Enforces image MIME types (JPEG, PNG, WebP)
// - Enforces max file size (5MB)
// - Live image thumbnail preview with "Remove" action
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useRef, useState } from 'react';
import { Upload, X, RefreshCw } from 'lucide-react';

export const FileUploadDropzone = ({
  label = 'Upload Image',
  file,
  onFileSelect,
  onFileRemove,
  previewUrl,
  aspectRatio = 'aspect-video', // aspect-square | aspect-video
  helper = 'PNG, JPG or WebP up to 5MB',
}) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');

  const validateAndSelect = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(selectedFile.type)) {
      setError('Only JPG, PNG, and WebP images are supported.');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be 5MB or less.');
      return;
    }

    onFileSelect(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelect(e.dataTransfer.files[0]);
    }
  };

  const localPreview = file ? URL.createObjectURL(file) : previewUrl;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
        {label}
      </label>

      {localPreview ? (
        <div className={`relative rounded-md overflow-hidden border border-slate-200 bg-slate-50 ${aspectRatio} max-h-56 w-full group`}>
          <img
            src={localPreview}
            alt="Upload preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-slate-900 rounded text-xs font-semibold shadow hover:bg-slate-100"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Change
            </button>
            <button
              type="button"
              onClick={() => {
                onFileRemove();
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 text-white rounded text-xs font-semibold shadow hover:bg-rose-700"
            >
              <X className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]'
              : 'border-slate-300 hover:border-indigo-500 bg-slate-50/50 hover:bg-white'
          }`}
        >
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-md flex items-center justify-center mx-auto mb-2 border border-indigo-100">
            <Upload className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-xs font-semibold text-slate-700">
            Click to upload or drag and drop
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{helper}</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          if (e.target.files?.[0]) validateAndSelect(e.target.files[0]);
        }}
        className="hidden"
      />

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
};

export default FileUploadDropzone;
