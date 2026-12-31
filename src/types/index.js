/**
 * @typedef {'formal' | 'semi-formal' | 'ringkas'} ToneStyle
 */

/**
 * @typedef {Object} UserProfile
 * @property {string} role - Posisi/peran magang (mis. "Full-Stack Web Developer")
 * @property {string} [division] - Divisi magang opsional (mis. "Engineering / IT")
 * @property {ToneStyle} tone - Gaya bahasa penulisan laporan
 */

/**
 * @typedef {Object} GeneratedReport
 * @property {string} uraian_aktivitas - Uraian pekerjaan harian
 * @property {string} pembelajaran - Pembelajaran yang diperoleh
 * @property {string} kendala - Kendala yang dialami
 */

/**
 * @typedef {Object} LogEntry
 * @property {string} id - ID unik entri log
 * @property {string} date - Tanggal ISO (YYYY-MM-DD)
 * @property {string} rawInput - Catatan singkat asli dari pengguna
 * @property {string} uraianAktivitas - Hasil rumusan uraian aktivitas
 * @property {string} pembelajaran - Hasil rumusan pembelajaran
 * @property {string} kendala - Hasil rumusan kendala
 */

/**
 * @typedef {Object} StorageSchema
 * @property {string} geminiApiKey - Gemini API Key milik pengguna (BYOK)
 * @property {UserProfile} profile - Profil magang pengguna
 * @property {LogEntry[]} recentLogs - Maksimal 5 riwayat generate terakhir
 * @property {boolean} hasSeenOnboarding - Penanda apakah layar intro sudah dilewati
 */

/**
 * @typedef {'PING' | 'FILL_MONEV_FORM'} MessageType
 */

/**
 * @typedef {Object} FillFormMessage
 * @property {'FILL_MONEV_FORM'} type
 * @property {GeneratedReport} payload
 */

/**
 * @typedef {'FORM_NOT_FOUND' | 'PARTIAL_FILL' | 'UNKNOWN_ERROR'} FillErrorReason
 */

/**
 * @typedef {Object} FillFormResponse
 * @property {boolean} ok
 * @property {FillErrorReason} [reason]
 * @property {string} [message]
 * @property {string[]} [filledFields]
 */

export const MAX_RECENT_LOGS = 5;

export const STORAGE_KEYS = Object.freeze({
  GEMINI_API_KEY: 'geminiApiKey',
  PROFILE: 'profile',
  RECENT_LOGS: 'recentLogs',
  HAS_SEEN_ONBOARDING: 'hasSeenOnboarding',
});

/** @type {UserProfile} */
export const DEFAULT_PROFILE = Object.freeze({
  role: '',
  division: '',
  tone: 'semi-formal',
});

export const MESSAGE_TYPES = Object.freeze({
  PING: 'PING',
  FILL_MONEV_FORM: 'FILL_MONEV_FORM',
});
