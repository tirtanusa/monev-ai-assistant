# AGENTS.md — Monev Maganghub AI Assistant

Panduan kerja untuk AI coding agent dan kontributor saat mengembangkan repositori ini.

---

## 1. Tujuan Proyek
Membangun Chrome Extension (Manifest V3) untuk membantu peserta magang merumuskan laporan harian menggunakan **Gemini API (BYOK)** dan mengisikannya ke form `monev.maganghub.kemnaker.go.id` secara aman (*human-in-the-loop*).

Baca `PRD.md` untuk kebutuhan produk dan `DESIGN.md` untuk arsitektur teknis sebelum mengubah kode.

---

## 2. Tech Stack & Struktur yang Direncanakan
- **Platform:** Chrome Extension Manifest V3 (`manifest.json`).
- **Frontend Popup:** React + JavaScript + Tailwind CSS (dibuild dengan Vite).
- **Storage:** `chrome.storage.local` (API key, profil magang, maks. 5 riwayat terakhir).
- **AI Provider:** Google Gemini REST API (`generateContent` dengan JSON `responseSchema`).

Struktur direktori yang disarankan:
```text
src/
├── popup/           # UI React Popup (Onboarding, Setup, Generator, Preview/Copy)
├── content/         # Content script untuk DOM injection di monev.maganghub.kemnaker.go.id
├── services/        # Client Gemini API & helper chrome.storage.local
├── types/           # Shared JSDoc typedefs & konstanta skema (StorageSchema, MessagePayload, dll.)
└── manifest.json    # Konfigurasi MV3 (permissions: storage, activeTab; host_permissions)
```

---

## 3. Aturan Keamanan & Privasi (Wajib Dipatuhi)
1. **Dilarang Auto-Submit:** Content script hanya boleh mengisi field teks dan mencentang checklist. **Jangan pernah** mengklik tombol Submit secara otomatis.
2. **Privasi API Key:** Gemini API Key milik pengguna hanya boleh disimpan di `chrome.storage.local` dan dikirim langsung ke `https://generativelanguage.googleapis.com`. Jangan pernah log API key ke `console.log` atau mengirimkannya ke server lain.
3. **Minimal Permissions:** Gunakan permission seminimal mungkin di `manifest.json` (`storage`, `activeTab`, `scripting`, `sidePanel`, dan `host_permissions` terbatas pada `https://monev.maganghub.kemnaker.go.id/*` serta `https://generativelanguage.googleapis.com/*`).
4. **Tanpa Kredensial Portal:** Extension tidak boleh membaca, menyimpan, atau meminta username/password akun Kemnaker pengguna.

---

## 4. Standar Kode & Pengembangan
- **Konsistensi Struktur Data (JSDoc):** Dokumentasikan bentuk payload pesan antara Popup dan Content Script serta skema `chrome.storage.local` menggunakan JSDoc yang jelas.
- **DOM Manipulation yang Aman:**
  - Selalu cek keberadaan elemen (`null` check) sebelum mengisi nilai.
  - Gunakan dispatch event `input` dan `change` (`bubbles: true`) agar perubahan nilai terdeteksi oleh framework frontend target.
  - Jangan mengasumsikan selector DOM tanpa verifikasi; simpan seluruh selector pada satu file/objek konfigurasi terpisah di `src/content/` agar mudah diperbarui jika portal Kemnaker berubah.
- **Fallback UX:** Jika `chrome.tabs.sendMessage` gagal atau elemen tidak ditemukan, Popup harus tetap menampilkan hasil generate AI dengan tombol *Copy* manual.
- **Bahasa UI:** Seluruh teks antarmuka pengguna (label, tombol, pesan error) menggunakan **Bahasa Indonesia** yang jelas dan ringkas.

---

## 5. Checklist Verifikasi Sebelum Selesai
Setiap kali membuat perubahan kode, pastikan:
- `npm run build` (atau build Vite) berjalan sukses tanpa error bundler.
- Output `dist/` memuat `manifest.json` yang valid untuk Chrome Extension Manifest V3.
- Tidak ada API key hardcoded atau `console.log` sensitif yang tertinggal.
