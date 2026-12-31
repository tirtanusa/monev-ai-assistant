import { MESSAGE_TYPES } from '../types/index.js';
import { MONEV_SELECTORS } from './selectors.js';

/**
 * Mencari elemen pertama yang cocok dari daftar kandidat selector.
 * @param {readonly string[]} candidates
 * @returns {HTMLElement | null}
 */
function findElement(candidates) {
  for (const selector of candidates) {
    const el = document.querySelector(selector);
    if (el instanceof HTMLElement) {
      return el;
    }
  }
  return null;
}

/**
 * Mengisi nilai input/textarea menggunakan native value setter agar terdeteksi
 * oleh framework modern (React, Vue, Livewire, dll.), lalu men-dispatch event input & change.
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
 * @param {import('../types/index.js').GeneratedReport} payload
 * @returns {import('../types/index.js').FillFormResponse}
 */
function fillMonevForm(payload) {
  const fieldKeys = /** @type {const} */ (['uraian_aktivitas', 'pembelajaran', 'kendala']);
  /** @type {string[]} */
  const filledFields = [];

  for (const key of fieldKeys) {
    const el = findElement(MONEV_SELECTORS[key]);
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

  if (filledFields.length < fieldKeys.length) {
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
