export default function RosterPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
        Roster &amp; Penugasan Pekerja
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Generate jadwal shift otomatis (3 Shift &amp; Long Shift), cek kemampuan
        mesin, cuti, dan batas lembur.
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        Prototype Roster Pekerja siap dihubungkan dengan domain engine pada
        Fase 3–4.
      </div>
    </div>
  );
}
