# Product Requirements Document (PRD) — Monev Maganghub AI Assistant

## 1. Ringkasan Produk
**Monev Maganghub AI Assistant** adalah Chrome Extension (Manifest V3) yang membantu peserta magang di portal `monev.maganghub.kemnaker.go.id` menyusun dan mengisi laporan harian absensi secara cepat. Pengguna cukup menuliskan poin-poin singkat aktivitas harian, lalu AI (Gemini API) merumuskannya menjadi uraian aktivitas, pembelajaran, dan kendala yang rapi, serta langsung mengisikannya ke form Monev.

---

## 2. Latar Belakang & Masalah
- **Kewajiban Harian & Risiko Finansial:** Peserta magang wajib mengisi laporan harian di `monev.maganghub.kemnaker.go.id` setiap hari. Keterlambatan atau kelupaan mengisi dapat berakibat pada pemotongan gaji yang signifikan.
- **Friksi Penulisan:** Menulis ulang aktivitas teknis/operasional ke dalam 3 kolom terpisah (*Uraian Aktivitas*, *Pembelajaran yang Diperoleh*, *Kendala yang Dialami*) setiap hari terasa repetitif dan memakan waktu.
- **Kendala Integrasi Web App Terpisah:** Portal pemerintah menggunakan sesi login browser, proteksi CSRF/CORS, sehingga web app terpisah berisiko meminta kredensial user atau terblokir CORS. Chrome Extension berjalan langsung di tab aktif yang sudah terautentikasi.

---

## 3. Target Pengguna
- **Primary User:** Peserta program Maganghub Kemnaker (berbagai divisi: IT/Developer, Administrasi, Desain, Marketing, dll.) yang menggunakan browser berbasis Chromium (Chrome, Edge, Brave).
- **Karakteristik:** Menginginkan proses pengisian yang cepat (< 30 detik), gratis (tanpa perlu kartu kredit untuk API AI), dan aman (tidak menyerahkan password akun Kemnaker ke pihak ketiga).

---

## 4. Scope Produk

### In-Scope (MVP v1.0)
1. **Onboarding / Introduction & Konfigurasi Lokal (BYOK):**
   - Layar pengantar (*Welcome / Onboarding*) ringkas saat pertama kali dibuka: menjelaskan alur kerja (3 langkah), privasi penyimpanan lokal, dan aturan *human-in-the-loop* (tanpa auto-submit).
   - Input dan penyimpanan **Gemini API Key** milik pengguna sendiri secara lokal (`chrome.storage.local`).
   - Pengaturan **Profil Magang**: Posisi/Role (mis. *Full-Stack Web Developer*) dan Divisi (mis. *Engineering / IT*) dilengkapi *preset chips* cepat (tetap bisa diketik bebas) serta panduan agar disesuaikan dengan posisi di akun Maganghub, plus Gaya Bahasa (*Formal*, *Semi-Formal*, atau *Ringkas & To-the-point*).
2. **Jenis Kehadiran, Input Aktivitas & AI Generation:**
   - Pilihan **Jenis Kehadiran**: **Hadir** (3 kolom: `uraian_aktivitas`, `pembelajaran`, `kendala`) atau **Tidak Hadir dengan Keterangan** (1 kolom: `keterangan`).
   - Textarea untuk menuliskan catatan singkat aktivitas atau alasan ketidakhadiran hari ini.
   - Integrasi ke Gemini API dengan *Structured Output (JSON)* di mana **setiap field wajib minimal 100 karakter**.
   - Mengirimkan konteks **Profil Magang** + **3–5 riwayat isian terakhir** agar output relevan dan tidak repetitif.
3. **Auto-Fill & Auto-Check pada Halaman Monev:**
   - Mendeteksi apakah tab aktif berada di `monev.maganghub.kemnaker.go.id`.
   - Menyesuaikan pengisian form: 3 kolom untuk *Hadir* atau 1 kolom (*Keterangan*) untuk *Tidak Hadir dengan Keterangan*, serta mencentang *checklist* konfirmasi.
   - **Human-in-the-loop:** Extension **tidak** menekan tombol Submit secara otomatis. Pengguna wajib meninjau hasil isian dan menekan Submit sendiri.
4. **Riwayat Lokal:**
   - Menyimpan 3–5 hasil generate terakhir di `chrome.storage.local` sebagai konteks prompt dan referensi cepat (termasuk opsi copy manual jika selector DOM berubah).

### Out-of-Scope (Ditunda ke v1.1+)
- **Daily Reminder / Notifikasi Browser** (`chrome.alarms` + `chrome.notifications`).
- **Multi-Provider AI** (OpenAI, Groq, OpenRouter).
- **Backend / Cloud Sync** atau akun login terpisah.
- **Full Auto-Submit** tanpa persetujuan manual pengguna.

---

## 5. Alur Pengguna (User Flow)

### A. First-Time Setup & Onboarding
1. Pengguna membuka `monev.maganghub.kemnaker.go.id` dan login seperti biasa.
2. Pengguna mengklik ikon extension di toolbar Chrome.
3. Karena belum ada API Key, Popup menampilkan layar **Welcome / Onboarding** singkat (alur kerja, privasi lokal, dan cara menentukan posisi/divisi magang) lalu berlanjut ke halaman **Setup**:
   - Input Gemini API Key (disertai panduan singkat mendapatkan key gratis di Google AI Studio).
   - Input Posisi (`role`) & Divisi (`division`) Magang beserta *preset chips* cepat agar mudah dipilih, dan pilihan Gaya Bahasa.
4. Pengguna klik **Simpan**.

### B. Pengisian Harian (Core Flow)
1. Pengguna berada di halaman form laporan harian `monev.maganghub.kemnaker.go.id`.
2. Pengguna membuka Popup extension.
3. Pengguna mengetik poin singkat (contoh: *"benerin bug login oauth, meeting sprint review, belajar docker compose"*).
4. Pengguna klik **Generate & Isi Form**.
5. Extension menampilkan status loading, memanggil Gemini API, lalu mengirim hasil ke Content Script.
6. Content Script mengisi kolom *Uraian Aktivitas*, *Pembelajaran*, *Kendala*, serta mencentang *checklist*.
7. Popup menampilkan ringkasan sukses (dan tombol salin manual per field sebagai cadangan).
8. Pengguna meninjau isian langsung di halaman Monev, mengedit jika perlu, lalu klik **Submit** secara manual.

---

## 6. Kebutuhan Non-Fungsional
- **Privasi & Keamanan:** API Key dan riwayat pengguna hanya disimpan di `chrome.storage.local` pada perangkat pengguna. Tidak ada data yang dikirim ke server pengembang.
- **Keandalan (Resilience):** Jika struktur DOM halaman Monev berubah sehingga selector tidak ditemukan, extension harus memberikan pesan error yang jelas dan tetap menampilkan hasil generate di Popup agar bisa di-copy-paste manual.
- **Performa:** Waktu proses dari klik Generate hingga form terisi diupayakan < 5 detik (bergantung pada latensi Gemini API).
- **Open-Source Readiness:** Kode bersih, modular, dan mudah dikonfigurasi untuk dibagikan secara publik (*build in public*).

---

## 7. Metrik Keberhasilan (MVP)
- Pengguna dapat melakukan setup Gemini API Key dan profil dalam waktu < 2 menit.
- Output JSON dari Gemini selalu valid dan terpetakan ke 3 field form tanpa error parsing.
- Pengisian form harian dari mulai mengetik poin hingga siap submit selesai dalam < 30 detik.
