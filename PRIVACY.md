# Kebijakan Privasi — Monev Maganghub AI Assistant

**Terakhir diperbarui:** 31 Desember 2026

**Monev Maganghub AI Assistant** adalah ekstensi browser *open-source* dengan prinsip *local-first* dan *Bring Your Own Key (BYOK)*. Dokumen ini menjelaskan bagaimana ekstensi memproses dan menyimpan data Anda.

---

## 1. Data yang Disimpan Secara Lokal
Seluruh data berikut **hanya disimpan di perangkat Anda** menggunakan `chrome.storage.local` dan tidak pernah dikirim ke server pengembang:
- **Gemini API Key:** Disimpan lokal untuk mengautentikasi permintaan langsung dari browser Anda ke Google Gemini API.
- **Profil & Preferensi Magang:** Posisi (`role`), divisi (`division`), gaya bahasa, serta *System Instruction* tambahan opsional.
- **Riwayat & Draft Terakhir:** Maksimal 5 entri hasil generate terakhir (`recentLogs`), draft hasil terakhir (`lastDraft`), dan halaman terakhir yang dibuka (`lastView`).

## 2. Komunikasi dengan Layanan Eksternal
- **Google Gemini API (`https://generativelanguage.googleapis.com`):** Saat Anda menekan tombol **Generate**, catatan singkat yang Anda ketik beserta konteks profil/riwayat dikirim langsung dari browser ke endpoint resmi Google Gemini menggunakan API Key Anda sendiri melalui header `x-goog-api-key`. Pemrosesan data di sisi Google tunduk pada ketentuan dan kebijakan privasi Google AI / Gemini API.
- **Portal Monev (`https://monev.maganghub.kemnaker.go.id`):** Ekstensi hanya berinteraksi dengan elemen form laporan harian di tab aktif untuk mengisikan teks hasil generate dan mencentang konfirmasi.

## 3. Data yang Tidak Pernah Dikumpulkan
Ekstensi ini **tidak pernah**:
- Mengumpulkan analitik, telemetri, atau pelacakan penggunaan.
- Mengirimkan API Key atau laporan Anda ke server pengembang maupun pihak ketiga selain Google Gemini API.
- Membaca, meminta, atau menyimpan username, password, maupun cookie/token sesi akun Kemnaker Anda.
- Menekan tombol **Submit** secara otomatis (*human-in-the-loop* sepenuhnya).

## 4. Penggunaan Izin (*Permissions*)
- `storage`: Menyimpan pengaturan, API Key, draft, dan riwayat secara lokal di browser.
- `activeTab` & `scripting`: Mendeteksi apakah tab aktif adalah `monev.maganghub.kemnaker.go.id` dan menyuntikkan skrip pengisi form saat diminta.
- `sidePanel`: Menyediakan tampilan panel samping opsional agar Anda dapat menyalin hasil secara manual tanpa jendela tertutup.

## 5. Penghapusan Data
Anda memiliki kendali penuh atas data Anda. Seluruh data lokal dapat dihapus kapan saja melalui tombol **Hapus Semua** pada menu Riwayat, atau dengan menghapus ekstensi dari `chrome://extensions` / `brave://extensions`.
