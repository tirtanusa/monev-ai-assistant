/**
 * Konfigurasi selector DOM untuk form laporan harian di monev.maganghub.kemnaker.go.id.
 * Portal target menggunakan Vuetify 3 (`v-select`, `textarea.v-field__input`, `input[type="checkbox"]`).
 */
export const MONEV_SELECTORS = Object.freeze({
  attendance_select_trigger: [
    '.v-select .v-field',
    '.v-select input[role="combobox"]',
    'input[role="combobox"][aria-controls^="menu-v-"]',
  ],
  attendance_select_text: [
    '.v-select .v-select__selection-text',
    '.v-select input[role="combobox"]',
  ],
  attendance_menu_items: [
    '.v-overlay--active .v-list-item',
    '.v-menu .v-list-item',
    '[role="listbox"] [role="option"]',
  ],
  uraian_aktivitas: [
    'textarea[placeholder*="uraian aktivitas" i]',
    'textarea[placeholder*="aktivitas" i]',
    'textarea[placeholder*="uraian" i]',
    'textarea[name*="uraian" i]',
    'textarea[name*="aktivitas" i]',
    'textarea[id*="uraian" i]',
    'textarea[id*="aktivitas" i]',
  ],
  pembelajaran: [
    'textarea[placeholder*="ilmu/pembelajaran" i]',
    'textarea[placeholder*="pembelajaran" i]',
    'textarea[name*="pembelajaran" i]',
    'textarea[name*="ilmu" i]',
    'textarea[id*="pembelajaran" i]',
  ],
  kendala: [
    'textarea[placeholder*="kendala/hambatan" i]',
    'textarea[placeholder*="kendala" i]',
    'textarea[placeholder*="hambatan" i]',
    'textarea[name*="kendala" i]',
    'textarea[name*="hambatan" i]',
    'textarea[id*="kendala" i]',
  ],
  keterangan: [
    'textarea[placeholder*="alasan" i]',
    'textarea[placeholder*="tidak hadir" i]',
    'textarea[placeholder*="keterangan" i]',
    'textarea[name*="keterangan" i]',
    'textarea[name*="alasan" i]',
    'textarea[id*="keterangan" i]',
    'textarea.v-field__input',
    'form textarea',
  ],
  confirm_checkbox: [
    'input[type="checkbox"][aria-label*="meninjau" i]',
    'input[type="checkbox"][aria-label*="benar" i]',
    'input[type="checkbox"][id^="checkbox-v-"]',
    '.v-checkbox input[type="checkbox"]',
    'form input[type="checkbox"]',
  ],
});

/**
 * Kata kunci teks label/placeholder sebagai fallback untuk komponen Vuetify
 * yang memakai ID dinamis (mis. `input-v-22` dengan `aria-labelledby`).
 */
export const LABEL_KEYWORDS = Object.freeze({
  uraian_aktivitas: ['uraian', 'aktivitas'],
  pembelajaran: ['pembelajaran', 'dipelajari'],
  kendala: ['kendala', 'hambatan'],
  keterangan: ['alasan', 'tidak hadir', 'keterangan'],
});
