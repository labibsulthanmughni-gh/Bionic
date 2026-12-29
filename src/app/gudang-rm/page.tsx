"use client";

import { Package, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";

interface RmLogRow {
  id: string;
  tanggal: string;
  kode_rm: string;
  tipe: "AWAL" | "IN" | "OUT";
  qty: number;
  alasan: string;
}

export default function GudangRmPage() {
  const [rows, setRows] = useState<RmLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RmLogRow | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/gudang-rm");
      if (res.ok) {
        const json = (await res.json()) as { logs: RmLogRow[] };
        setRows(json.logs ?? []);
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
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/gudang-rm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const json = (await res.json()) as { error?: string };
      if (res.ok) {
        setShowForm(false);
        setNotice({ type: "ok", text: "Mutasi RM berhasil disimpan ke Google Sheets (LOG_RM)." });
        await loadData();
      } else {
        setNotice({ type: "err", text: json.error ?? "Gagal menyimpan mutasi RM." });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (reason: string) => {
    if (!deleteTarget) return;
    const res = await fetch("/api/gudang-rm", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteTarget.id, reason }),
    });
    if (res.ok) {
      setDeleteTarget(null);
      setNotice({ type: "ok", text: "Mutasi RM ditandai terhapus (soft-delete)." });
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <Package className="h-5 w-5 text-amber-600" />
            Warehouse RM — Stok &amp; Mutasi Bahan
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Terhubung langsung ke `LOG_RM` Google Sheets (otomatis tolak stok minus &amp; tanggal masa depan).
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            onClick={() => setShowForm((v) => !v)}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" /> Catat Mutasi RM
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.type === "err"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {notice.text}
        </div>
      )}

      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          onSubmit={handleSubmit}
        >
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tanggal <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="tanggal" required type="date" />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Kode Bahan RM <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="kode_rm" placeholder="Contoh: B02G" required />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tipe Mutasi <span className="text-rose-600">*</span>
            <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="tipe">
              <option value="IN">IN (Barang Masuk)</option>
              <option value="OUT">OUT (Keluar / Serah SPK)</option>
              <option value="AWAL">AWAL (Stok Awal — 1x per item)</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Qty <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="qty" placeholder="Contoh: 50000" required type="number" />
          </label>
          <label className="block text-xs font-medium text-slate-700 sm:col-span-2 dark:text-slate-300">
            Alasan / Keterangan <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="alasan" placeholder="Contoh: Penerimaan supplier / Serah tahap 1 SPK 008" required />
          </label>
          <div className="flex items-center gap-2 sm:col-span-3">
            <button className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={saving} type="submit">
              {saving ? "Menyimpan..." : "Simpan ke Google Sheets"}
            </button>
            <button className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600" onClick={() => setShowForm(false)} type="button">
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        {rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {loading ? "Memuat LOG_RM..." : "Belum ada mutasi RM tercatat."}{" "}
            {!loading && (
              <button className="font-semibold text-amber-600 underline" onClick={() => setShowForm(true)} type="button">
                Catat mutasi pertama
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Kode RM</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 text-right font-semibold">Qty</th>
                <th className="px-4 py-3 font-semibold">Alasan</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono">{r.tanggal}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-amber-600">{r.kode_rm}</td>
                  <td className="px-4 py-3 font-mono font-semibold">{r.tipe}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{r.qty.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3">{r.alasan}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-slate-500 hover:text-rose-600" onClick={() => setDeleteTarget(r)} title="Hapus" type="button">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDeleteModal
        itemLabel={deleteTarget ? `Mutasi ${deleteTarget.kode_rm} (${deleteTarget.qty})` : ""}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        open={Boolean(deleteTarget)}
      />
    </div>
  );
}
