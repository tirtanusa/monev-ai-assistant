import { ATTENDANCE_TYPES, MESSAGE_TYPES } from '../types/index.js';
import { LABEL_KEYWORDS, MONEV_SELECTORS } from './selectors.js';

const FIELDS_BY_ATTENDANCE = Object.freeze({
  [ATTENDANCE_TYPES.HADIR]: ['uraian_aktivitas', 'pembelajaran', 'kendala'],
  [ATTENDANCE_TYPES.TIDAK_HADIR]: ['keterangan'],
});

/**
 * Jeda singkat async agar Vue/Vuetify selesai me-render menu atau field dinamis.
 * @param {number} ms
 * @returns {Promise<void>}
 */
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengecek apakah elemen terlihat di halaman (tidak tersembunyi oleh v-show/display:none).
 * @param {HTMLElement} el
 * @returns {boolean}
 */
function isVisible(el) {
  return Boolean(el.offsetParent || el.getClientRects().length > 0);
}

/**
 * Mengambil teks gabungan dari atribut `aria-labelledby` milik elemen.
 * @param {HTMLElement} el
 * @returns {string}
 */
function getAriaLabelText(el) {
  const labelledBy = el.getAttribute('aria-labelledby');
  if (!labelledBy) return '';

  return labelledBy
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent || '')
    .join(' ')
    .toLowerCase();
}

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
 * Mencari elemen field dengan strategi berlapis:
 * 1. Selector CSS (`MONEV_SELECTORS`)
 * 2. Atribut `aria-labelledby` pada textarea (Vuetify 3)
 * 3. Teks `<label>` terdekat (`htmlFor` / container `.v-input`)
 * 4. Fallback urutan posisi textarea yang terlihat di form
 * @param {string} fieldKey
 * @param {number} fieldIndex
 * @param {number} expectedCount
 * @returns {HTMLElement | null}
 */
function findFieldElement(fieldKey, fieldIndex, expectedCount) {
  const el = findElement(MONEV_SELECTORS[fieldKey] || []);
  if (el) return el;

  const keywords = LABEL_KEYWORDS[fieldKey] || [];
  const visibleTextareas = Array.from(document.querySelectorAll('form textarea, textarea.v-field__input, textarea'))
    .filter((ta) => ta instanceof HTMLTextAreaElement && isVisible(ta));

  if (keywords.length > 0) {
    for (const ta of visibleTextareas) {
      const ariaText = getAriaLabelText(ta);
      if (ariaText && keywords.some((kw) => ariaText.includes(kw))) {
        return ta;
      }
    }

    const labels = document.querySelectorAll('label');
    for (const label of labels) {
      const text = (label.textContent || '').toLowerCase();
      if (!keywords.some((kw) => text.includes(kw))) continue;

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

  if (visibleTextareas.length >= expectedCount && visibleTextareas[fieldIndex]) {
    return visibleTextareas[fieldIndex];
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
 * Memastikan dropdown `v-select` Vuetify 3 sesuai dengan jenis kehadiran yang dipilih.
 * @param {import('../types/index.js').AttendanceType} attendanceType
 * @returns {Promise<void>}
 */
async function ensureAttendanceSelected(attendanceType) {
  const textEl = findElement(MONEV_SELECTORS.attendance_select_text);
  const currentValue = (
    textEl instanceof HTMLInputElement ? textEl.value : textEl?.textContent || ''
  ).toLowerCase().trim();

  const wantsTidakHadir = attendanceType === ATTENDANCE_TYPES.TIDAK_HADIR;
  const alreadyMatches = wantsTidakHadir
    ? currentValue.includes('tidak')
    : (currentValue.includes('hadir') && !currentValue.includes('tidak'));

  if (alreadyMatches) return;

  const trigger = findElement(MONEV_SELECTORS.attendance_select_trigger);
  if (!trigger) return;

  trigger.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  trigger.click();
  await wait(120);

  const menuSelector = MONEV_SELECTORS.attendance_menu_items.join(', ');
  const options = Array.from(document.querySelectorAll(menuSelector))
    .filter((item) => item instanceof HTMLElement && isVisible(item));

  const targetOption = options.find((item) => {
    const label = (item.textContent || '').toLowerCase();
    return wantsTidakHadir
      ? label.includes('tidak')
      : (label.includes('hadir') && !label.includes('tidak'));
  });

  if (targetOption instanceof HTMLElement) {
    targetOption.click();
    await wait(180);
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
 * @returns {Promise<import('../types/index.js').FillFormResponse>}
 */
async function fillMonevForm(payload) {
  const attendanceType = payload?.attendanceType || ATTENDANCE_TYPES.HADIR;
  await ensureAttendanceSelected(attendanceType);

  const targetFields = FIELDS_BY_ATTENDANCE[attendanceType] || FIELDS_BY_ATTENDANCE[ATTENDANCE_TYPES.HADIR];
  /** @type {string[]} */
  const filledFields = [];

  targetFields.forEach((key, index) => {
    const el = findFieldElement(key, index, targetFields.length);
    const value = payload?.[key];

    if (
      (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) &&
      typeof value === 'string'
    ) {
      setNativeValue(el, value);
      filledFields.push(key);
    }
  });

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
    (async () => {
      try {
        const result = await fillMonevForm(message.payload);
        sendResponse(result);
      } catch {
        sendResponse({
          ok: false,
          reason: 'UNKNOWN_ERROR',
          message: 'Terjadi kesalahan saat mengisi form. Gunakan tombol Copy manual.',
        });
      }
    })();
    return true;
  }

  return false;
});
