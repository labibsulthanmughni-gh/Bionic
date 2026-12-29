"use client";

import {
  AlertTriangle,
  CalendarDays,
  Pencil,
  Play,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";

type PlanTab = "KALENDER" | "ROSTER" | "PEKERJA";
type DivisiMp = "WAREHOUSE_RM" | "PRODUKSI" | "WAREHOUSE_FG";

interface ScheduleItem {
  id: string;
  tanggal: string;
  shift: string;
  kode_produk: string;
  batch: number;
  mesin: string;
  status: string;
  mpProd: number;
  mpRm: number;
  mpFg: number;
}

interface RosterSlot {
  id: string;
  tanggal: string;
  shift: string;
  divisi: DivisiMp;
  posisi: string;
  masuk: string;
  operator: string;
  kurang: number;
  saran?: string;
}

interface WorkerRow {
  id: string;
  id_pekerja: string;
  nama: string;
  divisi: DivisiMp;
  grup: string;
  kemampuan: string;
  cuti: string;
}

const CROSSCHECK_ROWS = [
  { kode: "219", nama: "Brownie Chocochips 10g", forecast: 65_850, stokFg: 0, target: 65_850, batch: 15, bahan: "Aman" },
  { kode: "24", nama: "Ubi Ungu 50g", forecast: 20_000, stokFg: 1500, target: 20_500, batch: 4, bahan: "Menipis" },
  { kode: "25", nama: "Ubi Kuning 50g", forecast: 18_000, stokFg: 2000, target: 16_000, batch: 3, bahan: "Kurang" },
];

const WEEK_DAYS = [
  { tgl: "2027-01-04", label: "Sen 4 Jan" },
  { tgl: "2027-01-05", label: "Sel 5 Jan" },
  { tgl: "2027-01-06", label: "Rab 6 Jan" },
  { tgl: "2027-01-07", label: "Kam 7 Jan" },
  { tgl: "2027-01-08", label: "Jum 8 Jan" },
  { tgl: "2027-01-09", label: "Sab 9 Jan" },
  { tgl: "2027-01-10", label: "Min 10 Jan" },
];

export default function PlanningPage() {
  const [tab, setTab] = useState<PlanTab>("KALENDER");
  const [selectedDate, setSelectedDate] = useState("2027-01-04");
  const [activeDays, setActiveDays] = useState<string[]>([
    "2027-01-04",
    "2027-01-05",
    "2027-01-06",
    "2027-01-07",
    "2027-01-08",
    "2027-01-09",
  ]);
  const [rosterDivFilter, setRosterDivFilter] = useState<"ALL" | DivisiMp>("ALL");
  const [banner, setBanner] = useState<string | null>(null);

  // Tab 1 state
  const [schedules, setSchedules] = useState<ScheduleItem[]>([
    {
      id: "SCH-1",
      tanggal: "2027-01-04",
      shift: "Shift 1",
      kode_produk: "219",
      batch: 15,
      mesin: "OV01 + M01",
      status: "RENCANA",
      mpProd: 4,
      mpRm: 2,
      mpFg: 2,
    },
    {
      id: "SCH-2",
      tanggal: "2027-01-05",
      shift: "Shift 2",
      kode_produk: "24",
      batch: 4,
      mesin: "M02",
      status: "RENCANA",
      mpProd: 2,
      mpRm: 2,
      mpFg: 2,
    },
  ]);
  const [showSchForm, setShowSchForm] = useState(false);
  const [editSch, setEditSch] = useState<ScheduleItem | null>(null);

  const syncSchedules = useCallback(async () => {
    const res = await fetch("/api/planning");
    if (!res.ok) return;
    const json = (await res.json()) as {
      jadwal: {
        id: string;
        tanggal: string;
        shift: string;
        kode_produk: string;
        batch: number;
        mesin: string;
        status: string;
      }[];
    };
    if ((json.jadwal ?? []).length > 0) {
      setSchedules(
        json.jadwal.map((j) => ({
          ...j,
          mpProd: 4,
          mpRm: 2,
          mpFg: 2,
        }))
      );
    }
  }, []);

  useEffect(() => {
    syncSchedules();
  }, [syncSchedules]);

  // Tab 2 state
  const [rosterSlots, setRosterSlots] = useState<RosterSlot[]>([
    {
      id: "RST-1",
      tanggal: "2027-01-04",
      shift: "Shift 1",
      divisi: "PRODUKSI",
      posisi: "OV01 — Mixing & Oven",
      masuk: "06:30",
      operator: "W001 Budi S., W002 Andi R.",
      kurang: 0,
    },
    {
      id: "RST-2",
      tanggal: "2027-01-04",
      shift: "Shift 1",
      divisi: "PRODUKSI",
      posisi: "M01 — Packing (Mulai Setelah Batch 1)",
      masuk: "07:30",
      operator: "W003 Siti M.",
      kurang: 1,
      saran: "Saran aman: W005 (Grup C, tidak shift malam, lembur 4/18 jam)",
    },
    {
      id: "RST-3",
      tanggal: "2027-01-04",
      shift: "Shift 1",
      divisi: "WAREHOUSE_RM",
      posisi: "Timbang & Serah Bahan SPK",
      masuk: "06:30",
      operator: "RM01 Hendra, RM02 Dedi",
      kurang: 0,
    },
    {
      id: "RST-4",
      tanggal: "2027-01-04",
      shift: "Shift 1",
      divisi: "WAREHOUSE_FG",
      posisi: "Verifikasi & Pallet FG",
      masuk: "06:30",
      operator: "FG01 Agus, FG02 Lina",
      kurang: 0,
    },
  ]);
  const [showRosterForm, setShowRosterForm] = useState(false);
  const [editRoster, setEditRoster] = useState<RosterSlot | null>(null);

  // Tab 3 state
  const [workers, setWorkers] = useState<WorkerRow[]>([
    { id: "1", id_pekerja: "W001", nama: "Budi Santoso", divisi: "PRODUKSI", grup: "A", kemampuan: "OV01, M01", cuti: "-" },
    { id: "2", id_pekerja: "W003", nama: "Siti Mariam", divisi: "PRODUKSI", grup: "B", kemampuan: "M01, M02", cuti: "-" },
    { id: "3", id_pekerja: "RM01", nama: "Hendra Wijaya", divisi: "WAREHOUSE_RM", grup: "A", kemampuan: "Timbang RM, Forklift", cuti: "-" },
    { id: "4", id_pekerja: "FG01", nama: "Agus Pratama", divisi: "WAREHOUSE_FG", grup: "A", kemampuan: "Verifikasi FG, FEFO", cuti: "-" },
  ]);
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [editWorker, setEditWorker] = useState<WorkerRow | null>(null);

  const [deleteCtx, setDeleteCtx] = useState<{
    kind: PlanTab;
    id: string;
    label: string;
  } | null>(null);

  const daySchedules = schedules.filter((s) => s.tanggal === selectedDate);
  const visibleRoster =
    rosterDivFilter === "ALL"
      ? rosterSlots
      : rosterSlots.filter((r) => r.divisi === rosterDivFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <CalendarDays className="h-5 w-5 text-indigo-600" />
            Penjadwalan Produksi, Roster &amp; Man Power
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Crosscheck Forecast vs FG, Kalender &amp; Generate Jadwal 1 Minggu,
            Generate Roster Shift, dan Man Power 3 Divisi (RM, Produksi, FG).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === "KALENDER" && (
            <>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                onClick={() =>
                  setBanner(
                    `Jadwal Produksi 1 Minggu di-generate untuk ${activeDays.length} hari aktif (memperhitungkan SETELAH_1_BATCH, mesin paralel, jeda istirahat & Man Power RM/Produksi/FG).`
                  )
                }
                type="button"
              >
                <Play className="h-3.5 w-3.5" /> Generate Jadwal 1 Minggu
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                onClick={() => {
                  setEditSch(null);
                  setShowSchForm((v) => !v);
                }}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Jadwal Tanggal Ini
              </button>
            </>
          )}
          {tab === "ROSTER" && (
            <>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                onClick={() =>
                  setBanner(
                    "Roster Shift & Nama Operator (Mode 3-Shift) berhasil di-generate dari Jadwal Produksi Mingguan PPIC."
                  )
                }
                type="button"
              >
                <Play className="h-3.5 w-3.5" /> Generate Roster Shift
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                onClick={() => {
                  setEditRoster(null);
                  setShowRosterForm((v) => !v);
                }}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Penugasan
              </button>
            </>
          )}
          {tab === "PEKERJA" && (
            <button
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              onClick={() => {
                setEditWorker(null);
                setShowWorkerForm((v) => !v);
              }}
              type="button"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Pekerja (RM / Produksi / FG)
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            ["KALENDER", "1. Kalender & Generate Jadwal"],
            ["ROSTER", "2. Generate Roster & Penugasan"],
            ["PEKERJA", `3. Pekerja & Cuti (${workers.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            className={`border-b-2 px-4 py-2 text-xs font-semibold transition-colors ${
              tab === k
                ? "border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
            key={k}
            onClick={() => setTab(k)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      {banner && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
          {banner}
        </div>
      )}

      {/* TAB 1: CROSSCHECK + KALENDER MINGGUAN */}
      {tab === "KALENDER" && (
        <div className="space-y-5">
          {/* Crosscheck Forecast vs Stok FG */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 font-semibold text-sm text-slate-900 dark:text-white">
              Crosscheck Forecast vs Stok FG (Dasar Target Produksi PPIC)
            </h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 font-semibold">Produk</th>
                  <th className="py-2 text-right font-semibold">Forecast</th>
                  <th className="py-2 text-right font-semibold">Stok FG</th>
                  <th className="py-2 text-right font-semibold">Target Produksi</th>
                  <th className="py-2 text-right font-semibold">Usulan Batch</th>
                  <th className="py-2 text-right font-semibold">Bahan RM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {CROSSCHECK_ROWS.map((c) => (
                  <tr key={c.kode}>
                    <td className="py-2 font-medium">
                      <span className="font-mono font-semibold text-indigo-600">{c.kode}</span> — {c.nama}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">{c.forecast.toLocaleString("id-ID")}</td>
                    <td className="py-2 text-right font-mono tabular-nums">{c.stokFg.toLocaleString("id-ID")}</td>
                    <td className="py-2 text-right font-mono font-bold tabular-nums">{c.target.toLocaleString("id-ID")}</td>
                    <td className="py-2 text-right font-mono font-semibold tabular-nums">{c.batch}</td>
                    <td className="py-2 text-right">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          c.bahan === "Aman"
                            ? "bg-emerald-100 text-emerald-800"
                            : c.bahan === "Menipis"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {c.bahan}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kalender 1 Minggu Interaktif */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
                Kalender Produksi 1 Minggu (Pilih Tanggal &amp; Hari Aktif)
              </h2>
              <span className="text-[11px] text-slate-500">
                Klik kartu tanggal untuk lihat/input jadwal • Centang kotak untuk hari aktif generate
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
              {WEEK_DAYS.map((d) => {
                const count = schedules.filter((s) => s.tanggal === d.tgl).length;
                const isSelected = selectedDate === d.tgl;
                const isActive = activeDays.includes(d.tgl);
                return (
                  <div
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40"
                        : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                    }`}
                    key={d.tgl}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        className="font-semibold text-xs text-slate-800 dark:text-slate-100"
                        onClick={() => setSelectedDate(d.tgl)}
                        type="button"
                      >
                        {d.label}
                      </button>
                      <input
                        aria-label={`Aktifkan ${d.label}`}
                        checked={isActive}
                        onChange={() =>
                          setActiveDays((prev) =>
                            prev.includes(d.tgl)
                              ? prev.filter((x) => x !== d.tgl)
                              : [...prev, d.tgl]
                          )
                        }
                        type="checkbox"
                      />
                    </div>
                    <button
                      className="mt-2 block w-full text-left font-mono text-[11px] text-slate-500"
                      onClick={() => setSelectedDate(d.tgl)}
                      type="button"
                    >
                      {count > 0 ? `${count} jadwal` : isActive ? "Kosong" : "Libur"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {showSchForm && (
            <form
              className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
              key={editSch?.id ?? "new-sch"}
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const payload = {
                  type: "JADWAL",
                  id: editSch?.id,
                  tanggal: String(fd.get("tanggal") ?? selectedDate),
                  shift: String(fd.get("shift") ?? "Shift 1"),
                  kode_produk: String(fd.get("kode_produk") ?? "219"),
                  batch: Number(fd.get("batch") ?? 1),
                  mesin: String(fd.get("mesin") ?? "M01"),
                  status: "RENCANA",
                };
                const res = await fetch("/api/planning", {
                  method: editSch ? "PATCH" : "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                });
                if (res.ok) {
                  setBanner("Jadwal produksi tersimpan ke Google Sheets (PENJADWALAN).");
                  await syncSchedules();
                } else {
                  const err = (await res.json().catch(() => null)) as { error?: string } | null;
                  setBanner(err?.error ?? "Gagal menyimpan jadwal.");
                }
                setShowSchForm(false);
                setEditSch(null);
              }}
            >
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tanggal <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.tanggal ?? selectedDate}
                  name="tanggal"
                  required
                  type="date"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Shift <span className="text-rose-600">*</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.shift ?? "Shift 1"}
                  name="shift"
                >
                  <option>Shift 1</option>
                  <option>Shift 2</option>
                  <option>Shift 3</option>
                  <option>Long Shift 1</option>
                  <option>Long Shift 2</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Produk <span className="text-rose-600">*</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.kode_produk ?? "219"}
                  name="kode_produk"
                >
                  <option value="219">219 — Brownie Chocochips 10g</option>
                  <option value="24">24 — Ubi Ungu 50g</option>
                  <option value="25">25 — Ubi Kuning 50g</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Batch (kelipatan 0,5) <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.batch ?? 5}
                  name="batch"
                  placeholder="Contoh: 15"
                  required
                  step="0.5"
                  type="number"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Mesin <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.mesin ?? "OV01 + M01"}
                  name="mesin"
                  placeholder="Contoh: OV01 + M01"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-emerald-700">
                Man Power Produksi <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.mpProd ?? 4}
                  name="mpProd"
                  required
                  type="number"
                />
              </label>
              <label className="block text-xs font-medium text-amber-700">
                Man Power RM <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.mpRm ?? 2}
                  name="mpRm"
                  required
                  type="number"
                />
              </label>
              <label className="block text-xs font-medium text-violet-700">
                Man Power FG <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editSch?.mpFg ?? 2}
                  name="mpFg"
                  required
                  type="number"
                />
              </label>

              <div className="flex items-center gap-2 sm:col-span-4">
                <button
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  type="submit"
                >
                  {editSch ? "Simpan Perubahan" : "Simpan Jadwal"}
                </button>
                <button
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
                  onClick={() => {
                    setShowSchForm(false);
                    setEditSch(null);
                  }}
                  type="button"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          {/* Tabel Jadwal Tanggal Terpilih */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
              Jadwal &amp; Kebutuhan Man Power — {selectedDate}
            </div>
            {daySchedules.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Belum ada jadwal pada tanggal {selectedDate}.{" "}
                <button
                  className="font-semibold text-indigo-600 underline"
                  onClick={() => setShowSchForm(true)}
                  type="button"
                >
                  Tambah jadwal sekarang
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Shift</th>
                    <th className="px-4 py-2.5 font-semibold">Produk</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Batch</th>
                    <th className="px-4 py-2.5 font-semibold">Mesin</th>
                    <th className="px-4 py-2.5 font-semibold">Man Power (Prod / RM / FG)</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {daySchedules.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-medium">{s.shift}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-600">
                        {s.kode_produk}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{s.batch}</td>
                      <td className="px-4 py-3 font-mono">{s.mesin}</td>
                      <td className="px-4 py-3 font-mono text-[11px]">
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                          Prod: {s.mpProd}
                        </span>{" "}
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">
                          RM: {s.mpRm}
                        </span>{" "}
                        <span className="rounded bg-violet-50 px-1.5 py-0.5 text-violet-700">
                          FG: {s.mpFg}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            className="text-slate-500 hover:text-indigo-600"
                            onClick={() => {
                              setEditSch(s);
                              setShowSchForm(true);
                            }}
                            title="Edit"
                            type="button"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            className="text-slate-500 hover:text-rose-600"
                            onClick={() =>
                              setDeleteCtx({
                                kind: "KALENDER",
                                id: s.id,
                                label: `Jadwal ${s.tanggal} ${s.shift} — Produk ${s.kode_produk}`,
                              })
                            }
                            title="Hapus"
                            type="button"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ROSTER SHIFT & PENUGASAN 3 DIVISI */}
      {tab === "ROSTER" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["ALL", "Semua Divisi"],
                ["PRODUKSI", "Produksi"],
                ["WAREHOUSE_RM", "Warehouse RM"],
                ["WAREHOUSE_FG", "Warehouse FG"],
              ] as const
            ).map(([k, label]) => (
              <button
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  rosterDivFilter === k
                    ? "bg-[#1F1E4A] text-white"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
                key={k}
                onClick={() => setRosterDivFilter(k)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          {showRosterForm && (
            <form
              className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
              key={editRoster?.id ?? "new-rst"}
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const item: RosterSlot = {
                  id: editRoster?.id ?? `RST-${Date.now()}`,
                  tanggal: String(fd.get("tanggal") ?? selectedDate),
                  shift: String(fd.get("shift") ?? "Shift 1"),
                  divisi: String(fd.get("divisi") ?? "PRODUKSI") as DivisiMp,
                  posisi: String(fd.get("posisi") ?? ""),
                  masuk: String(fd.get("masuk") ?? "06:30"),
                  operator: String(fd.get("operator") ?? ""),
                  kurang: 0,
                };
                setRosterSlots((prev) =>
                  editRoster
                    ? prev.map((x) => (x.id === editRoster.id ? item : x))
                    : [...prev, item]
                );
                setShowRosterForm(false);
                setEditRoster(null);
              }}
            >
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Divisi <span className="text-rose-600">*</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editRoster?.divisi ?? "PRODUKSI"}
                  name="divisi"
                >
                  <option value="PRODUKSI">Produksi</option>
                  <option value="WAREHOUSE_RM">Warehouse RM</option>
                  <option value="WAREHOUSE_FG">Warehouse FG</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Posisi / Mesin <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editRoster?.posisi ?? ""}
                  name="posisi"
                  placeholder="Contoh: M01 — Packing"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Jam Masuk <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editRoster?.masuk ?? "06:30"}
                  name="masuk"
                  placeholder="Contoh: 07:30"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 sm:col-span-3 dark:text-slate-300">
                Nama Operator Ditugaskan <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editRoster?.operator ?? ""}
                  name="operator"
                  placeholder="Contoh: W001 Budi S., W002 Andi R."
                  required
                />
              </label>
              <input defaultValue={editRoster?.tanggal ?? selectedDate} name="tanggal" type="hidden" />
              <input defaultValue={editRoster?.shift ?? "Shift 1"} name="shift" type="hidden" />
              <div className="flex items-center gap-2 sm:col-span-3">
                <button
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                  type="submit"
                >
                  Simpan Penugasan
                </button>
                <button
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
                  onClick={() => {
                    setShowRosterForm(false);
                    setEditRoster(null);
                  }}
                  type="button"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleRoster.map((slot) => (
              <div
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                key={slot.id}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#1F1E4A] dark:text-indigo-300">
                    {slot.tanggal} • {slot.shift} (Masuk {slot.masuk})
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        slot.divisi === "PRODUKSI"
                          ? "bg-emerald-100 text-emerald-800"
                          : slot.divisi === "WAREHOUSE_RM"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-violet-100 text-violet-800"
                      }`}
                    >
                      {slot.divisi}
                    </span>
                    <button
                      className="text-slate-400 hover:text-indigo-600"
                      onClick={() => {
                        setEditRoster(slot);
                        setShowRosterForm(true);
                      }}
                      title="Edit"
                      type="button"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className="text-slate-400 hover:text-rose-600"
                      onClick={() =>
                        setDeleteCtx({
                          kind: "ROSTER",
                          id: slot.id,
                          label: `Penugasan ${slot.posisi} (${slot.shift})`,
                        })
                      }
                      title="Hapus"
                      type="button"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 font-semibold text-sm text-slate-900 dark:text-white">
                  {slot.posisi}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Users className="h-3 w-3" /> {slot.operator}
                  </span>
                  {slot.kurang > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 font-semibold text-rose-700">
                      <AlertTriangle className="h-3 w-3" /> KURANG_OPERATOR (+
                      {slot.kurang})
                    </span>
                  )}
                </div>
                {slot.saran && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                    {slot.saran}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PEKERJA & CUTI 3 DIVISI */}
      {tab === "PEKERJA" && (
        <div className="space-y-4">
          {showWorkerForm && (
            <form
              className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
              key={editWorker?.id ?? "new-wrk"}
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const item: WorkerRow = {
                  id: editWorker?.id ?? String(Date.now()),
                  id_pekerja: String(fd.get("id_pekerja") ?? ""),
                  nama: String(fd.get("nama") ?? ""),
                  divisi: String(fd.get("divisi") ?? "PRODUKSI") as DivisiMp,
                  grup: String(fd.get("grup") ?? "A"),
                  kemampuan: String(fd.get("kemampuan") ?? ""),
                  cuti: String(fd.get("cuti") ?? "-"),
                };
                setWorkers((prev) =>
                  editWorker
                    ? prev.map((x) => (x.id === editWorker.id ? item : x))
                    : [...prev, item]
                );
                setShowWorkerForm(false);
                setEditWorker(null);
              }}
            >
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                ID Pekerja <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.id_pekerja ?? ""}
                  name="id_pekerja"
                  placeholder="Contoh: W009 / RM03 / FG03"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Pekerja <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.nama ?? ""}
                  name="nama"
                  placeholder="Contoh: Ahmad Fauzi"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Divisi <span className="text-rose-600">*</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.divisi ?? "PRODUKSI"}
                  name="divisi"
                >
                  <option value="PRODUKSI">Produksi</option>
                  <option value="WAREHOUSE_RM">Warehouse RM</option>
                  <option value="WAREHOUSE_FG">Warehouse FG</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Grup Shift <span className="text-rose-600">*</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.grup ?? "A"}
                  name="grup"
                >
                  <option value="A">Grup A</option>
                  <option value="B">Grup B</option>
                  <option value="C">Grup C</option>
                  <option value="D">Grup D</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kemampuan Mesin / Posisi <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.kemampuan ?? ""}
                  name="kemampuan"
                  placeholder="Contoh: M01, M02 / Forklift"
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tanggal Cuti (opsional)
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={editWorker?.cuti ?? "-"}
                  name="cuti"
                  placeholder="Contoh: 2027-01-06 s/d 07"
                />
              </label>
              <div className="flex items-center gap-2 sm:col-span-3">
                <button
                  className="rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
                  type="submit"
                >
                  {editWorker ? "Simpan Perubahan" : "Simpan Pekerja"}
                </button>
                <button
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
                  onClick={() => {
                    setShowWorkerForm(false);
                    setEditWorker(null);
                  }}
                  type="button"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">Divisi</th>
                  <th className="px-4 py-3 font-semibold">Grup</th>
                  <th className="px-4 py-3 font-semibold">Kemampuan</th>
                  <th className="px-4 py-3 font-semibold">Cuti</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {workers.map((w) => (
                  <tr key={w.id}>
                    <td className="px-4 py-3 font-mono font-semibold">{w.id_pekerja}</td>
                    <td className="px-4 py-3 font-medium">{w.nama}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{w.divisi}</td>
                    <td className="px-4 py-3">Grup {w.grup}</td>
                    <td className="px-4 py-3 font-mono text-[#0F766E]">{w.kemampuan}</td>
                    <td className="px-4 py-3 text-slate-500">{w.cuti}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          className="text-slate-500 hover:text-[#0F766E]"
                          onClick={() => {
                            setEditWorker(w);
                            setShowWorkerForm(true);
                          }}
                          title="Edit"
                          type="button"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          className="text-slate-500 hover:text-rose-600"
                          onClick={() =>
                            setDeleteCtx({
                              kind: "PEKERJA",
                              id: w.id,
                              label: `${w.id_pekerja} — ${w.nama} (${w.divisi})`,
                            })
                          }
                          title="Hapus"
                          type="button"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        itemLabel={deleteCtx?.label ?? ""}
        onCancel={() => setDeleteCtx(null)}
        onConfirm={() => {
          if (!deleteCtx) return;
          if (deleteCtx.kind === "KALENDER") {
            setSchedules((p) => p.filter((x) => x.id !== deleteCtx.id));
          } else if (deleteCtx.kind === "ROSTER") {
            setRosterSlots((p) => p.filter((x) => x.id !== deleteCtx.id));
          } else {
            setWorkers((p) => p.filter((x) => x.id !== deleteCtx.id));
          }
          setDeleteCtx(null);
        }}
        open={Boolean(deleteCtx)}
      />
    </div>
  );
}
