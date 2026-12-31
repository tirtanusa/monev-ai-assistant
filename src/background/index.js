import { generateMonevReport } from '../services/gemini.js';
import {
  appendRecentLog,
  getStorageState,
  saveGenerationState,
  saveLastDraft,
} from '../services/storage.js';
import { ATTENDANCE_TYPES, MESSAGE_TYPES } from '../types/index.js';

/**
 * Mengatur perilaku default Side Panel (dibuka manual lewat tombol di Popup).
 */
function configureSidePanel() {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
  }
}

chrome.runtime.onInstalled.addListener(() => {
  configureSidePanel();
});

chrome.runtime.onStartup.addListener(() => {
  configureSidePanel();
});

configureSidePanel();

/**
 * Mengirim pesan pengisian form ke content script dengan fallback `chrome.scripting`.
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

/**
 * Menjalankan proses generate Gemini API + auto-fill di background service worker
 * sehingga tetap selesai meski pengguna menutup Popup sebelum proses selesai.
 * @param {{ rawInput: string, attendanceType?: import('../types/index.js').AttendanceType, tabId?: number | null, isMonevTab?: boolean }} params
 */
async function runBackgroundGeneration({
  rawInput,
  attendanceType = ATTENDANCE_TYPES.HADIR,
  tabId = null,
  isMonevTab = false,
}) {
  await saveGenerationState({
    status: 'generating',
    attendanceType,
    rawInput,
    error: '',
    updatedAt: new Date().toISOString(),
  });

  try {
    const { geminiApiKey, profile, recentLogs } = await getStorageState();
    const generated = await generateMonevReport({
      apiKey: geminiApiKey,
      rawInput,
      attendanceType,
      profile,
      recentLogs,
    });

    await appendRecentLog({
      attendanceType,
      rawInput: rawInput.trim(),
      uraianAktivitas: generated.uraian_aktivitas || '',
      pembelajaran: generated.pembelajaran || '',
      kendala: generated.kendala || '',
      keterangan: generated.keterangan || '',
    });

    let notice;
    if (isMonevTab && tabId) {
      const response = await sendFillMessage(tabId, generated);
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

    await saveLastDraft({
      attendanceType,
      rawInput: rawInput.trim(),
      result: generated,
      fillNotice: notice,
      updatedAt: new Date().toISOString(),
    });

    await saveGenerationState({
      status: 'done',
      attendanceType,
      rawInput: rawInput.trim(),
      error: '',
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    await saveGenerationState({
      status: 'error',
      attendanceType,
      rawInput,
      error: err?.message || 'Gagal menghasilkan laporan.',
      updatedAt: new Date().toISOString(),
    });
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === MESSAGE_TYPES.START_GENERATE) {
    runBackgroundGeneration(message.payload || {});
    sendResponse({ ok: true });
    return false;
  }

  return false;
});
