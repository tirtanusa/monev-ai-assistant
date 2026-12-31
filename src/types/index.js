/**
 * @typedef {'formal' | 'semi-formal' | 'ringkas'} ToneStyle
 */

/**
 * @typedef {'hadir' | 'tidak_hadir'} AttendanceType
 */

/**
 * @typedef {Object} UserProfile
 * @property {string} role - Posisi/peran magang (mis. "Full-Stack Web Developer")
 * @property {string} [division] - Divisi magang opsional (mis. "Engineering / IT")
 * @property {ToneStyle} tone - Gaya bahasa penulisan laporan
 * @property {string} [customSystemInstruction] - Aturan/konteks tambahan dari pengguna
 */

/**
 * @typedef {Object} GeneratedReport
 * @property {AttendanceType} attendanceType - Jenis kehadiran
 * @property {string} [uraian_aktivitas] - Uraian pekerjaan harian (khusus hadir)
 * @property {string} [pembelajaran] - Pembelajaran yang diperoleh (khusus hadir)
 * @property {string} [kendala] - Kendala yang dialami (khusus hadir)
 * @property {string} [keterangan] - Alasan ketidakhadiran (khusus tidak_hadir)
 */

/**
 * @typedef {Object} LogEntry
 * @property {string} id - ID unik entri log
 * @property {string} date - Tanggal ISO (YYYY-MM-DD)
 * @property {AttendanceType} attendanceType - Jenis kehadiran
 * @property {string} rawInput - Catatan singkat asli dari pengguna
 * @property {string} [uraianAktivitas] - Hasil rumusan uraian aktivitas
 * @property {string} [pembelajaran] - Hasil rumusan pembelajaran
 * @property {string} [kendala] - Hasil rumusan kendala
 * @property {string} [keterangan] - Hasil rumusan keterangan tidak hadir
 */

/**
 * @typedef {Object} LastDraft
 * @property {AttendanceType} attendanceType
 * @property {string} rawInput
 * @property {GeneratedReport | null} result
 * @property {{ type: 'success' | 'warning', text: string } | null} fillNotice
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} GenerationState
 * @property {'idle' | 'generating' | 'done' | 'error'} status
 * @property {AttendanceType} attendanceType
 * @property {string} rawInput
 * @property {string} [error]
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} StorageSchema
 * @property {string} geminiApiKey - Gemini API Key milik pengguna (BYOK)
 * @property {UserProfile} profile - Profil magang pengguna
 * @property {LogEntry[]} recentLogs - Maksimal 5 riwayat generate terakhir
 * @property {boolean} hasSeenOnboarding - Penanda apakah layar intro sudah dilewati
 * @property {LastDraft | null} lastDraft - Hasil generate terakhir agar tidak hilang saat popup tertutup
 * @property {GenerationState | null} generationState - Status proses generate di background
 * @property {string} [lastView] - Halaman terakhir yang dibuka pengguna
 */

/**
 * @typedef {'PING' | 'FILL_MONEV_FORM' | 'START_GENERATE'} MessageType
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
export const MIN_FIELD_LENGTH = 100;

export const ATTENDANCE_TYPES = Object.freeze({
  HADIR: 'hadir',
  TIDAK_HADIR: 'tidak_hadir',
});

export const STORAGE_KEYS = Object.freeze({
  GEMINI_API_KEY: 'geminiApiKey',
  PROFILE: 'profile',
  RECENT_LOGS: 'recentLogs',
  HAS_SEEN_ONBOARDING: 'hasSeenOnboarding',
  LAST_DRAFT: 'lastDraft',
  GENERATION_STATE: 'generationState',
  LAST_VIEW: 'lastView',
});

/** @type {UserProfile} */
export const DEFAULT_PROFILE = Object.freeze({
  role: '',
  division: '',
  tone: 'semi-formal',
  customSystemInstruction: '',
});

export const MESSAGE_TYPES = Object.freeze({
  PING: 'PING',
  FILL_MONEV_FORM: 'FILL_MONEV_FORM',
  START_GENERATE: 'START_GENERATE',
});
