import { useState } from 'react';
import { Eye, EyeOff, ExternalLink, ArrowLeft, Save } from 'lucide-react';
import {
  AI_STUDIO_URL,
  DIVISION_PRESETS,
  ROLE_PRESETS,
  TONE_OPTIONS,
} from '../constants.js';

/**
 * Halaman Setup / Pengaturan API Key, Posisi/Divisi Magang, dan Gaya Bahasa.
 * @param {{
 *   initialApiKey: string,
 *   initialProfile: import('../../types/index.js').UserProfile,
 *   canGoBack: boolean,
 *   onBack: () => void,
 *   onSave: (data: { geminiApiKey: string, profile: import('../../types/index.js').UserProfile }) => Promise<void>
 * }} props
 */
export default function SettingsView({
  initialApiKey,
  initialProfile,
  canGoBack,
  onBack,
  onSave,
}) {
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [role, setRole] = useState(initialProfile.role || '');
  const [division, setDivision] = useState(initialProfile.division || '');
  const [tone, setTone] = useState(initialProfile.tone || 'semi-formal');
  const [customSystemInstruction, setCustomSystemInstruction] = useState(
    initialProfile.customSystemInstruction || ''
  );
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!apiKey.trim()) {
      setError('Gemini API Key wajib diisi.');
      return;
    }

    if (!role.trim()) {
      setError('Posisi / Role magang wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        geminiApiKey: apiKey.trim(),
        profile: {
          role: role.trim(),
          division: division.trim(),
          tone,
          customSystemInstruction: customSystemInstruction.trim(),
        },
      });
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div className="flex items-center gap-2">
          {canGoBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-md border border-hairline bg-surface p-1 text-ink-muted transition-colors hover:text-ink cursor-pointer"
              aria-label="Kembali"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          )}
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Pengaturan Profil & API
          </h2>
        </div>
        <a
          href={AI_STUDIO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
        >
          <span>Buat API Key</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {error && (
        <div className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger-ink">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-ink">
          Gemini API Key <span className="text-danger-ink">*</span>
        </label>
        <div className="relative mt-1.5">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            autoComplete="off"
            className="w-full rounded-lg border border-hairline bg-surface py-2 pl-3 pr-9 text-xs text-ink focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
            aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-1 text-[11px] text-ink-muted">
          Tersimpan lokal di browser Anda. Gratis lewat Google AI Studio.
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink">
          Posisi / Role Magang <span className="text-danger-ink">*</span>
        </label>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Misal: Full-Stack Web Developer"
          className="mt-1.5 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {ROLE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRole(preset)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                role === preset
                  ? 'border-accent bg-accent text-white'
                  : 'border-hairline bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink">
          Divisi <span className="font-normal text-ink-muted">(Opsional)</span>
        </label>
        <input
          type="text"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          placeholder="Misal: Engineering / IT"
          className="mt-1.5 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {DIVISION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDivision(preset)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                division === preset
                  ? 'border-accent bg-accent text-white'
                  : 'border-hairline bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-ink">Gaya Bahasa</span>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-tray p-1">
          {TONE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTone(opt.value)}
              className={`rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer ${
                tone === opt.value
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <div className="text-[11px] font-semibold">{opt.label}</div>
              <div className="text-[10px] text-ink-muted">{opt.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink">
          System Instruction Tambahan <span className="font-normal text-ink-muted">(Opsional)</span>
        </label>
        <textarea
          rows={3}
          value={customSystemInstruction}
          onChange={(e) => setCustomSystemInstruction(e.target.value)}
          placeholder="Tempel rules, konteks proyek, atau gaya bahasa dari chat LLM Anda sebelumnya..."
          className="mt-1.5 w-full resize-y rounded-lg border border-hairline bg-surface p-2.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none"
        />
        <p className="mt-1 text-[10px] text-ink-muted">
          Ditambahkan ke instruksi dasar; format JSON dan batas min. 100 karakter tetap aktif.
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
      </button>
    </form>
  );
}
