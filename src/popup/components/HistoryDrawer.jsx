import { ArrowLeft, Trash2 } from 'lucide-react';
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
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-md border border-hairline bg-surface p-1 text-ink-muted transition-colors hover:text-ink cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Riwayat Terakhir
          </h2>
        </div>
        {logs.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-danger-ink transition-colors hover:bg-danger-soft cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            <span>Hapus Semua</span>
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-hairline bg-surface p-6 text-center text-xs text-ink-muted">
          Belum ada riwayat laporan yang tersimpan.
        </div>
      ) : (
        <div className="divide-y divide-hairline overflow-hidden rounded-lg border border-hairline bg-surface">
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
                className="w-full p-3 text-left transition-colors hover:bg-canvas cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums text-ink">{log.date}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        isTidakHadir
                          ? 'bg-warn-soft text-warn-ink'
                          : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {isTidakHadir ? 'Tidak Hadir' : 'Hadir'}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-accent">Buka</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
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
