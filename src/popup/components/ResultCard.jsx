import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { REPORT_FIELDS } from '../constants.js';

/**
 * Kartu preview hasil generate AI lengkap dengan tombol Copy per bagian (fallback manual).
 * @param {{
 *   report: import('../../types/index.js').GeneratedReport,
 *   fillNotice?: { type: 'success' | 'warning', text: string } | null
 * }} props
 */
export default function ResultCard({ report, fillNotice }) {
  const [copiedKey, setCopiedKey] = useState('');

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
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3">
      {fillNotice && (
        <div
          className={`rounded-lg px-2.5 py-2 text-[11px] font-medium ${
            fillNotice.type === 'success'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {fillNotice.text}
        </div>
      )}

      {REPORT_FIELDS.map(({ key, label }) => {
        const value = report[key] || '';
        const isCopied = copiedKey === key;

        return (
          <div key={key} className="rounded-lg border border-slate-100 bg-slate-50/80 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700">{label}</span>
              <button
                type="button"
                onClick={() => handleCopy(key, value)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-blue-600 hover:bg-blue-50 cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span className="text-emerald-700">Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-800">
              {value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
