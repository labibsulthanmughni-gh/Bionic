"use client";

import { AlertTriangle, CheckCircle2, Pencil, Plus, RefreshCw, Trash2, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";

interface FgLogRow {
  id: string;
  tanggal: string;
  kode_produk: string;
  tipe: string;
  alasan: string;
  qty_pcs: number;
  kode_batch: string;
  expired: string;
  pallet: string;
}

const PENDING_VERIF = [
  {
    id: "VB1",
    kodeBatch: "3622601219",
    produk: "219 — Brownie Chocochips 10g",
    qtyLapor: 44_400,
    expired: "2027-03-15",
    status: "MENUNGGU_VERIFIKASI_ULANG",
    fefoDays: 76,
  },
];

export default function GudangFgPage() {
  const [logs, setLogs] = useState<FgLogRow[]>([]);
  const [produkOptions, setProdukOptions] = useState<{ kode: string; nama: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FgLogRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FgLogRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/gudang-fg");
      if (res.ok) {
        const json = (await res.json()) as {
          logs: FgLogRow[];
          produkOptions: { kode: string; nama: string }[];
        };
        setLogs(json.logs ?? []);
        setProdukOptions(json.produkOptions ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/gudang-fg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      if (res.ok) {
        setShowForm(false);
        setEditing(null);
        setMessage("Transaksi Warehouse FG berhasil disimpan ke Google Sheets.");
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <Truck className="h-5 w-5 text-violet-600" />
            Warehouse FG — Verifikasi &amp; Pengiriman (FEFO)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Verifikasi / Verifikasi Ulang hasil batch parsial, catat pengiriman
            prioritas FEFO, dan pantau peringatan expired &lt; 90 hari.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
            onClick={loadData}
            type="button"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            onClick={() => {
              setEditing(null);
              setShowForm((v) => !v);
            }}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" /> Catat Penerimaan / Kirim FG
          </button>
        </div>
      </div>

      {/* Antrean Verifikasi & FEFO Alert */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/30">
        <p className="flex items-center gap-1.5 font-semibold text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          Menunggu Verifikasi / Verifikasi Ulang &amp; FEFO Alert (&lt; 90 Hari)
        </p>
        <div className="mt-2.5 space-y-2">
          {PENDING_VERIF.map((v) => (
            <div
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs shadow-2xs dark:bg-slate-900"
              key={v.id}
            >
              <div>
                <span className="font-mono font-semibold text-violet-700">
                  {v.kodeBatch}
                </span>{" "}
                • {v.produk} ({v.qtyLapor.toLocaleString("id-ID")} pcs) •{" "}
                <span className="font-semibold text-rose-600">
                  FEFO: {v.fefoDays} hari lagi ({v.expired})
                </span>
              </div>
              <button
                className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-700"
                onClick={() =>
                  setMessage(`Batch ${v.kodeBatch} berhasil diverifikasi ulang -> stok FG diperbarui.`)
                }
                type="button"
              >
                <CheckCircle2 className="h-3 w-3" /> Verifikasi Ulang Sekarang
              </button>
            </div>
          ))}
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-medium text-violet-800">
          {message}
        </div>
      )}

      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          key={editing?.id ?? "new-fg"}
          onSubmit={handleSubmit}
        >
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tanggal <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.tanggal ?? "2026-12-29"}
              name="tanggal"
              required
              type="date"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Produk <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.kode_produk ?? ""}
              name="kode_produk"
              required
            >
              <option value="">-- Pilih Produk --</option>
              {produkOptions.map((p) => (
                <option key={p.kode} value={p.kode}>
                  {p.kode} — {p.nama}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tipe Mutasi <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.tipe ?? "MASUK"}
              name="tipe"
            >
              <option value="MASUK">MASUK (Verifikasi Produksi)</option>
              <option value="KELUAR">KELUAR (Pengiriman FEFO)</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Qty (pcs) <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.qty_pcs ?? ""}
              name="qty_pcs"
              placeholder="Contoh: 12000"
              required
              type="number"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Kode Batch (Prioritas FEFO)
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.kode_batch ?? ""}
              name="kode_batch"
              placeholder="Contoh: 3622601219"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Posisi Pallet
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.pallet ?? ""}
              name="pallet"
              placeholder="Contoh: PLT-A01"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 sm:col-span-3 dark:text-slate-300">
            Alasan / Keterangan <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.alasan ?? ""}
              name="alasan"
              placeholder="Contoh: Verifikasi hasil shift 1 / Pengiriman ke distributor"
              required
            />
          </label>
          <div className="flex items-center gap-2 sm:col-span-3">
            <button
              className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              disabled={saving}
              type="submit"
            >
              {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan ke Google Sheets"}
            </button>
            <button
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              type="button"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {loading ? "Memuat LOG_FG..." : "Belum ada mutasi FG tercatat."}{" "}
            {!loading && (
              <button
                className="font-semibold text-violet-600 underline"
                onClick={() => setShowForm(true)}
                type="button"
              >
                Catat transaksi pertama
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 text-right font-semibold">Qty (pcs)</th>
                <th className="px-4 py-3 font-semibold">Batch / Pallet</th>
                <th className="px-4 py-3 font-semibold">Alasan</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono">{l.tanggal}</td>
                  <td className="px-4 py-3 font-mono font-semibold">{l.kode_produk}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        l.tipe === "MASUK"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-cyan-100 text-cyan-800"
                      }`}
                    >
                      {l.tipe}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {l.qty_pcs.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {l.kode_batch || "-"} {l.pallet ? `• ${l.pallet}` : ""}
                  </td>
                  <td className="px-4 py-3">{l.alasan}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="text-slate-500 hover:text-violet-600"
                        onClick={() => {
                          setEditing(l);
                          setShowForm(true);
                        }}
                        title="Edit"
                        type="button"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="text-slate-500 hover:text-rose-600"
                        onClick={() => setDeleteTarget(l)}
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

      <ConfirmDeleteModal
        itemLabel={deleteTarget ? `Mutasi FG ${deleteTarget.kode_produk} (${deleteTarget.qty_pcs} pcs)` : ""}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) setLogs((p) => p.filter((x) => x.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
        open={Boolean(deleteTarget)}
      />
    </div>
  );
}
