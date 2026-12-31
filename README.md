# Monev Maganghub AI Assistant

Chrome Extension (Manifest V3) untuk membantu peserta magang merumuskan laporan harian menggunakan **Google Gemini API (BYOK)** dan mengisikannya ke form `monev.maganghub.kemnaker.go.id` secara aman (*human-in-the-loop*, tanpa auto-submit).

## Fitur Utama
- **Onboarding & Profil Lokal:** Pengantar singkat untuk pengguna baru, pengaturan Gemini API Key, posisi/divisi magang (dengan *preset chips*), gaya bahasa (*Formal*, *Semi-Formal*, *Ringkas*), serta **System Instruction Tambahan (Opsional)**.
- **2 Mode Kehadiran & Minimal 100 Karakter:**
  - **Hadir:** Menghasilkan 3 kolom (`Uraian Aktivitas`, `Pembelajaran`, `Kendala`), masing-masing minimal 100 karakter.
  - **Tidak Hadir dengan Keterangan:** Menghasilkan 1 kolom (`Keterangan`), minimal 100 karakter.
- **Structured Output JSON:** Menggunakan Gemini REST API (`gemini-helium`) dengan `responseSchema` sehingga output selalu terstruktur rapi.
- **Auto-Fill Aman (Vuetify 3 Ready):** Mengisi form dan mencentang konfirmasi di halaman Monev tanpa menekan tombol Submit.
- **Popup + Side Panel + Persist State:** Mengingat halaman terakhir yang dibuka (`lastView`) serta hasil generate terakhir (`lastDraft`), dilengkapi tombol **Buka di Side Panel** agar tidak tertutup saat menyalin manual.
- **Fallback Copy & Riwayat:** Tombol *Copy* per kolom dengan indikator jumlah karakter dan penyimpanan hingga 5 riwayat terakhir di `chrome.storage.local`.

---

## Cara Install (Pengguna Umum — Tanpa Coding/Build)
1. Buka halaman [**Releases Terbaru**](https://github.com/tirtanusa/monev-ai-assistant/releases/latest) dan download file `monev-ai-assistant-v1.0.0.zip`.
2. Ekstrak file `.zip` tersebut ke sebuah folder.
3. Buka `chrome://extensions` (atau `brave://extensions` / `edge://extensions`).
4. Aktifkan **Developer mode** di pojok kanan atas.
5. Klik **Load unpacked** lalu pilih folder hasil ekstrak tadi.

## Cara Install & Build (Untuk Developer)
1. Install dependensi dan build:
   ```bash
   npm install
   npm run build
   ```
2. Buka `chrome://extensions` (atau `brave://extensions` / `edge://extensions`), aktifkan **Developer mode**, klik **Load unpacked**, lalu pilih folder `dist/`.

---

## Tutorial Penggunaan

### 1. Setup Awal (Sekali Saja)
1. Siapkan Gemini API Key gratis dari [Google AI Studio](https://aistudio.google.com/apikey).
2. Klik ikon ekstensi di toolbar browser, baca pengantar singkat, lalu klik **Mulai Setup**.
3. Isi:
   - **Gemini API Key**
   - **Posisi / Role Magang** & **Divisi** (bisa pilih cepat lewat *preset chips* atau ketik manual sesuai posisi magang di Maganghub)
   - **Gaya Bahasa** (`Formal`, `Semi-Formal`, atau `Ringkas`)
   - **System Instruction Tambahan (Opsional)** — lihat panduan di bawah jika ingin memindahkan aturan dari chat LLM lama Anda.
4. Klik **Simpan Pengaturan**.

### 2. Pengisian Laporan Harian
1. Buka `https://monev.maganghub.kemnaker.go.id/`, login, lalu masuk ke halaman form laporan harian.
2. Klik ikon ekstensi — pastikan status bar di atas berwarna hijau (*"Siap mengisi form Monev otomatis"*).
3. Pilih **Jenis Kehadiran**:
   - **Hadir** (3 kolom isian), atau
   - **Tidak Hadir + Keterangan** (1 kolom keterangan).
4. Ketik poin singkat aktivitas atau alasan ketidakhadiran hari ini, lalu klik **Generate & Isi Form**.
5. Ekstensi akan mengisi kolom form dan mencentang kotak konfirmasi secara otomatis.
6. **Tinjau hasil isian** langsung di halaman Monev, edit jika perlu, lalu klik **Submit** secara manual.

### 3. Jika Perlu Copy-Paste Manual
- Jika ada kolom yang belum terisi otomatis, klik tombol **Copy** pada masing-masing kolom di hasil generate.
- Klik ikon **Buka di Side Panel** di kanan atas header Popup jika ingin tampilan ekstensi tetap menempel di sisi kanan layar selama Anda mengklik dan menempel teks ke halaman Monev.

---

## Cara Memindahkan Preferensi dari LLM Sebelumnya (Optional System Instruction)

Jika sebelumnya Anda terbiasa membuat laporan harian lewat ChatGPT, Claude, atau Gemini web dengan aturan khusus, Anda bisa mengekstrak aturan tersebut agar dipakai oleh ekstensi ini:

1. Buka riwayat chat LLM lama Anda yang biasa digunakan untuk membuat laporan harian.
2. Kirimkan **Meta-Prompt** berikut di akhir chat tersebut:

```text
Berdasarkan riwayat percakapan kita tentang pembuatan laporan harian magang/kerja, rangkum seluruh preferensi gaya penulisan, aturan, larangan, dan konteks proyek saya menjadi satu blok "System Instruction Tambahan" yang ringkas dan siap tempel.

Susun output hanya dalam poin-poin padat dengan bagian berikut (tanpa kata pembuka/penutup):
1. Gaya Bahasa & Nada (mis. formal/semi-formal, istilah teknis yang disukai, hal yang harus dihindari)
2. Aturan Penulisan Uraian Aktivitas (fokus penjelasan, larangan mengarang detail)
3. Aturan Pembelajaran yang Diperoleh (fokus teknis/non-teknis yang relevan)
4. Aturan Kendala yang Dialami (cara merumuskan kendala jika tidak ada hambatan spesifik)
5. Konteks Proyek & Peran (stack teknologi, modul, atau istilah khusus yang sering saya kerjakan)
6. Larangan Khusus (mis. tanpa kalimat pembuka/penutup, tanpa mengarang angka/bug)
```

3. Salin hasil rangkuman dari LLM tersebut, buka halaman **Pengaturan** di ekstensi, tempel ke kolom **System Instruction Tambahan (Opsional)**, lalu klik **Simpan Pengaturan**.

> **Catatan:** Teks yang Anda masukkan bersifat *append* (ditambahkan ke *system instruction* bawaan), sehingga aturan dasar format JSON dan batas **minimal 100 karakter** per kolom tetap berjalan otomatis.

### Contoh System Instruction Siap Tempel
```text
- Gaya Bahasa: Gunakan bahasa Indonesia yang formal, natural, komunikatif, dan profesional khas laporan kerja harian. Hindari slang/bahasa percakapan, jangan terlalu kaku/akademis, dan hindari pengulangan kata.
- Uraian Aktivitas: Kembangkan catatan menjadi satu paragraf informatif (apa yang dikerjakan, bagian sistem yang terlibat, tujuan aktivitas). Gunakan istilah teknis relevan (mis. API endpoint, query, database, debugging, filtering, dashboard, validasi data) tanpa menambah detail atau hasil yang tidak disebutkan pengguna.
- Pembelajaran: Jelaskan wawasan teknis atau pemahaman kebutuhan pengguna yang berkaitan langsung dengan aktivitas hari ini; hindari pernyataan generik.
- Kendala: Rumuskan secara realistis dan profesional. Jika pengguna tidak menyebut kendala, gunakan formulasi wajar yang bervariasi (mis. perlunya pengecekan query, validasi data, penyesuaian struktur data, atau pengujian fitur) tanpa mengarang bug/error/keterlambatan.
- Larangan: Jangan mengubah maksud pengguna, jangan mengarang angka/teknologi/detail, dan jangan menambah pembukaan, kesimpulan, atau saran di luar struktur JSON.
```

---

## Verifikasi Selector DOM Portal
Selector form berada terpusat di [src/content/selectors.js](./src/content/selectors.js) dengan fallback berlapis (`placeholder` Vuetify 3 → `aria-labelledby` → teks `<label>` → urutan posisi textarea di [src/content/index.js](./src/content/index.js)). Jika struktur HTML portal Kemnaker berubah:
1. Buka halaman form laporan harian di `monev.maganghub.kemnaker.go.id`.
2. Klik kanan pada kolom teks/checklist → **Inspect** untuk melihat atribut `placeholder`, `name`, atau `id`.
3. Perbarui daftar selector di `src/content/selectors.js`, jalankan `npm run build`, lalu klik **Reload** pada ekstensi di `chrome://extensions`.

## Keamanan & Privasi
- Gemini API Key hanya disimpan di `chrome.storage.local` dan dikirim langsung ke `https://generativelanguage.googleapis.com` melalui header `x-goog-api-key`.
- Ekstensi tidak membaca atau menyimpan kredensial akun Kemnaker pengguna.
- Ekstensi tidak pernah melakukan auto-submit.
- Selengkapnya baca [PRIVACY.md](./PRIVACY.md).
