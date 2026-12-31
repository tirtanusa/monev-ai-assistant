# Tasks — Monev Maganghub AI Assistant

Daftar task pengembangan MVP v1.0 berdasarkan [PRD.md](./PRD.md), [DESIGN.md](./DESIGN.md), dan [AGENTS.md](./AGENTS.md).

> **Aturan Alur Kerja:** Setiap selesai menyelesaikan 1 task dan memverifikasi hasilnya (`npm run build`), lakukan `git commit` dan `git push` ke repositori GitHub.

---

## Task 1: Inisialisasi Proyek & Konfigurasi Manifest V3
- [x] Buat `tasks.md`, `.gitignore`, inisialisasi Git, dan buat repositori GitHub public (`monev-ai-assistant`).
- [x] Inisialisasi `package.json` dengan Vite, React 18+, JavaScript, Tailwind CSS, dan `@crxjs/vite-plugin` (atau konfigurasi multi-entry Vite untuk MV3).
- [x] Buat `src/manifest.json` (Manifest V3) dengan permission minimal (`storage`, `activeTab`) dan `host_permissions` terbatas ke `https://monev.maganghub.kemnaker.go.id/*` serta `https://generativelanguage.googleapis.com/*`.
- [x] Verifikasi `npm run build` menghasilkan folder `dist/` yang valid untuk Chrome Extension MV3.

## Task 2: Skema Data (JSDoc) & Storage Service (`chrome.storage.local`)
- [x] Buat `src/types/index.js` (dengan JSDoc `@typedef`) untuk `ToneStyle`, `UserProfile`, `LogEntry`, `StorageSchema`, serta payload pesan antara Popup dan Content Script (`FillFormMessage`, `FillFormResponse`).
- [x] Buat `src/services/storage.js` untuk membaca dan menyimpan `geminiApiKey`, `profile`, dan `recentLogs` (FIFO maks. 5 entri terakhir) di `chrome.storage.local`.
- [x] Pastikan tidak ada `console.log` yang mencetak API key.

## Task 3: Integrasi Google Gemini REST API
- [x] Buat `src/services/gemini.js` menggunakan `fetch` langsung ke endpoint REST `generateContent` (model default `gemini-2.5-flash`) dengan `responseMimeType: "application/json"` dan `responseSchema` wajib (`uraian_aktivitas`, `pembelajaran`, `kendala`).
- [x] Susun *system instruction* dan konteks prompt (profil magang + 3–5 riwayat terakhir agar tidak repetitif).
- [x] Tangani error HTTP (`401`/`403`/`429`/network) dengan pesan Bahasa Indonesia yang jelas.

## Task 4: Content Script & DOM Injection (`monev.maganghub.kemnaker.go.id`)
- [x] Buat konfigurasi selector terpisah di `src/content/selectors.js` (berstatus configurable/TBD sampai diverifikasi di portal target).
- [x] Buat `src/content/index.js` untuk menerima pesan dari Popup, mengecek ketersediaan elemen form (`null` check), mengisi value melalui native setter + dispatch event `input` dan `change` (`bubbles: true`), serta mencentang checklist hanya jika `!checkbox.checked`.
- [x] Pastikan **tidak ada** auto-submit (dilarang memicu `.click()` tombol Submit atau `.submit()` form).
- [x] Kembalikan `{ ok: false, reason: 'FORM_NOT_FOUND' }` jika elemen form tidak ditemukan.

## Task 5: Popup UI (Onboarding, Setup, Generator, Fallback Copy & Riwayat)
- [x] Bangun UI Popup (`380px`–`400px`) menggunakan React + Tailwind CSS berbahasa Indonesia.
- [x] **Layar Welcome / Onboarding (First-Time User):** Pengantar singkat 3 langkah cara kerja, jaminan privasi lokal, aturan *human-in-the-loop* (tanpa auto-submit), dan panduan pengisian Role & Division sebelum masuk ke Setup.
- [x] **Halaman Setup / Settings:** Input Gemini API Key (toggle show/hide + link Google AI Studio), input Posisi (`role`) & Divisi (`division`) dengan *preset quick-select chips*, pilihan Gaya Bahasa (`Formal`, `Semi-Formal`, `Ringkas`), dan tombol **Simpan Pengaturan**.
- [x] **Halaman Utama (Generator):** Status bar deteksi tab `monev.maganghub.kemnaker.go.id`, textarea input singkat, tombol **Generate & Isi Form** dengan loading state, serta *Result / Fallback Card* dengan tombol **Copy** per field.
- [x] **Riwayat Lokal:** Drawer/panel untuk melihat 3–5 hasil generate terakhir dan menyalin ulang jika diperlukan.

## Task 6: Verifikasi Akhir & Uji Coba Ekstensi
- [x] Jalankan `npm run build` dan pastikan zero bundler error.
- [x] Periksa `dist/manifest.json` dan pastikan tidak ada API key hardcoded atau log sensitif.
- [x] Siapkan panduan singkat memuat ekstensi (*Load unpacked* dari `dist/`) di Chrome serta verifikasi selector DOM di `monev.maganghub.kemnaker.go.id`.

## Task 7: Penyesuaian Jenis Kehadiran & Minimal 100 Karakter
- [x] Tambahkan tipe `AttendanceType` (`'hadir' | 'tidak_hadir'`) dan dukungan field `keterangan` di `src/types/index.js` & `src/services/storage.js`.
- [x] Perbarui `src/services/gemini.js` agar mendukung mode `hadir` (3 kolom) dan `tidak_hadir` (1 kolom `keterangan`), dengan aturan wajib **minimal 100 karakter** per field.
- [x] Perbarui `src/content/selectors.js` dan `src/content/index.js` agar mengisi 3 kolom atau 1 kolom sesuai jenis kehadiran.
- [x] Perbarui Popup UI (`App.jsx`, `ResultCard.jsx`, `HistoryDrawer.jsx`) untuk memilih jenis kehadiran dan menampilkan indikator jumlah karakter (`min. 100`).
- [x] Verifikasi `npm run build`, commit, dan push ke GitHub.
