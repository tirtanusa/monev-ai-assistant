import { ShieldCheck, ArrowRight } from 'lucide-react';

/**
 * Layar pengantar (Welcome / Onboarding) untuk pengguna pertama kali.
 * @param {{ onStart: () => void }} props
 */
export default function OnboardingView({ onStart }) {
  return (
    <div className="flex min-h-[420px] flex-col justify-between p-5">
      <div className="space-y-5">
        <div className="border-b border-hairline pb-4">
          <div className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
            <span>Monev Maganghub</span>
          </div>
          <h1 className="mt-2.5 text-lg font-semibold tracking-tight text-ink">
            Asisten Laporan Harian
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Ubah catatan singkat pekerjaan menjadi isian laporan terstruktur, lalu masukkan ke form portal tanpa menekan Submit otomatis.
          </p>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline bg-surface px-3.5 text-xs">
          <div className="py-2.5">
            <div className="font-semibold text-ink">Tulis poin singkat</div>
            <p className="mt-0.5 text-ink-muted">
              Pilih status kehadiran lalu catat pekerjaan atau alasan hari ini.
            </p>
          </div>
          <div className="py-2.5">
            <div className="font-semibold text-ink">AI menyusun sesuai batas portal</div>
            <p className="mt-0.5 text-ink-muted">
              Setiap kolom dirumuskan minimal 100 karakter sesuai profil magang Anda.
            </p>
          </div>
          <div className="py-2.5">
            <div className="font-semibold text-ink">Tinjau dan kirim sendiri</div>
            <p className="mt-0.5 text-ink-muted">
              Form terisi otomatis, tetapi keputusan Submit tetap di tangan Anda.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-hairline bg-surface p-3 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div className="space-y-1 leading-relaxed">
            <p>
              <strong className="font-medium text-ink">Privasi lokal:</strong> API Key dan riwayat hanya disimpan di browser Anda, tanpa server perantara.
            </p>
            <p>
              <strong className="font-medium text-ink">Tips profil:</strong> Samakan Posisi dan Divisi dengan akun Maganghub agar istilah laporan tepat.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
      >
        <span>Mulai Pengaturan</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
