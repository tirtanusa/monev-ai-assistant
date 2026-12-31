# Technical & Design Specification (DESIGN.md)

## 1. Gambaran Arsitektur
Extension menggunakan arsitektur **Chrome Extension Manifest V3** dengan dua komponen utama yang berkomunikasi via `chrome.tabs.sendMessage`:

```
┌──────────────────────────────────────────────────────────┐
│  Popup UI (Vite + React + JavaScript + Tailwind CSS)     │
│  - Setup Page (Gemini API Key, Profil, Gaya Bahasa)      │
│  - Main Page (Input singkat, Generate, Preview/Fallback) │
│  - History Drawer (3–5 riwayat terakhir)                 │
└──────────────┬───────────────────────────┬───────────────┘
               │ fetch()                   │ chrome.tabs.sendMessage
               ▼                           ▼
┌──────────────────────────┐  ┌────────────────────────────┐
│  Google Gemini API       │  │  Content Script            │
│  (generativelanguage     │  │  (Injected pada            │
│   .googleapis.com)       │  │   monev.maganghub          │
│  - Structured JSON       │  │   .kemnaker.go.id/*)       │
└──────────────────────────┘  │  - Query DOM elements      │
                              │  - Set value + dispatch    │
                              │    input/change events     │
                              │  - Toggle checklist        │
                              └────────────────────────────┘
```

*Catatan: Semua data persisten disimpan di `chrome.storage.local`. Tidak diperlukan background service worker yang berat pada MVP karena panggilan API dilakukan langsung dari Popup saat terbuka.*

---

## 2. Tech Stack
- **Build Tool:** Vite (dengan `@crxjs/vite-plugin` atau konfigurasi multi-entry Vite untuk MV3).
- **UI Framework:** React 18+ & JavaScript (`.js` / `.jsx`).
- **Styling:** Tailwind CSS (lebar Popup standar `380px`–`400px`).
- **AI SDK / HTTP:** `fetch` langsung ke endpoint REST Gemini (`generateContent` dengan `responseMimeType: "application/json"` dan `responseSchema`), agar bundle tetap ringan tanpa dependensi SDK besar.

---

## 3. Skema Penyimpanan (`chrome.storage.local`)

```typescript
export type ToneStyle = 'formal' | 'semi-formal' | 'ringkas';

export interface UserProfile {
  role: string;       // contoh: "Full-Stack Web Developer"
  division?: string;  // contoh: "Engineering / IT"
  tone: ToneStyle;
}

export interface LogEntry {
  id: string;
  date: string;       // ISO date (YYYY-MM-DD)
  rawInput: string;
  uraianAktivitas: string;
  pembelajaran: string;
  kendala: string;
}

export interface StorageSchema {
  geminiApiKey: string;
  profile: UserProfile;
  recentLogs: LogEntry[]; // Maksimal 5 entri terakhir (FIFO)
}
```

---

## 4. Desain Integrasi Gemini API

### Endpoint & Model
- **Model Default:** `gemini-helium` (cepat, hemat token, mendukung structured output JSON dengan baik).
- **Auth:** Header `x-goog-api-key: <API_KEY>` atau query parameter sesuai spesifikasi REST Gemini API.

### System Instruction & Prompt Context
Prompt disusun dari 3 bagian:
1. **System Instruction:** Peran sebagai asisten penyusun laporan harian magang profesional berbahasa Indonesia yang objektif dan natural.
2. **Konteks Pengguna:**
   - Posisi/Divisi: `profile.role`
   - Gaya bahasa: `profile.tone`
   - Riwayat 3–5 hari terakhir (`recentLogs` ringkas) dengan instruksi untuk **menjaga konsistensi konteks proyek** namun **menghindari pengulangan kalimat pembuka yang sama**.
3. **Input Harian:** Catatan singkat dari user.

### Structured Output (`responseSchema`) & Aturan Panjang Teks
Setiap field output **wajib memiliki panjang minimal 100 karakter** (diinstruksikan pada system prompt dan divalidasi di UI). Skema output menyesuaikan jenis kehadiran:
- **Hadir (`hadir` — 3 kolom):**
  - `uraian_aktivitas` (string, min. 100 karakter): Penjelasan rapi dan jelas tentang pekerjaan yang dilakukan hari ini.
  - `pembelajaran` (string, min. 100 karakter): Poin teknis atau soft-skill yang dipelajari dari aktivitas tersebut.
  - `kendala` (string, min. 100 karakter): Hambatan yang dialami secara wajar (jika tidak ada kendala, rumuskan kalimat lengkap minimal 100 karakter yang menjelaskan seluruh tugas berjalan sesuai rencana).
- **Tidak Hadir dengan Keterangan (`tidak_hadir` — 1 kolom):**
  - `keterangan` (string, min. 100 karakter): Penjelasan sopan dan lengkap mengenai alasan ketidakhadiran (mis. sakit, izin keluarga, atau keperluan akademik) beserta rencana tindak lanjut pekerjaan.

---

## 5. Desain Content Script & Interaksi DOM

### Target Host
`https://monev.maganghub.kemnaker.go.id/*`

### Strategi Pengisian Form (Vuetify 3 DOM)
> [!NOTE]
> Portal `monev.maganghub.kemnaker.go.id` menggunakan **Vuetify 3** (`textarea.v-field__input`, ID dinamis `input-v-*` tanpa atribut `name`). Selector utama dicocokkan melalui `placeholder` spesifik di `src/content/selectors.js`:
> - Hadir: `"Tulis uraian aktivitas minimal 100 karakter"`, `"Tulis ilmu/pembelajaran yang diperoleh minimal 100 karakter"`, `"Tulis kendala/hambatan yang dialami minimal 100 karakter"`
> - Tidak Hadir: `"Tulis alasan tidak hadir minimal 100 karakter"`

Prinsip implementasi di Content Script:
1. **Validasi Halaman:** Cek apakah elemen form target tersedia di DOM sebelum mengisi. Jika tidak ditemukan, kembalikan status `{ ok: false, reason: 'FORM_NOT_FOUND' }` ke Popup.
2. **Event Dispatching Aman:** Banyak framework frontend modern (React/Vue/Livewire) mengabaikan perubahan `.value = ...` secara langsung. Gunakan helper yang memanggil native value setter lalu men-dispatch event `input` dan `change` (`{ bubbles: true }`).
3. **Checklist:** Cari elemen checkbox target; hanya klik jika `!checkbox.checked` agar tidak malah melakukan *uncheck*.
4. **No Auto-Submit:** Content script **dilarang** memicu `.click()` pada tombol Submit atau `.submit()` pada `<form>`.

---

## 6. Desain UI Popup (Wireframe Konseptual)

Lebar: `380px`, tinggi fleksibel (`min-h-[420px]`, `max-h-[580px]`).

### State 0: Layar Welcome / Onboarding (Khusus First-Time User)
- Ditampilkan sekali saat `geminiApiKey` belum tersimpan (dengan tombol **Mulai Setup**).
- Berisi ringkasan 3 langkah cara kerja (*Tulis poin → AI susun 3 kolom → Auto-fill aman tanpa auto-submit*), catatan privasi lokal, serta penjelasan singkat agar pengguna mengisi **Posisi** & **Divisi** sesuai posisi magang di Maganghub.

### State 1: Halaman Setup / Settings (Tab atau Gear Icon)
- Input **Gemini API Key** (tipe password dengan toggle show/hide + link ke Google AI Studio).
- Input **Posisi (`role`)** & **Divisi (`division`)** dilengkapi *quick-select preset chips* (mis. *Full-Stack Developer*, *UI/UX Designer*, *Data Analyst*, *Admin / Operasional*, *Marketing*) yang tetap bisa diedit bebas.
- Pilihan **Gaya Bahasa** (3 pill/radio button: Formal, Semi-Formal, Ringkas).
- Tombol **Simpan Pengaturan**.

### State 2: Halaman Utama (Generator)
- **Status Bar atas:** Indikator apakah tab aktif adalah `monev.maganghub.kemnaker.go.id` (Hijau: *Siap mengisi form* / Kuning: *Buka halaman Monev untuk auto-fill, atau copy manual*).
- **Input Area:** Textarea dengan placeholder contoh (*"Misal: fix bug auth, meeting tim, deploy staging"*).
- **Primary CTA:** Tombol **Generate & Isi Form** (menampilkan spinner saat memanggil Gemini).
- **Result / Fallback Card (muncul setelah generate):**
  - Status sukses (*"Form berhasil diisi! Silakan cek ulang dan klik Submit di halaman Monev."*).
  - Accordion/Preview 3 hasil (`Uraian Aktivitas`, `Pembelajaran`, `Kendala`) lengkap dengan tombol **Copy** per bagian sebagai cadangan jika auto-fill gagal atau tab bukan halaman Monev.

---

## 7. Penanganan Error
- **API Key Invalid / Quota Habis (401/403/429):** Tampilkan pesan yang jelas dalam bahasa Indonesia dan arahkan ke halaman Settings atau cek kuota Google AI Studio.
- **Tab Bukan Halaman Monev:** Tetap izinkan user men-generate teks, lalu tampilkan hasil di Popup dengan tombol Copy Manual (tidak memblokir fitur AI).
- **Selector DOM Tidak Ditemukan:** Tampilkan notifikasi bahwa struktur halaman mungkin berubah, dan pertahankan hasil generate di Popup agar user tetap bisa copy-paste manual tanpa kehilangan hasil AI.
