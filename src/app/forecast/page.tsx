"use client";

import { Flame, Pencil, Plus, RefreshCw, Trash2, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";

interface ForecastRow {
  id: string;
  tanggal_kirim: string;
  kode_produk: string;
  qty_pcs: number;
  harga: number;
  is_urgent?: boolean;
}

interface ProdukOption {
  kode: string;
  nama: string;
}

export default function ForecastPage() {
  const [rows, setRows] = useState<ForecastRow[]>([]);
  const [produkOptions, setProdukOptions] = useState<ProdukOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ForecastRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ForecastRow | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/planning");
      if (res.ok) {
        const json = (await res.json()) as {
          forecast: ForecastRow[];
          produkOptions: ProdukOption[];
        };
        setRows(json.forecast ?? []);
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
    const payload = {
      type: "FORECAST",
      id: editing?.id,
      tanggal: fd.get("tanggal_kirim"),
      tanggal_kirim: fd.get("tanggal_kirim"),
      kode_produk: fd.get("kode_produk"),
      qty_pcs: fd.get("qty_pcs"),
      harga: fd.get("harga"),
      is_urgent: fd.get("is_urgent") === "YA",
    };

    try {
      const res = await fetch("/api/planning", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setShowForm(false);
        setEditing(null);
        setMessage(
          payload.is_urgent
            ? "Forecast URGENT disimpan — notifikasi prioritas dikirim ke PPIC."
            : "Forecast berhasil disimpan ke Google Sheets."
        );
        await loadData();
      } else {
        const err = (await res.json()) as { error?: string };
        setMessage(err.error ?? "Gagal menyimpan forecast.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (reason: string) => {
    if (!deleteTarget) return;
    const res = await fetch("/api/planning", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "FORECAST", id: deleteTarget.id, reason }),
    });
    if (res.ok) {
      setDeleteTarget(null);
      setMessage("Forecast ditandai terhapus (soft-delete).");
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <TrendingUp className="h-5 w-5 text-sky-600" />
            Forecast Marketing
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Input &amp; revisi kebutuhan pengiriman (`LOG_FC`). Tandai Urgent
            untuk memicu notifikasi prioritas ke PPIC.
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            onClick={() => {
              setEditing(null);
              setShowForm((v) => !v);
            }}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Forecast
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200">
          {message}
        </div>
      )}

      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
          key={editing?.id ?? "new"}
          onSubmit={handleSubmit}
        >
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
            Tanggal Kirim <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.tanggal_kirim ?? ""}
              name="tanggal_kirim"
              required
              type="date"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Qty Forecast (pcs) <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.qty_pcs ?? ""}
              name="qty_pcs"
              placeholder="Contoh: 65850"
              required
              type="number"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Prioritas Order <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              defaultValue={editing?.is_urgent ? "YA" : "TIDAK"}
              name="is_urgent"
            >
              <option value="TIDAK">Reguler</option>
              <option value="YA">URGENT (Notifikasi PPIC)</option>
            </select>
          </label>
          <input defaultValue={editing?.harga ?? 0} name="harga" type="hidden" />

          <div className="flex items-center gap-2 sm:col-span-4">
            <button
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              disabled={saving}
              type="submit"
            >
              {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Forecast"}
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
        {rows.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {loading ? "Memuat data forecast..." : "Belum ada forecast aktif di periode ini."}
            </p>
            {!loading && (
              <button
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white"
                onClick={() => setShowForm(true)}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" /> Buat Forecast Pertama
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Tanggal Kirim</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 text-right font-semibold">Qty (pcs)</th>
                <th className="px-4 py-3 font-semibold">Prioritas</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono">{r.tanggal_kirim}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-sky-700 dark:text-sky-400">
                    {r.kode_produk}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                    {r.qty_pcs.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3">
                    {r.is_urgent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        <Flame className="h-3 w-3" /> URGENT
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        Reguler
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="text-slate-500 hover:text-sky-600"
                        onClick={() => {
                          setEditing(r);
                          setShowForm(true);
                        }}
                        title="Edit"
                        type="button"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="text-slate-500 hover:text-rose-600"
                        onClick={() => setDeleteTarget(r)}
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
        itemLabel={
          deleteTarget
            ? `Forecast ${deleteTarget.kode_produk} (${deleteTarget.qty_pcs.toLocaleString("id-ID")} pcs)`
            : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        open={Boolean(deleteTarget)}
        placeholder="Contoh: Order dibatalkan customer / salah tanggal kirim"
      />
    </div>
  );
}
