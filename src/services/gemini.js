const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const TONE_GUIDANCE = Object.freeze({
  formal: 'Gunakan bahasa Indonesia baku, formal, dan profesional.',
  'semi-formal': 'Gunakan bahasa Indonesia yang rapi, natural, komunikatif, dan tetap profesional.',
  ringkas: 'Gunakan bahasa Indonesia yang singkat, padat, jelas, dan langsung ke inti pekerjaan.',
});

const HTTP_ERROR_MAP = Object.freeze({
  400: 'Permintaan ke Gemini API tidak valid. Periksa kembali catatan atau pengaturan Anda.',
  401: 'Gemini API Key tidak valid. Silakan periksa kembali key Anda di halaman Pengaturan.',
  403: 'Akses Gemini API ditolak (403). Pastikan API Key aktif dan memiliki izin Generative Language API.',
  429: 'Kuota atau batas permintaan Gemini API habis (429). Tunggu beberapa saat atau cek kuota di Google AI Studio.',
});

const REPORT_RESPONSE_SCHEMA = Object.freeze({
  type: 'OBJECT',
  properties: {
    uraian_aktivitas: {
      type: 'STRING',
      description: 'Penjelasan rapi dan jelas mengenai aktivitas pekerjaan yang dilakukan hari ini.',
    },
    pembelajaran: {
      type: 'STRING',
      description: 'Poin teknis atau soft-skill yang dipelajari dari aktivitas hari ini.',
    },
    kendala: {
      type: 'STRING',
      description: 'Hambatan yang dialami secara wajar. Jika tidak ada kendala, tulis bahwa seluruh tugas berjalan lancar.',
    },
  },
  required: ['uraian_aktivitas', 'pembelajaran', 'kendala'],
});

const SYSTEM_INSTRUCTION = [
  'Anda adalah asisten penyusun laporan harian magang (Monev Maganghub Kemnaker) berbahasa Indonesia.',
  'Tugas Anda mengubah catatan singkat peserta magang menjadi 3 kolom terstruktur: uraian_aktivitas, pembelajaran, dan kendala.',
  'Aturan:',
  '1. Tetap faktual berdasarkan catatan pengguna; jangan mengarang pencapaian atau masalah fatal yang tidak disebutkan.',
  '2. Jika pengguna tidak menyebut kendala, tulis secara wajar misalnya "Tidak ada kendala berarti; seluruh tugas berjalan sesuai rencana."',
  '3. Jaga konsistensi konteks proyek dari riwayat sebelumnya, tetapi hindari mengulang kalimat pembuka yang sama.',
].join('\n');

/**
 * Menyusun prompt konteks pengguna untuk dikirim ke Gemini API.
 * @param {{ rawInput: string, profile: import('../types/index.js').UserProfile, recentLogs?: import('../types/index.js').LogEntry[] }} params
 * @returns {string}
 */
function buildUserPrompt({ rawInput, profile, recentLogs = [] }) {
  const roleLabel = profile.role?.trim() || 'Peserta Magang';
  const divisionPart = profile.division?.trim() ? ` (Divisi: ${profile.division.trim()})` : '';
  const toneInstruction = TONE_GUIDANCE[profile.tone] || TONE_GUIDANCE['semi-formal'];

  const historyLines = recentLogs.slice(0, 5).map((log, idx) => (
    `- [${log.date || `Hari-${idx + 1}`}] ${log.uraianAktivitas}`
  ));

  const sections = [
    `Profil Peserta: ${roleLabel}${divisionPart}`,
    `Gaya Bahasa: ${toneInstruction}`,
  ];

  if (historyLines.length > 0) {
    sections.push(`Riwayat Aktivitas Terakhir (hindari kalimat pembuka yang repetitif):\n${historyLines.join('\n')}`);
  }

  sections.push(`Catatan Aktivitas Hari Ini:\n${rawInput.trim()}`);

  return sections.join('\n\n');
}

/**
 * Memanggil Gemini REST API (`generateContent`) untuk menghasilkan laporan terstruktur JSON.
 * API Key hanya dikirim melalui header `x-goog-api-key` langsung ke `generativelanguage.googleapis.com`.
 * @param {{ apiKey: string, rawInput: string, profile: import('../types/index.js').UserProfile, recentLogs?: import('../types/index.js').LogEntry[] }} params
 * @returns {Promise<import('../types/index.js').GeneratedReport>}
 */
export async function generateMonevReport({ apiKey, rawInput, profile, recentLogs = [] }) {
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    throw new Error('Gemini API Key belum diatur. Silakan isi di halaman Pengaturan.');
  }

  if (!rawInput?.trim()) {
    throw new Error('Catatan aktivitas hari ini tidak boleh kosong.');
  }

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
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: buildUserPrompt({ rawInput, profile, recentLogs }) }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseSchema: REPORT_RESPONSE_SCHEMA,
        },
      }),
    });
  } catch {
    throw new Error('Gagal terhubung ke Gemini API. Periksa koneksi internet Anda.');
  }

  if (!response.ok) {
    const mappedMessage = HTTP_ERROR_MAP[response.status];
    throw new Error(mappedMessage || `Gemini API mengembalikan error (HTTP ${response.status}).`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('Respons dari Gemini API kosong atau tidak sesuai format.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Gagal memproses output JSON dari Gemini API.');
  }

  if (
    typeof parsed?.uraian_aktivitas !== 'string' ||
    typeof parsed?.pembelajaran !== 'string' ||
    typeof parsed?.kendala !== 'string'
  ) {
    throw new Error('Struktur output Gemini API tidak lengkap.');
  }

  return {
    uraian_aktivitas: parsed.uraian_aktivitas.trim(),
    pembelajaran: parsed.pembelajaran.trim(),
    kendala: parsed.kendala.trim(),
  };
}
