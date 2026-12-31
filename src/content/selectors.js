/**
 * Konfigurasi selector DOM untuk form laporan harian di monev.maganghub.kemnaker.go.id.
 * Status: TBD / configurable — sesuaikan urutan selector setelah inspeksi DOM portal.
 */
export const MONEV_SELECTORS = Object.freeze({
  attendance_hadir: [
    'input[type="radio"][value*="hadir" i]:not([value*="tidak" i])',
    'input[type="radio"][id*="hadir" i]:not([id*="tidak" i])',
  ],
  attendance_tidak_hadir: [
    'input[type="radio"][value*="tidak" i]',
    'input[type="radio"][id*="tidak" i]',
  ],
  uraian_aktivitas: [
    'textarea[name*="uraian" i]',
    'textarea[name*="aktivitas" i]',
    'textarea[id*="uraian" i]',
    'textarea[id*="aktivitas" i]',
    'textarea[placeholder*="aktivitas" i]',
  ],
  pembelajaran: [
    'textarea[name*="pembelajaran" i]',
    'textarea[name*="ilmu" i]',
    'textarea[id*="pembelajaran" i]',
    'textarea[placeholder*="pembelajaran" i]',
  ],
  kendala: [
    'textarea[name*="kendala" i]',
    'textarea[name*="hambatan" i]',
    'textarea[id*="kendala" i]',
    'textarea[placeholder*="kendala" i]',
  ],
  keterangan: [
    'textarea[name*="keterangan" i]',
    'textarea[name*="alasan" i]',
    'textarea[id*="keterangan" i]',
    'textarea[placeholder*="keterangan" i]',
    'form textarea',
  ],
  confirm_checkbox: [
    'input[type="checkbox"][name*="konfirmasi" i]',
    'input[type="checkbox"][name*="setuju" i]',
    'input[type="checkbox"][id*="konfirmasi" i]',
    'form input[type="checkbox"]',
  ],
});
