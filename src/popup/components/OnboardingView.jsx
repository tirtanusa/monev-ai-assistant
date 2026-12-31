import { ShieldCheck, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * Layar pengantar (Welcome / Onboarding) untuk pengguna pertama kali.
 * @param {{ onStart: () => void }} props
 */
export default function OnboardingView({ onStart }) {
  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium text-blue-100">
          <Sparkles className="h-4 w-4" />
          <span>Selamat Datang</span>
        </div>
        <h1 className="mt-1 text-base font-bold leading-snug">
          Monev Maganghub AI Assistant
        </h1>
        <p className="mt-1 text-xs text-blue-100 leading-relaxed">
          Ubah poin aktivitas singkat menjadi laporan harian rapi dalam hitungan detik.
        </p>
      </div>

      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
        <h2 className="font-semibold text-slate-900">Cara Kerja (3 Langkah):</h2>
        <ol className="space-y-2">
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-700">1</span>
            <span>Tulis poin singkat pekerjaan hari ini di Popup.</span>
          </li>
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-700">2</span>
            <span>Gemini AI menyusun 3 kolom: <strong>Uraian</strong>, <strong>Pembelajaran</strong>, dan <strong>Kendala</strong>.</span>
          </li>
          <li className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-700">3</span>
            <span>Form terisi otomatis. Anda tetap meninjau dan menekan <strong>Submit</strong> sendiri.</span>
          </li>
        </ol>
      </div>

      <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>
            <strong>Privasi Terjaga:</strong> Gemini API Key Anda hanya disimpan di browser lokal (<code>chrome.storage.local</code>) dan tidak pernah dikirim ke server pihak ketiga selain Google Gemini.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>
            <strong>Tips Pengisian Profil:</strong> Sesuaikan <strong>Posisi (Role)</strong> dan <strong>Divisi</strong> dengan posisi magang Anda di akun Maganghub agar gaya bahasa AI akurat.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 cursor-pointer"
      >
        <span>Mulai Setup</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
