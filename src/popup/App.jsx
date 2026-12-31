import { useEffect, useState } from 'react';
import { History, Settings, Sparkles, Loader2, PanelRightOpen } from 'lucide-react';
import {
  clearLastDraft,
  clearRecentLogs,
  getStorageState,
  markOnboardingSeen,
  saveGenerationState,
  saveLastDraft,
  saveLastView,
  saveSettings,
} from '../services/storage.js';
import { ATTENDANCE_TYPES, DEFAULT_PROFILE, MESSAGE_TYPES, STORAGE_KEYS } from '../types/index.js';
import { ATTENDANCE_OPTIONS, MONEV_HOST } from './constants.js';
import OnboardingView from './components/OnboardingView.jsx';
import SettingsView from './components/SettingsView.jsx';
import ResultCard from './components/ResultCard.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';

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

        const genState = state.generationState;
        if (genState?.status === 'generating') {
          setGenerating(true);
          setAttendanceType(genState.attendanceType || ATTENDANCE_TYPES.HADIR);
          setRawInput(genState.rawInput || '');
        } else if (genState?.status === 'error') {
          setAttendanceType(genState.attendanceType || ATTENDANCE_TYPES.HADIR);
          setRawInput(genState.rawInput || '');
          setError(genState.error || 'Gagal menghasilkan laporan.');
        }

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
    const handleStorageChanged = (changes, areaName) => {
      if (areaName !== 'local') return;

      if (changes[STORAGE_KEYS.GENERATION_STATE]) {
        const nextGen = changes[STORAGE_KEYS.GENERATION_STATE].newValue;
        if (nextGen?.status === 'generating') {
          setGenerating(true);
          setError('');
        } else if (nextGen?.status === 'done') {
          setGenerating(false);
          setError('');
        } else if (nextGen?.status === 'error') {
          setGenerating(false);
          setError(nextGen.error || 'Gagal menghasilkan laporan.');
        } else if (nextGen?.status === 'idle') {
          setGenerating(false);
          setError('');
        }
      }

      if (changes[STORAGE_KEYS.LAST_DRAFT]) {
        const nextDraft = changes[STORAGE_KEYS.LAST_DRAFT].newValue;
        if (nextDraft?.result) {
          setResult(nextDraft.result);
          setFillNotice(nextDraft.fillNotice || null);
        }
      }

      if (changes[STORAGE_KEYS.RECENT_LOGS]) {
        const nextLogs = changes[STORAGE_KEYS.RECENT_LOGS].newValue;
        if (Array.isArray(nextLogs)) {
          setRecentLogs(nextLogs);
        }
      }
    };

    chrome.tabs.onActivated.addListener(handleTabActivated);
    chrome.tabs.onUpdated.addListener(handleTabUpdated);
    chrome.storage.onChanged.addListener(handleStorageChanged);

    return () => {
      chrome.tabs.onActivated.removeListener(handleTabActivated);
      chrome.tabs.onUpdated.removeListener(handleTabUpdated);
      chrome.storage.onChanged.removeListener(handleStorageChanged);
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
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.START_GENERATE,
        payload: {
          rawInput: rawInput.trim(),
          attendanceType,
          tabId: activeTab?.id || null,
          isMonevTab,
        },
      });
    } catch (err) {
      setGenerating(false);
      setError(err?.message || 'Gagal memulai proses generate di background.');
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
    await Promise.all([
      clearLastDraft(),
      saveGenerationState({
        status: 'idle',
        attendanceType,
        rawInput: '',
        error: '',
        updatedAt: new Date().toISOString(),
      }),
    ]);
  }

  async function handleClearHistory() {
    await clearRecentLogs();
    setRecentLogs([]);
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
          <label className="block text-xs font-medium text-ink">
            {activeAttendanceMeta.inputLabel}
          </label>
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
