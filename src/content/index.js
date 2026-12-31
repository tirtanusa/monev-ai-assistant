import { ATTENDANCE_TYPES, MESSAGE_TYPES } from '../types/index.js';
import { LABEL_KEYWORDS, MONEV_SELECTORS } from './selectors.js';

const FIELDS_BY_ATTENDANCE = Object.freeze({
  [ATTENDANCE_TYPES.HADIR]: ['uraian_aktivitas', 'pembelajaran', 'kendala'],
  [ATTENDANCE_TYPES.TIDAK_HADIR]: ['keterangan'],
});

/**
 * Mencari elemen pertama yang cocok dari daftar kandidat selector,
 * lalu fallback mencari berdasarkan teks `<label>` (kompatibel dengan Vuetify 3).
 * @param {readonly string[]} candidates
 * @param {readonly string[]} [labelKeywords]
 * @returns {HTMLElement | null}
 */
function findElement(candidates, labelKeywords = []) {
  for (const selector of candidates) {
    const el = document.querySelector(selector);
    if (el instanceof HTMLElement) {
      return el;
    }
  }

  if (labelKeywords.length > 0) {
    const labels = document.querySelectorAll('label');
    for (const label of labels) {
      const text = (label.textContent || '').toLowerCase();
      if (!labelKeywords.some((kw) => text.includes(kw))) continue;

      if (label.htmlFor) {
        const target = document.getElementById(label.htmlFor);
        if (target instanceof HTMLElement) return target;
      }

      const containerTarget = label
        .closest('.v-input, .v-field, form, div')
        ?.querySelector('textarea, input');
      if (containerTarget instanceof HTMLElement) return containerTarget;
    }
  }

  return null;
}

/**
 * Mengisi nilai input/textarea menggunakan native value setter agar terdeteksi
 * oleh framework modern (React, Vue/Vuetify, Livewire), lalu dispatch event input & change.
 * @param {HTMLInputElement | HTMLTextAreaElement} element
 * @param {string} value
 */
function setNativeValue(element, value) {
  const prototype = element instanceof HTMLTextAreaElement
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');

  if (descriptor?.set) {
    descriptor.set.call(element, value);
  } else {
    element.value = value;
  }

  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Memilih opsi jenis kehadiran jika elemen radio ditemukan di halaman.
 * @param {import('../types/index.js').AttendanceType} attendanceType
 */
function selectAttendanceOption(attendanceType) {
  const selectorKey = attendanceType === ATTENDANCE_TYPES.TIDAK_HADIR
    ? 'attendance_tidak_hadir'
    : 'attendance_hadir';
  const radio = findElement(MONEV_SELECTORS[selectorKey]);

  if (radio instanceof HTMLInputElement && radio.type === 'radio' && !radio.checked) {
    radio.click();
    if (!radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
}

/**
 * Mencentang checkbox konfirmasi hanya jika belum tercentang.
 * @param {HTMLInputElement | null} checkbox
 * @returns {boolean}
 */
function ensureChecked(checkbox) {
  if (!(checkbox instanceof HTMLInputElement) || checkbox.type !== 'checkbox') {
    return false;
  }

  if (!checkbox.checked) {
    checkbox.click();
    if (!checkbox.checked) {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  return checkbox.checked;
}

/**
 * Mengisi kolom form Monev secara aman (human-in-the-loop, TANPA auto-submit).
 * Menyesuaikan jumlah kolom berdasarkan jenis kehadiran (3 kolom hadir / 1 kolom tidak hadir).
 * @param {import('../types/index.js').GeneratedReport} payload
 * @returns {import('../types/index.js').FillFormResponse}
 */
function fillMonevForm(payload) {
  const attendanceType = payload?.attendanceType || ATTENDANCE_TYPES.HADIR;
  selectAttendanceOption(attendanceType);

  const targetFields = FIELDS_BY_ATTENDANCE[attendanceType] || FIELDS_BY_ATTENDANCE[ATTENDANCE_TYPES.HADIR];
  /** @type {string[]} */
  const filledFields = [];

  for (const key of targetFields) {
    const el = findElement(MONEV_SELECTORS[key], LABEL_KEYWORDS[key] || []);
    const value = payload?.[key];

    if (
      (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) &&
      typeof value === 'string'
    ) {
      setNativeValue(el, value);
      filledFields.push(key);
    }
  }

  if (filledFields.length === 0) {
    return {
      ok: false,
      reason: 'FORM_NOT_FOUND',
      message: 'Elemen form Monev tidak ditemukan di halaman ini. Gunakan tombol Copy manual.',
    };
  }

  const checkbox = findElement(MONEV_SELECTORS.confirm_checkbox);
  if (checkbox instanceof HTMLInputElement && ensureChecked(checkbox)) {
    filledFields.push('confirm_checkbox');
  }

  const filledTargetCount = targetFields.filter((key) => filledFields.includes(key)).length;
  if (filledTargetCount < targetFields.length) {
    return {
      ok: false,
      reason: 'PARTIAL_FILL',
      filledFields,
      message: 'Sebagian kolom tidak ditemukan. Silakan lengkapi menggunakan tombol Copy manual.',
    };
  }

  return {
    ok: true,
    filledFields,
    message: 'Form berhasil diisi. Silakan tinjau kembali dan klik Submit secara manual.',
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === MESSAGE_TYPES.PING) {
    sendResponse({ ok: true });
    return false;
  }

  if (message?.type === MESSAGE_TYPES.FILL_MONEV_FORM) {
    try {
      const result = fillMonevForm(message.payload);
      sendResponse(result);
    } catch {
      sendResponse({
        ok: false,
        reason: 'UNKNOWN_ERROR',
        message: 'Terjadi kesalahan saat mengisi form. Gunakan tombol Copy manual.',
      });
    }
    return false;
  }

  return false;
});
