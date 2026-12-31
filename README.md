# Monev Maganghub AI Assistant

Chrome Extension (Manifest V3) untuk membantu peserta magang merumuskan laporan harian menggunakan **Google Gemini API (BYOK)** dan mengisikannya ke form `monev.maganghub.kemnaker.go.id` secara aman (*human-in-the-loop*, tanpa auto-submit).

## Fitur Utama
- **Onboarding & Profil Lokal:** Pengantar singkat untuk pengguna baru, pengaturan Gemini API Key, posisi/divisi magang (dengan *preset chips*), serta gaya bahasa (*Formal*, *Semi-Formal*, *Ringkas*).
- **Structured Output JSON:** Menggunakan Gemini REST API (`gemini-2.5-flash`) untuk menghasilkan 3 kolom: `Uraian Aktivitas`, `Pembelajaran`, dan `Kendala`.
- **Auto-Fill Aman:** Mengisi form dan mencentang konfirmasi di halaman Monev tanpa menekan tombol Submit.
- **Fallback Copy & Riwayat:** Tetap menyediakan tombol *Copy* manual per bagian dan menyimpan hingga 5 riwayat terakhir di `chrome.storage.local`.

## Cara Build & Uji Coba di Chrome
1. Install dependensi dan build:
   ```bash
   npm install
   npm run build
   ```
2. Buka `chrome://extensions` di browser berbasis Chromium (Chrome, Edge, Brave).
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked** lalu pilih folder `dist/`.
5. Buka `https://monev.maganghub.kemnaker.go.id/`, login seperti biasa, lalu klik ikon ekstensi di toolbar.

## Verifikasi Selector DOM Portal
Selector form berada terpusat di [src/content/selectors.js](./src/content/selectors.js). Jika struktur HTML portal Kemnaker berubah:
1. Buka halaman form laporan harian di `monev.maganghub.kemnaker.go.id`.
2. Klik kanan pada kolom teks/checklist → **Inspect** untuk melihat atribut `name`, `id`, atau `placeholder`.
3. Perbarui daftar selector di `src/content/selectors.js`, lalu jalankan ulang `npm run build` dan klik **Reload** pada ekstensi di `chrome://extensions`.

## Keamanan & Privasi
- Gemini API Key hanya disimpan di `chrome.storage.local` dan dikirim langsung ke `https://generativelanguage.googleapis.com` melalui header `x-goog-api-key`.
- Ekstensi tidak membaca atau menyimpan kredensial akun Kemnaker pengguna.
- Ekstensi tidak pernah melakukan auto-submit.
