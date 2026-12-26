import { useRef, useState, type ChangeEvent } from 'react';
import { FileText, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';

interface MediaUploadFieldProps {
  label: string;
  target: 'profile' | 'cover' | 'project' | 'certificate' | 'resume';
  value: string;
  onChange: (nextUrl: string) => void;
  accept: string;
  hint?: string;
  allowUrlInput?: boolean;
  previewShape?: 'square' | 'wide' | 'circle' | 'document';
}

export function MediaUploadField({
  label,
  target,
  value,
  onChange,
  accept,
  hint,
  allowUrlInput = true,
  previewShape = 'wide',
}: MediaUploadFieldProps) {
  const { uploadMedia, deleteMedia } = usePortfolio();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPdf = value.toLowerCase().includes('.pdf') || value.startsWith('data:application/pdf');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    const res = await uploadMedia(file, target);
    setUploading(false);
    e.target.value = '';
    if (!res.ok || !res.url) {
      setError(res.error || 'Upload failed.');
      return;
    }
    onChange(res.url);
  };

  const handleRemove = async () => {
    setError(null);
    const previous = value;
    onChange('');
    if (previous) {
      await deleteMedia(previous);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">
          {label}
        </label>
        {hint && <span className="text-[11px] text-[var(--text-muted)]">{hint}</span>}
      </div>

      <div className="rounded-2xl p-4 bg-slate-500/[0.06] dark:bg-white/[0.03] border border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Preview Box */}
          <div
            className={`shrink-0 overflow-hidden bg-slate-950/80 border border-[var(--border-subtle)] flex items-center justify-center ${
              previewShape === 'circle'
                ? 'w-20 h-20 rounded-full'
                : previewShape === 'square'
                  ? 'w-24 h-24 rounded-2xl'
                  : previewShape === 'document'
                    ? 'w-20 h-20 rounded-2xl'
                    : 'w-full sm:w-40 aspect-[16/10] rounded-xl'
            }`}
          >
            {value ? (
              isPdf ? (
                <div className="flex flex-col items-center gap-1 text-center p-2">
                  <FileText className="w-7 h-7 text-[var(--accent-cyan)]" />
                  <span className="font-mono text-[10px] text-slate-300">PDF</span>
                </div>
              ) : (
                <img src={value} alt={label} className="w-full h-full object-cover" />
              )
            ) : (
              <div className="flex flex-col items-center gap-1 text-[var(--text-muted)] p-2">
                {target === 'resume' ? (
                  <FileText className="w-6 h-6 opacity-60" />
                ) : (
                  <ImageIcon className="w-6 h-6 opacity-60" />
                )}
                <span className="font-mono text-[10px]">No file</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold btn-primary-gradient disabled:opacity-60 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>{value ? 'Replace File' : 'Upload File'}</span>
                  </>
                )}
              </button>

              {value && (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-pill text-rose-600 dark:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            {allowUrlInput && (
              <input
                type="text"
                value={value}
                onChange={(e) => {
                  setError(null);
                  onChange(e.target.value);
                }}
                placeholder="Or paste an external image / PDF URL..."
                className="w-full rounded-xl px-3 py-2 text-xs font-mono bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            )}
          </div>
        </div>

        {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      </div>
    </div>
  );
}
