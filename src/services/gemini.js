import { ATTENDANCE_TYPES, MIN_FIELD_LENGTH } from '../types/index.js';

const GEMINI_MODEL = 'gemini-helium';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const TONE_GUIDANCE = Object.freeze({
  formal: 'Gunakan bahasa Indonesia baku, formal, dan profesional.',
  'semi-formal': 'Gunakan bahasa Indonesia yang rapi, natural, komunikatif, dan tetap profesional.',
  ringkas: 'Gunakan bahasa Indonesia yang singkat, padat, jelas, dan langsung ke inti.',
});

const HTTP_ERROR_MAP = Object.freeze({
  400: 'Permintaan ke Gemini API tidak valid. Periksa kembali catatan atau pengaturan Anda.',
  401: 'Gemini API Key tidak valid. Silakan periksa kembali key Anda di halaman Pengaturan.',
  403: 'Akses Gemini API ditolak (403). Pastikan API Key aktif dan memiliki izin Generative Language API.',
  404: `Model Gemini (${GEMINI_MODEL}) tidak ditemukan atau tidak tersedia untuk API Key ini (404).`,
  429: 'Kuota atau batas permintaan Gemini API habis (429). Tunggu beberapa saat atau cek kuota di Google AI Studio.',
});

const SCHEMA_BY_ATTENDANCE = Object.freeze({
  [ATTENDANCE_TYPES.HADIR]: {
    type: 'OBJECT',
    properties: {
      uraian_aktivitas: {
        type: 'STRING',
        description: `Penjelasan rapi pekerjaan hari ini (WAJIB minimal ${MIN_FIELD_LENGTH} karakter).`,
      },
      pembelajaran: {
        type: 'STRING',
        description: `Poin teknis atau soft-skill yang dipelajari hari ini (WAJIB minimal ${MIN_FIELD_LENGTH} karakter).`,
      },
      kendala: {
        type: 'STRING',
        description: `Hambatan yang dialami secara wajar, atau penjelasan bahwa tugas berjalan lancar tanpa kendala berarti (WAJIB minimal ${MIN_FIELD_LENGTH} karakter).`,
      },
    },
    required: ['uraian_aktivitas', 'pembelajaran', 'kendala'],
  },
  [ATTENDANCE_TYPES.TIDAK_HADIR]: {
    type: 'OBJECT',
    properties: {
      keterangan: {
        type: 'STRING',
        description: `Penjelasan sopan dan lengkap mengenai alasan ketidakhadiran serta tindak lanjut pekerjaan (WAJIB minimal ${MIN_FIELD_LENGTH} karakter).`,
      },
    },
    required: ['keterangan'],
  },
});

const SYSTEM_INSTRUCTION = [
  'Anda adalah asisten penyusun laporan harian magang (Monev Maganghub Kemnaker) berbahasa Indonesia.',
  'Aturan wajib:',
  `1. SETIAP field output WAJIB memiliki panjang minimal ${MIN_FIELD_LENGTH} karakter (target ideal 130-240 karakter agar pasti lolos validasi >= ${MIN_FIELD_LENGTH} karakter).`,
  '2. Tetap faktual berdasarkan catatan pengguna; jangan mengarang pencapaian atau masalah fatal yang tidak disebutkan.',
  '3. Untuk mode HADIR: jika pengguna tidak menyebut kendala, tuliskan kalimat lengkap minimal 100 karakter yang menjelaskan seluruh pekerjaan berjalan lancar sesuai rencana.',
  '4. Untuk mode TIDAK HADIR DENGAN KETERANGAN: susun alasan ketidakhadiran secara sopan, jelas, dan profesional beserta komitmen tindak lanjut tugas.',
  '5. Jaga konsistensi konteks proyek dari riwayat sebelumnya, tetapi hindari mengulang kalimat pembuka yang sama.',
].join('\n');

/**
 * Menyusun prompt konteks pengguna untuk dikirim ke Gemini API.
 * @param {{
 *   rawInput: string,
 *   attendanceType: import('../types/index.js').AttendanceType,
 *   profile: import('../types/index.js').UserProfile,
 *   recentLogs?: import('../types/index.js').LogEntry[]
 * }} params
 * @returns {string}
 */
function buildUserPrompt({ rawInput, attendanceType, profile, recentLogs = [] }) {
  const roleLabel = profile.role?.trim() || 'Peserta Magang';
  const divisionPart = profile.division?.trim() ? ` (Divisi: ${profile.division.trim()})` : '';
  const toneInstruction = TONE_GUIDANCE[profile.tone] || TONE_GUIDANCE['semi-formal'];
  const attendanceLabel = attendanceType === ATTENDANCE_TYPES.TIDAK_HADIR
    ? 'Tidak Hadir dengan Keterangan (1 kolom: keterangan)'
    : 'Hadir (3 kolom: uraian_aktivitas, pembelajaran, kendala)';

  const historyLines = recentLogs
    .slice(0, 5)
    .map((log, idx) => {
      const summary = log.uraianAktivitas || log.keterangan || '';
      return summary ? `- [${log.date || `Hari-${idx + 1}`}] ${summary}` : '';
    })
    .filter(Boolean);

  const sections = [
    `Jenis Kehadiran: ${attendanceLabel}`,
    `Profil Peserta: ${roleLabel}${divisionPart}`,
    `Gaya Bahasa: ${toneInstruction}`,
    `Syarat Panjang: Setiap field WAJIB minimal ${MIN_FIELD_LENGTH} karakter.`,
  ];

  if (historyLines.length > 0) {
    sections.push(`Riwayat Terakhir (hindari kalimat pembuka yang repetitif):\n${historyLines.join('\n')}`);
  }

  sections.push(`Catatan Pengguna Hari Ini:\n${rawInput.trim()}`);

  return sections.join('\n\n');
}

/**
 * Memvalidasi struktur JSON hasil Gemini sesuai jenis kehadiran.
 * @param {string} rawText
 * @param {import('../types/index.js').AttendanceType} attendanceType
 * @returns {import('../types/index.js').GeneratedReport}
 */
function parseAndValidateReport(rawText, attendanceType) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Gagal memproses output JSON dari Gemini API.');
  }

  const schema = SCHEMA_BY_ATTENDANCE[attendanceType];
  /** @type {import('../types/index.js').GeneratedReport} */
  const result = { attendanceType };

  for (const field of schema.required) {
    if (typeof parsed?.[field] !== 'string' || !parsed[field].trim()) {
      throw new Error(`Struktur output Gemini API tidak lengkap (field "${field}" kosong).`);
    }
    result[field] = parsed[field].trim();
  }

  return result;
}

/**
 * Menggabungkan system instruction bawaan dengan aturan tambahan pengguna (jika ada).
 * @param {string} [customInstruction]
 * @returns {string}
 */
function buildSystemInstruction(customInstruction) {
  const trimmed = customInstruction?.trim();
  if (!trimmed) return SYSTEM_INSTRUCTION;
  return `${SYSTEM_INSTRUCTION}\n\nInstruksi Tambahan dari Pengguna:\n${trimmed}`;
}

/**
 * Memanggil Gemini REST API (`generateContent`) untuk menghasilkan laporan terstruktur JSON.
 * API Key hanya dikirim melalui header `x-goog-api-key` langsung ke `generativelanguage.googleapis.com`.
 * @param {{
 *   apiKey: string,
 *   rawInput: string,
 *   attendanceType?: import('../types/index.js').AttendanceType,
 *   profile: import('../types/index.js').UserProfile,
 *   recentLogs?: import('../types/index.js').LogEntry[]
 * }} params
 * @returns {Promise<import('../types/index.js').GeneratedReport>}
 */
export async function generateMonevReport({
  apiKey,
  rawInput,
  attendanceType = ATTENDANCE_TYPES.HADIR,
  profile,
  recentLogs = [],
}) {
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    throw new Error('Gemini API Key belum diatur. Silakan isi di halaman Pengaturan.');
  }

  if (!rawInput?.trim()) {
    throw new Error('Catatan hari ini tidak boleh kosong.');
  }

  const activeSchema = SCHEMA_BY_ATTENDANCE[attendanceType] || SCHEMA_BY_ATTENDANCE[ATTENDANCE_TYPES.HADIR];

  let response;
  try {
    response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemInstruction(profile.customSystemInstruction) }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: buildUserPrompt({ rawInput, attendanceType, profile, recentLogs }) }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseSchema: activeSchema,
        },
      }),
    });
  } catch {
    throw new Error('Gagal terhubung ke Gemini API. Periksa koneksi internet Anda.');
  }

  if (!response.ok) {
    let apiDetail = '';
    try {
      const errBody = await response.json();
      if (typeof errBody?.error?.message === 'string') {
        apiDetail = ` (${errBody.error.message})`;
      }
    } catch {
      // Abaikan jika body error bukan JSON
    }
    const mappedMessage = HTTP_ERROR_MAP[response.status];
    throw new Error(mappedMessage ? `${mappedMessage}${response.status === 404 ? apiDetail : ''}` : `Gemini API mengembalikan error (HTTP ${response.status})${apiDetail}.`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('Respons dari Gemini API kosong atau tidak sesuai format.');
  }

  return parseAndValidateReport(rawText, attendanceType);
}
