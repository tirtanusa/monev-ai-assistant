/**
 * Konfigurasi selector DOM untuk form laporan harian di monev.maganghub.kemnaker.go.id.
 * Status: TBD / configurable — sesuaikan urutan selector jika struktur portal berubah.
 * Setiap field menggunakan array kandidat selector agar lebih tahan terhadap variasi atribut.
 */
export const MONEV_SELECTORS = Object.freeze({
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
  confirm_checkbox: [
    'input[type="checkbox"][name*="konfirmasi" i]',
    'input[type="checkbox"][name*="setuju" i]',
    'input[type="checkbox"][id*="konfirmasi" i]',
    'form input[type="checkbox"]',
  ],
});
