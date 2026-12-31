import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { ATTENDANCE_TYPES, MIN_FIELD_LENGTH } from '../../types/index.js';
import { FIELDS_BY_ATTENDANCE_UI } from '../constants.js';

/**
 * Kartu preview hasil generate AI bergaya spec-sheet dengan garis pemisah tipis,
 * indikator panjang karakter (tabular-nums), dan tombol Copy per bagian.
 * @param {{
 *   report: import('../../types/index.js').GeneratedReport,
 *   fillNotice?: { type: 'success' | 'warning', text: string } | null,
 *   onReset?: () => void
 * }} props
 */
export default function ResultCard({ report, fillNotice, onReset }) {
  const [copiedKey, setCopiedKey] = useState('');
  const fields = FIELDS_BY_ATTENDANCE_UI[report.attendanceType || ATTENDANCE_TYPES.HADIR]
    || FIELDS_BY_ATTENDANCE_UI[ATTENDANCE_TYPES.HADIR];

  async function handleCopy(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1500);
    } catch {
      // Clipboard API dapat diblokir di beberapa konteks non-fokus
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-hairline bg-surface">
      {fillNotice && (
        <div
          className={`border-b px-3 py-2 text-[11px] font-medium leading-snug ${
            fillNotice.type === 'success'
              ? 'border-hairline bg-accent-soft text-accent'
              : 'border-warn-border bg-warn-soft text-warn-ink'
          }`}
        >
          {fillNotice.text}
        </div>
      )}

      <div className="divide-y divide-hairline">
        {fields.map(({ key, label }) => {
          const value = report[key] || '';
          const isCopied = copiedKey === key;
          const meetsMinLength = value.length >= MIN_FIELD_LENGTH;

          return (
            <div key={key} className="p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-ink">{label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                      meetsMinLength
                        ? 'bg-accent-soft text-accent'
                        : 'bg-warn-soft text-warn-ink'
                    }`}
                  >
                    {value.length} kar{meetsMinLength ? '' : ` (<${MIN_FIELD_LENGTH})`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(key, value)}
                  className="inline-flex items-center gap-1 rounded border border-hairline bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink transition-colors hover:bg-tray cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3 text-accent" />
                      <span className="text-accent">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-ink-muted" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink/90">
                {value}
              </p>
            </div>
          );
        })}
      </div>

      {onReset && (
        <div className="border-t border-hairline bg-canvas px-3 py-2">
          <button
            type="button"
            onClick={onReset}
            className="flex w-full items-center justify-center gap-1.5 rounded-md py-1 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Buat Baru / Bersihkan Hasil</span>
          </button>
        </div>
      )}
    </div>
  );
}
