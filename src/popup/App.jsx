import { useEffect, useState } from 'react';
import { History, Settings, Sparkles, Loader2, PanelRightOpen } from 'lucide-react';
import {
  appendRecentLog,
  clearLastDraft,
  clearRecentLogs,
  getStorageState,
  markOnboardingSeen,
  saveLastDraft,
  saveLastView,
  saveSettings,
} from '../services/storage.js';
import { generateMonevReport } from '../services/gemini.js';
import { ATTENDANCE_TYPES, DEFAULT_PROFILE, MESSAGE_TYPES } from '../types/index.js';
import { ATTENDANCE_OPTIONS, MONEV_HOST } from './constants.js';
import OnboardingView from './components/OnboardingView.jsx';
import SettingsView from './components/SettingsView.jsx';
import ResultCard from './components/ResultCard.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';

/**
 * Mengirim pesan pengisian form ke content script. Jika tab belum memiliki content script
 * (mis. dibuka sebelum ekstensi di-reload), suntikkan otomatis via `chrome.scripting` lalu coba lagi.
 * @param {number} tabId
 * @param {import('../types/index.js').GeneratedReport} payload
 * @returns {Promise<import('../types/index.js').FillFormResponse>}
 */
async function sendFillMessage(tabId, payload) {
  const message = { type: MESSAGE_TYPES.FILL_MONEV_FORM, payload };

  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    const contentFiles = chrome.runtime.getManifest().content_scripts?.[0]?.js || [];
    if (contentFiles.length === 0) {
      return {
        ok: false,
        reason: 'UNKNOWN_ERROR',
        message: 'Content script tidak terdaftar di manifest. Gunakan tombol Copy manual.',
      };
    }

    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: contentFiles,
      });
      await new Promise((r) => setTimeout(r, 80));
      return await chrome.tabs.sendMessage(tabId, message);
    } catch (err) {
      return {
        ok: false,
        reason: 'UNKNOWN_ERROR',
        message: `Halaman Monev belum siap menerima pesan (${err?.message || 'coba refresh halaman'}). Gunakan tombol Copy manual di bawah.`,
      };
    }
  }
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('generator');
  const [apiKey, setApiKey] = useState('');
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [recentLogs, setRecentLogs] = useState([]);

  const [activeTab, setActiveTab] = useState(/** @type {chrome.tabs.Tab | null} */ (null));
  const [isMonevTab, setIsMonevTab] = useState(false);

  const [attendanceType, setAttendanceType] = useState(ATTENDANCE_TYPES.HADIR);
  const [rawInput, setRawInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(/** @type {import('../types/index.js').GeneratedReport | null} */ (null));
  const [fillNotice, setFillNotice] = useState(null);

  const isSidePanel = new URLSearchParams(window.location.search).get('mode') === 'sidepanel';

  const activeAttendanceMeta = ATTENDANCE_OPTIONS.find((o) => o.value === attendanceType)
    || ATTENDANCE_OPTIONS[0];

  const VALID_VIEWS = new Set(['onboarding', 'settings', 'generator', 'history']);

  function navigateTo(nextView) {
    setView(nextView);
    saveLastView(nextView).catch(() => {});
  }

  useEffect(() => {
    async function syncActiveTab() {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setActiveTab(currentTab || null);
      setIsMonevTab(Boolean(currentTab?.url && currentTab.url.includes(MONEV_HOST)));
    }

    async function init() {
      try {
        const [state] = await Promise.all([
          getStorageState(),
          syncActiveTab(),
        ]);

        setApiKey(state.geminiApiKey);
        setProfile(state.profile);
        setRecentLogs(state.recentLogs);

        if (state.lastDraft?.result) {
          setAttendanceType(state.lastDraft.attendanceType || ATTENDANCE_TYPES.HADIR);
          setRawInput(state.lastDraft.rawInput || '');
          setResult(state.lastDraft.result);
          setFillNotice(state.lastDraft.fillNotice || null);
        }

        if (!state.geminiApiKey) {
          setView(state.hasSeenOnboarding || state.lastView === 'settings' ? 'settings' : 'onboarding');
        } else if (VALID_VIEWS.has(state.lastView) && state.lastView !== 'onboarding') {
          setView(state.lastView);
        } else {
          setView('generator');
        }
      } finally {
        setLoading(false);
      }
    }

    init();

    const handleTabActivated = () => {
      syncActiveTab();
    };
    const handleTabUpdated = (_tabId, changeInfo, tab) => {
      if (tab.active && (changeInfo.url || changeInfo.status === 'complete')) {
        syncActiveTab();
      }
    };

    chrome.tabs.onActivated.addListener(handleTabActivated);
    chrome.tabs.onUpdated.addListener(handleTabUpdated);

    return () => {
      chrome.tabs.onActivated.removeListener(handleTabActivated);
      chrome.tabs.onUpdated.removeListener(handleTabUpdated);
    };
  }, []);

  async function handleStartOnboarding() {
    await markOnboardingSeen();
    navigateTo('settings');
  }

  async function handleSaveSettings(data) {
    await saveSettings({ ...data, hasSeenOnboarding: true });
    setApiKey(data.geminiApiKey);
    setProfile(data.profile);
    setError('');
    navigateTo('generator');
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError('');
    setFillNotice(null);

    if (!rawInput.trim()) {
      setError('Tuliskan catatan singkat terlebih dahulu.');
      return;
    }

    setGenerating(true);
    try {
      const generated = await generateMonevReport({
        apiKey,
        rawInput,
        attendanceType,
        profile,
        recentLogs,
      });

      setResult(generated);

      const updatedLogs = await appendRecentLog({
        attendanceType,
        rawInput: rawInput.trim(),
        uraianAktivitas: generated.uraian_aktivitas || '',
        pembelajaran: generated.pembelajaran || '',
        kendala: generated.kendala || '',
        keterangan: generated.keterangan || '',
      });
      setRecentLogs(updatedLogs);

      let notice;
      if (isMonevTab && activeTab?.id) {
        const response = await sendFillMessage(activeTab.id, generated);
        notice = response?.ok
          ? {
              type: 'success',
              text: response.message || 'Form berhasil diisi! Silakan cek ulang dan klik Submit di halaman Monev.',
            }
          : {
              type: 'warning',
              text: response?.message || 'Form tidak ditemukan di halaman ini. Gunakan tombol Copy manual di bawah.',
            };
      } else {
        notice = {
          type: 'warning',
          text: 'Tab aktif bukan halaman Monev. Gunakan tombol Copy di bawah untuk menempel manual.',
        };
      }

      setFillNotice(notice);
      await saveLastDraft({
        attendanceType,
        rawInput: rawInput.trim(),
        result: generated,
        fillNotice: notice,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err?.message || 'Gagal menghasilkan laporan.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSelectHistoryLog(log) {
    const type = log.attendanceType || ATTENDANCE_TYPES.HADIR;
    const restoredResult = type === ATTENDANCE_TYPES.TIDAK_HADIR
      ? { attendanceType: type, keterangan: log.keterangan || '' }
      : {
          attendanceType: type,
          uraian_aktivitas: log.uraianAktivitas || '',
          pembelajaran: log.pembelajaran || '',
          kendala: log.kendala || '',
        };
    const notice = {
      type: 'warning',
      text: `Menampilkan riwayat tanggal ${log.date}. Klik Copy pada tiap bagian jika ingin menyalin ulang.`,
    };

    setAttendanceType(type);
    setRawInput(log.rawInput || '');
    setResult(restoredResult);
    setFillNotice(notice);
    await saveLastDraft({
      attendanceType: type,
      rawInput: log.rawInput || '',
      result: restoredResult,
      fillNotice: notice,
      updatedAt: new Date().toISOString(),
    });
    navigateTo('generator');
  }

  async function handleResetDraft() {
    setRawInput('');
    setResult(null);
    setFillNotice(null);
    setError('');
    await clearLastDraft();
  }

  async function handleOpenSidePanel() {
    if (!chrome.sidePanel?.open) return;
    try {
      let windowId = activeTab?.windowId;
      if (!windowId) {
        const currentWin = await chrome.windows.getCurrent();
        windowId = currentWin?.id;
      }
      if (windowId) {
        await chrome.sidePanel.open({ windowId });
        window.close();
      }
    } catch {
      // Abaikan jika browser menolak membuka sidePanel
    }
  }

  async function handleClearHistory() {
    await clearRecentLogs();
    setRecentLogs([]);
  }

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center text-xs text-ink-muted">
        Memuat...
      </div>
    );
  }

  if (view === 'onboarding') {
    return <OnboardingView onStart={handleStartOnboarding} />;
  }

  if (view === 'settings') {
    return (
      <SettingsView
        initialApiKey={apiKey}
        initialProfile={profile}
        canGoBack={Boolean(apiKey)}
        onBack={() => navigateTo('generator')}
        onSave={handleSaveSettings}
      />
    );
  }

  if (view === 'history') {
    return (
      <HistoryDrawer
        logs={recentLogs}
        onBack={() => navigateTo('generator')}
        onSelectLog={handleSelectHistoryLog}
        onClear={handleClearHistory}
      />
    );
  }

  const profileSummary = [profile.role || 'Peserta Magang', profile.division]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex flex-col gap-3.5 p-4">
      <header className="flex items-start justify-between gap-2 border-b border-hairline pb-3">
        <div className="min-w-0">
          <h1 className="text-sm font-semibold tracking-tight text-ink">
            Monev AI Assistant
          </h1>
          <p className="truncate text-[11px] text-ink-muted" title={profileSummary}>
            {profileSummary}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!isSidePanel && (
            <button
              type="button"
              onClick={handleOpenSidePanel}
              className="rounded-md border border-hairline bg-surface p-1.5 text-ink-muted transition-colors hover:text-ink cursor-pointer"
              title="Buka di Side Panel (tetap terbuka saat klik luar)"
              aria-label="Buka di Side Panel"
            >
              <PanelRightOpen className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('history')}
            className="rounded-md border border-hairline bg-surface p-1.5 text-ink-muted transition-colors hover:text-ink cursor-pointer"
            title="Riwayat Terakhir"
            aria-label="Riwayat Terakhir"
          >
            <History className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigateTo('settings')}
            className="rounded-md border border-hairline bg-surface p-1.5 text-ink-muted transition-colors hover:text-ink cursor-pointer"
            title="Pengaturan"
            aria-label="Pengaturan"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div
        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
          isMonevTab
            ? 'border-hairline bg-accent-soft text-accent'
            : 'border-warn-border bg-warn-soft text-warn-ink'
        }`}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            isMonevTab ? 'bg-accent' : 'bg-amber-500'
          }`}
        />
        <span>
          {isMonevTab
            ? 'Terhubung ke halaman Monev'
            : 'Buka halaman Monev untuk auto-fill, atau salin manual'}
        </span>
      </div>

      <form onSubmit={handleGenerate} className="space-y-3">
        <div>
          <span className="block text-xs font-medium text-ink">Jenis Kehadiran</span>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-tray p-1">
            {ATTENDANCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAttendanceType(opt.value)}
                className={`rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                  attendanceType === opt.value
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                <div className="mt-0.5 text-[10px] text-ink-muted">{opt.hint}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-ink">
              {activeAttendanceMeta.inputLabel}
            </label>
            <span className="text-[10px] tabular-nums text-ink-muted">Min. 100 kar/kolom</span>
          </div>
          <textarea
            rows={4}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={activeAttendanceMeta.placeholder}
            className="mt-1.5 w-full resize-none rounded-lg border border-hairline bg-surface p-2.5 text-xs leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger-ink">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={generating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
        >
          {generating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Menyusun Laporan...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isMonevTab ? 'Generate dan Isi Form' : 'Generate Laporan'}</span>
            </>
          )}
        </button>
      </form>

      {result && <ResultCard report={result} fillNotice={fillNotice} onReset={handleResetDraft} />}
    </div>
  );
}
