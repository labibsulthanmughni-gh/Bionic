import { Calendar, CheckCircle2, Play } from "lucide-react";

const JADWAL_MINGGUAN = [
  {
    id: "JOB-001",
    tanggal: "2027-01-04",
    shift: "Shift 1",
    produk: "219 — Brownie Chocochips 10g",
    batch: 15,
    mesin: "M01 (Packing 1)",
    status: "SPK Terbit",
  },
  {
    id: "JOB-002",
    tanggal: "2027-01-04",
    shift: "Shift 2",
    produk: "24 — Ubi Ungu 50g",
    batch: 4,
    mesin: "M02 (Packing 2)",
    status: "Terjadwal",
  },
  {
    id: "JOB-003",
    tanggal: "2027-01-05",
    shift: "Shift 1",
    produk: "25 — Ubi Kuning 50g",
    batch: 3,
    mesin: "M01 (Packing 1)",
    status: "Bahan Kurang",
  },
];

export default function PlanningPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            Production Planning
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Susun rencana mingguan, cek ketersediaan bahan, dan terbitkan SPK.
          </p>
        </div>

        <button
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          type="button"
        >
          <Play className="h-3.5 w-3.5" />
          Generate Jadwal Otomatis
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Job ID</th>
              <th className="px-4 py-3 font-semibold">Tanggal</th>
              <th className="px-4 py-3 font-semibold">Shift</th>
              <th className="px-4 py-3 font-semibold">Produk</th>
              <th className="px-4 py-3 text-right font-semibold">Batch</th>
              <th className="px-4 py-3 font-semibold">Mesin</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {JADWAL_MINGGUAN.map((row) => (
              <tr
                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                key={row.id}
              >
                <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {row.id}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600 tabular-nums dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {row.tanggal}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {row.shift}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                  {row.produk}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                  {row.batch}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {row.mesin}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      row.status === "SPK Terbit"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : row.status === "Terjadwal"
                          ? "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    {row.status === "SPK Terbit" && (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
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
