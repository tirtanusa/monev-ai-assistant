import { ArrowLeft, Trash2, FileText } from 'lucide-react';
import { ATTENDANCE_TYPES } from '../../types/index.js';

/**
 * Tampilan riwayat 3–5 hasil generate terakhir dari chrome.storage.local.
 * @param {{
 *   logs: import('../../types/index.js').LogEntry[],
 *   onBack: () => void,
 *   onSelectLog: (log: import('../../types/index.js').LogEntry) => void,
 *   onClear: () => Promise<void>
 * }} props
 */
export default function HistoryDrawer({ logs, onBack, onSelectLog, onClear }) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg p-1 text-slate-600 hover:bg-slate-200/70 cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h2 className="text-sm font-bold text-slate-900">Riwayat Terakhir</h2>
        </div>
        {logs.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            <span>Hapus Semua</span>
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          Belum ada riwayat laporan yang tersimpan.
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const isTidakHadir = log.attendanceType === ATTENDANCE_TYPES.TIDAK_HADIR;
            const summary = isTidakHadir
              ? (log.keterangan || log.rawInput)
              : (log.uraianAktivitas || log.rawInput);

            return (
              <button
                key={log.id}
                type="button"
                onClick={() => onSelectLog(log)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <FileText className="h-3 w-3 text-blue-600" />
                      <span>{log.date}</span>
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                        isTidakHadir
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {isTidakHadir ? 'Tidak Hadir' : 'Hadir'}
                    </span>
                  </div>
                  <span className="text-blue-600">Buka Preview →</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-700">
                  {summary}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
