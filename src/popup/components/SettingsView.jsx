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
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {canGoBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg p-1 text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              aria-label="Kembali"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <h2 className="text-sm font-bold text-slate-900">Pengaturan Profil & API</h2>
        </div>
        <a
          href={AI_STUDIO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
        >
          <span>Buat API Key</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Gemini API Key <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-1">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          Disimpan lokal di browser Anda. Gratis lewat Google AI Studio.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Posisi / Role Magang <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Misal: Full-Stack Web Developer"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {ROLE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRole(preset)}
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                role === preset
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300/80'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Divisi <span className="font-normal text-slate-400">(Opsional)</span>
        </label>
        <input
          type="text"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          placeholder="Misal: Engineering / IT"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {DIVISION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDivision(preset)}
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                division === preset
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300/80'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-700">Gaya Bahasa</span>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {TONE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTone(opt.value)}
              className={`rounded-lg border px-2 py-1.5 text-left transition cursor-pointer ${
                tone === opt.value
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-semibold">{opt.label}</div>
              <div className="text-[10px] text-slate-500">{opt.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          System Instruction Tambahan <span className="font-normal text-slate-400">(Opsional)</span>
        </label>
        <textarea
          rows={3}
          value={customSystemInstruction}
          onChange={(e) => setCustomSystemInstruction(e.target.value)}
          placeholder="Tempel rules, konteks proyek, atau gaya bahasa dari chat LLM Anda sebelumnya..."
          className="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <p className="mt-1 text-[10px] text-slate-500">
          Aturan dasar (format JSON &amp; min. 100 karakter) tetap aktif secara otomatis.
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
      </button>
    </form>
  );
}
