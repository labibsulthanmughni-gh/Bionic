"use client";

import { Factory, Pencil, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface BatchRow {
  id: string;
  laporan_id: string;
  kode_batch: string;
  karton: number;
  pcs_receh: number;
  total_pcs: number;
  status_verifikasi: string;
  qty_diterima: number;
  pallet: string;
}

export default function ProduksiPage() {
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [spkOptions, setSpkOptions] = useState<{ id: string; no_spk: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BatchRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, spkRes] = await Promise.all([
        fetch("/api/produksi"),
        fetch("/api/spk"),
      ]);
      if (prodRes.ok) {
        const j = (await prodRes.json()) as { batches: BatchRow[] };
        setBatches(j.batches ?? []);
      }
      if (spkRes.ok) {
        const s = (await spkRes.json()) as { spkList: { id: string; no_spk: string }[] };
        setSpkOptions(s.spkList ?? []);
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
      if (editing) {
        const karton = Number(fd.get("karton") ?? 0);
        const pcsReceh = Number(fd.get("pcs_receh") ?? 0);
        const res = await fetch("/api/produksi", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            batch_id: editing.id,
            karton,
            total_pcs: karton * 60 + pcsReceh,
            alasan: String(fd.get("alasan") ?? "Koreksi laporan shift"),
          }),
        });
        const json = (await res.json()) as { message?: string; error?: string };
        if (res.ok) {
          setShowForm(false);
          setEditing(null);
          setNotice({ type: "ok", text: json.message ?? "Laporan diperbarui." });
          await loadData();
        } else {
          setNotice({ type: "err", text: json.error ?? "Gagal koreksi laporan." });
        }
      } else {
        const karton = Number(fd.get("karton") ?? 0);
        const pcsReceh = Number(fd.get("pcs_receh") ?? 0);
        const res = await fetch("/api/produksi", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            spk_id: fd.get("spk_id"),
            tanggal: fd.get("tanggal"),
            shift: fd.get("shift"),
            kode_mesin: fd.get("kode_mesin"),
            kode_batch: fd.get("kode_batch"),
            karton,
            pcs_receh: pcsReceh,
            total_pcs: karton * 60 + pcsReceh,
            status_lanjut: fd.get("status_lanjut"),
            keterangan: fd.get("keterangan"),
          }),
        });
        const json = (await res.json()) as { error?: string };
        if (res.ok) {
          setShowForm(false);
          setNotice({ type: "ok", text: "Laporan Produksi & Hasil Batch disimpan ke Google Sheets." });
          await loadData();
        } else {
          setNotice({ type: "err", text: json.error ?? "Gagal menyimpan laporan." });
        }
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
            <Factory className="h-5 w-5 text-emerald-600" />
            Laporan Produksi per Shift
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Terhubung ke `LAPORAN_PRODUKSI` &amp; `HASIL_BATCH` Google Sheets.
            Edit batch terverifikasi otomatis memicu `MENUNGGU_VERIFIKASI_ULANG`.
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            onClick={() => {
              setEditing(null);
              setShowForm((v) => !v);
            }}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" /> Input Laporan Shift
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.type === "err"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {notice.text}
        </div>
      )}

      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          key={editing?.id ?? "new-prod"}
          onSubmit={handleSubmit}
        >
          {!editing && (
            <>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                SPK <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="spk_id" required>
                  <option value="">-- Pilih SPK --</option>
                  {spkOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.no_spk}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tanggal Packing <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="tanggal" required type="date" />
              </label>
              <div className="flex gap-2">
                <label className="block w-1/2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Shift <span className="text-rose-600">*</span>
                  <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="shift">
                    <option>Shift 1</option>
                    <option>Shift 2</option>
                    <option>Shift 3</option>
                  </select>
                </label>
                <label className="block w-1/2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Mesin <span className="text-rose-600">*</span>
                  <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="kode_mesin">
                    <option>M01</option>
                    <option>M02</option>
                  </select>
                </label>
              </div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kode Batch <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="kode_batch" placeholder="Contoh: 336 26 12 219" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status Lanjut / WIP <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="status_lanjut">
                  <option value="LANJUT">LANJUT (Multi-hari / WIP)</option>
                  <option value="SELESAI">SELESAI</option>
                </select>
              </label>
            </>
          )}

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Hasil Karton <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={editing?.karton ?? ""} name="karton" placeholder="Contoh: 740" required type="number" />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Pcs Receh <span className="text-rose-600">*</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={editing?.pcs_receh ?? 0} name="pcs_receh" required type="number" />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {editing ? "Alasan Koreksi" : "Catatan WIP / Sisa Rol"}{" "}
            {editing && <span className="text-rose-600">*</span>}
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name={editing ? "alasan" : "keterangan"}
              placeholder={
                editing
                  ? "Contoh: Salah hitung karton shift 1"
                  : "Contoh: WIP 4 batch / sisa 0.4 rol"
              }
              required={Boolean(editing)}
            />
          </label>

          <div className="flex items-center gap-2 sm:col-span-3">
            <button className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={saving} type="submit">
              {saving ? "Menyimpan..." : editing ? "Simpan Koreksi Batch" : "Simpan ke Google Sheets"}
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
        {batches.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {loading ? "Memuat HASIL_BATCH..." : "Belum ada laporan batch tercatat."}{" "}
            {!loading && (
              <button className="font-semibold text-emerald-600 underline" onClick={() => setShowForm(true)} type="button">
                Input laporan pertama
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode Batch</th>
                <th className="px-4 py-3 text-right font-semibold">Karton</th>
                <th className="px-4 py-3 text-right font-semibold">Receh</th>
                <th className="px-4 py-3 text-right font-semibold">Total Pcs</th>
                <th className="px-4 py-3 font-semibold">Verifikasi FG</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {batches.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-emerald-700">{b.kode_batch}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{b.karton}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{b.pcs_receh}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">{b.total_pcs.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        b.status_verifikasi === "TERVERIFIKASI"
                          ? "bg-emerald-100 text-emerald-800"
                          : b.status_verifikasi === "MENUNGGU_VERIFIKASI_ULANG"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {b.status_verifikasi}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      className="text-slate-500 hover:text-emerald-600"
                      onClick={() => {
                        setEditing(b);
                        setShowForm(true);
                      }}
                      title="Edit / Koreksi"
                      type="button"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
