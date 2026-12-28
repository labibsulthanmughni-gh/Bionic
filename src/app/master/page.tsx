export default function MasterPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
        Data Master &amp; Pengaturan
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Kelola Master Produk, Bahan Baku (RM), Formula &amp; BOM, Satuan &amp;
        Konversi, Mesin, Jam Kerja, dan User.
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        Prototype Master Data &amp; Pengaturan siap dihubungkan dengan Google
        Sheets pada Fase 3–4.
      </div>
    </div>
  );
}
