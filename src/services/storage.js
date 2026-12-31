import {
  DEFAULT_PROFILE,
  MAX_RECENT_LOGS,
  STORAGE_KEYS,
} from '../types/index.js';

/**
 * Membaca seluruh state ekstensi dari `chrome.storage.local` dengan nilai default aman.
 * @returns {Promise<import('../types/index.js').StorageSchema>}
 */
export async function getStorageState() {
  const data = await chrome.storage.local.get([
    STORAGE_KEYS.GEMINI_API_KEY,
    STORAGE_KEYS.PROFILE,
    STORAGE_KEYS.RECENT_LOGS,
    STORAGE_KEYS.HAS_SEEN_ONBOARDING,
    STORAGE_KEYS.LAST_DRAFT,
    STORAGE_KEYS.GENERATION_STATE,
    STORAGE_KEYS.LAST_VIEW,
  ]);

  const rawProfile = data[STORAGE_KEYS.PROFILE];
  /** @type {import('../types/index.js').UserProfile} */
  const profile = {
    role: typeof rawProfile?.role === 'string' ? rawProfile.role : DEFAULT_PROFILE.role,
    division: typeof rawProfile?.division === 'string' ? rawProfile.division : DEFAULT_PROFILE.division,
    tone: rawProfile?.tone || DEFAULT_PROFILE.tone,
    customSystemInstruction: typeof rawProfile?.customSystemInstruction === 'string'
      ? rawProfile.customSystemInstruction
      : DEFAULT_PROFILE.customSystemInstruction,
  };

  const recentLogs = Array.isArray(data[STORAGE_KEYS.RECENT_LOGS])
    ? data[STORAGE_KEYS.RECENT_LOGS].slice(0, MAX_RECENT_LOGS)
    : [];

  return {
    geminiApiKey: typeof data[STORAGE_KEYS.GEMINI_API_KEY] === 'string'
      ? data[STORAGE_KEYS.GEMINI_API_KEY]
      : '',
    profile,
    recentLogs,
    hasSeenOnboarding: Boolean(data[STORAGE_KEYS.HAS_SEEN_ONBOARDING]),
    lastDraft: data[STORAGE_KEYS.LAST_DRAFT] || null,
    generationState: data[STORAGE_KEYS.GENERATION_STATE] || null,
    lastView: typeof data[STORAGE_KEYS.LAST_VIEW] === 'string' ? data[STORAGE_KEYS.LAST_VIEW] : '',
  };
}

/**
 * Menyimpan konfigurasi API key dan profil pengguna ke `chrome.storage.local`.
 * @param {{ geminiApiKey: string, profile: import('../types/index.js').UserProfile, hasSeenOnboarding?: boolean }} params
 * @returns {Promise<void>}
 */
export async function saveSettings({ geminiApiKey, profile, hasSeenOnboarding }) {
  /** @type {Record<string, unknown>} */
  const payload = {
    [STORAGE_KEYS.GEMINI_API_KEY]: geminiApiKey.trim(),
    [STORAGE_KEYS.PROFILE]: {
      role: profile.role.trim(),
      division: (profile.division || '').trim(),
      tone: profile.tone || DEFAULT_PROFILE.tone,
      customSystemInstruction: (profile.customSystemInstruction || '').trim(),
    },
  };

  if (typeof hasSeenOnboarding === 'boolean') {
    payload[STORAGE_KEYS.HAS_SEEN_ONBOARDING] = hasSeenOnboarding;
  }

  await chrome.storage.local.set(payload);
}

/**
 * Menandai bahwa pengguna sudah melihat layar onboarding awal.
 * @returns {Promise<void>}
 */
export async function markOnboardingSeen() {
  await chrome.storage.local.set({
    [STORAGE_KEYS.HAS_SEEN_ONBOARDING]: true,
  });
}

/**
 * Menambahkan entri log baru ke daftar riwayat (disimpan paling depan, maks. 5 entri).
 * @param {Omit<import('../types/index.js').LogEntry, 'id' | 'date'> & { id?: string, date?: string }} entry
 * @returns {Promise<import('../types/index.js').LogEntry[]>}
 */
export async function appendRecentLog(entry) {
  const { recentLogs } = await getStorageState();

  /** @type {import('../types/index.js').LogEntry} */
  const newEntry = {
    id: entry.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: entry.date || new Date().toISOString().slice(0, 10),
    attendanceType: entry.attendanceType || 'hadir',
    rawInput: entry.rawInput,
    uraianAktivitas: entry.uraianAktivitas || '',
    pembelajaran: entry.pembelajaran || '',
    kendala: entry.kendala || '',
    keterangan: entry.keterangan || '',
  };

  const updated = [newEntry, ...recentLogs].slice(0, MAX_RECENT_LOGS);
  await chrome.storage.local.set({
    [STORAGE_KEYS.RECENT_LOGS]: updated,
  });

  return updated;
}

/**
 * Menghapus seluruh riwayat generate lokal.
 * @returns {Promise<void>}
 */
export async function clearRecentLogs() {
  await chrome.storage.local.set({
    [STORAGE_KEYS.RECENT_LOGS]: [],
  });
}

/**
 * Menyimpan hasil generate terakhir agar tetap tampil saat Popup dibuka ulang.
 * @param {import('../types/index.js').LastDraft} draft
 * @returns {Promise<void>}
 */
export async function saveLastDraft(draft) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.LAST_DRAFT]: draft,
  });
}

/**
 * Menghapus draft hasil terakhir.
 * @returns {Promise<void>}
 */
export async function clearLastDraft() {
  await chrome.storage.local.remove(STORAGE_KEYS.LAST_DRAFT);
}

/**
 * Menyimpan nama halaman terakhir yang dibuka pengguna.
 * @param {string} view
 * @returns {Promise<void>}
 */
export async function saveLastView(view) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.LAST_VIEW]: view,
  });
}

/**
 * Menyimpan status proses generate di background agar bertahan saat popup ditutup.
 * @param {import('../types/index.js').GenerationState} state
 * @returns {Promise<void>}
 */
export async function saveGenerationState(state) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.GENERATION_STATE]: state,
  });
}
