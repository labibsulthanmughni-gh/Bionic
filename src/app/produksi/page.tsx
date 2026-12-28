import { Plus } from "lucide-react";

const HASIL_PRODUKSI = [
  {
    kodeBatch: "3622601219",
    noSpk: "008/219/47/G012632802/12",
    shift: "Shift 1",
    mesin: "M01",
    karton: 740,
    receh: 0,
    totalPcs: 44_400,
    rejectPcs: 120,
    downtimeMenit: 15,
    status: "Menunggu FG",
  },
  {
    kodeBatch: "3612601024",
    noSpk: "009/24/1027/CONTOH-F24/12",
    shift: "Shift 2",
    mesin: "M02",
    karton: 500,
    receh: 0,
    totalPcs: 12_000,
    rejectPcs: 45,
    downtimeMenit: 0,
    status: "Terverifikasi",
  },
];

export default function ProduksiPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            Laporan Produksi per Shift
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Catat hasil batch, juldate, expired, reject, dan downtime mesin.
          </p>
        </div>

        <button
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          type="button"
        >
          <Plus className="h-3.5 w-3.5" />
          Input Laporan Shift
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Kode Batch</th>
              <th className="px-4 py-3 font-semibold">No. SPK</th>
              <th className="px-4 py-3 font-semibold">Shift / Mesin</th>
              <th className="px-4 py-3 text-right font-semibold">Karton</th>
              <th className="px-4 py-3 text-right font-semibold">Total Pcs</th>
              <th className="px-4 py-3 text-right font-semibold">Reject</th>
              <th className="px-4 py-3 text-right font-semibold">Downtime</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {HASIL_PRODUKSI.map((row) => (
              <tr
                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                key={row.kodeBatch}
              >
                <td className="px-4 py-3 font-mono font-semibold text-teal-700 dark:text-teal-400">
                  {row.kodeBatch}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                  {row.noSpk}
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {row.shift} • {row.mesin}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {row.karton.toLocaleString("id-ID")}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                  {row.totalPcs.toLocaleString("id-ID")}
                </td>
                <td className="px-4 py-3 text-right font-mono text-rose-600 tabular-nums dark:text-rose-400">
                  {row.rejectPcs}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {row.downtimeMenit} mnt
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      row.status === "Terverifikasi"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
