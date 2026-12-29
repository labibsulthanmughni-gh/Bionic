"use client";

import { CheckCircle2, PackageCheck, Plus, Printer, RefreshCw, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

interface SpkRow {
  id: string;
  no_spk: string;
  kode_produk: string;
  kode_formula: string;
  batch: number;
  total_rencana_pcs: number;
  mulai: string;
  selesai: string;
  status: string;
}

export default function SpkPage() {
  const [spkList, setSpkList] = useState<SpkRow[]>([]);
  const [produkOptions, setProdukOptions] = useState<{ kode: string; nama: string }[]>([]);
  const [formulaOptions, setFormulaOptions] = useState<
    { kode_formula: string; kode_produk: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [printSpk, setPrintSpk] = useState<SpkRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/spk");
      if (res.ok) {
        const json = (await res.json()) as {
          spkList: SpkRow[];
          produkOptions: { kode: string; nama: string }[];
          formulaOptions: { kode_formula: string; kode_produk: string }[];
        };
        setSpkList(json.spkList ?? []);
        setProdukOptions(json.produkOptions ?? []);
        setFormulaOptions(json.formulaOptions ?? []);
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
      const res = await fetch("/api/spk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode_produk: fd.get("kode_produk"),
          kode_formula: fd.get("kode_formula"),
          batch: fd.get("batch"),
          total_rencana_pcs: fd.get("total_rencana_pcs"),
          mulai: fd.get("mulai"),
          selesai: fd.get("selesai"),
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { no_spk: string };
        setShowForm(false);
        setMessage(`SPK ${json.no_spk} berhasil diterbitkan!`);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/spk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMessage(`Status SPK diperbarui menjadi ${status}`);
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            Tracking SPK &amp; Penyiapan Bahan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Terbitkan SPK (PPIC), serahkan bahan (Gudang RM), dan konfirmasi
            terima bahan (Produksi).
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            onClick={() => setShowForm((v) => !v)}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" />
            Terbitkan SPK
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200">
          {message}
        </div>
      )}

      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          onSubmit={handleSubmit}
        >
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Produk <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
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
            Formula <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name="kode_formula"
              required
            >
              <option value="">-- Pilih Formula --</option>
              {formulaOptions.map((f) => (
                <option key={f.kode_formula} value={f.kode_formula}>
                  {f.kode_formula} (Produk {f.kode_produk})
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Jumlah Batch <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name="batch"
              placeholder="Contoh: 15"
              required
              step="0.5"
              type="number"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Total Rencana (pcs) <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name="total_rencana_pcs"
              placeholder="Contoh: 65850"
              required
              type="number"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tanggal Mulai <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name="mulai"
              required
              type="date"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tanggal Selesai <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              name="selesai"
              required
              type="date"
            />
          </label>

          <div className="flex items-center gap-2 sm:col-span-3">
            <button
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              disabled={saving}
              type="submit"
            >
              {saving ? "Menerbitkan..." : "Terbitkan SPK"}
            </button>
            <button
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
              onClick={() => setShowForm(false)}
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
              <th className="px-4 py-3 font-semibold">No. SPK</th>
              <th className="px-4 py-3 font-semibold">Produk / Formula</th>
              <th className="px-4 py-3 text-right font-semibold">Batch</th>
              <th className="px-4 py-3 text-right font-semibold">Target (pcs)</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Aksi Alur</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {spkList.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={6}>
                  {loading ? "Memuat SPK..." : "Belum ada SPK yang diterbitkan."}
                </td>
              </tr>
            ) : (
              spkList.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-teal-700">
                    {s.no_spk}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {s.kode_produk} • {s.kode_formula}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {s.batch}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {s.total_rencana_pcs.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {s.status === "TERBIT" && (
                        <button
                          className="inline-flex items-center gap-1 rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                          onClick={() => updateStatus(s.id, "BAHAN_DISERAHKAN")}
                          type="button"
                        >
                          <PackageCheck className="h-3 w-3" /> Serah Bahan (RM)
                        </button>
                      )}
                      {s.status === "BAHAN_DISERAHKAN" && (
                        <button
                          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          onClick={() => updateStatus(s.id, "BAHAN_DITERIMA")}
                          type="button"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Terima (Produksi)
                        </button>
                      )}
                      {s.status === "BAHAN_DITERIMA" && (
                        <>
                          <button
                            className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                            onClick={() =>
                              setMessage(
                                `Pengajuan Tambahan Bahan (KURANG) untuk ${s.no_spk} dikirim ke Warehouse RM.`
                              )
                            }
                            type="button"
                          >
                            + Ajukan Tambahan
                          </button>
                          <button
                            className="rounded border border-sky-300 bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100"
                            onClick={() =>
                              setMessage(
                                `Pengajuan Pengembalian Bahan (RETUR) untuk ${s.no_spk} dikirim ke Warehouse RM.`
                              )
                            }
                            type="button"
                          >
                            ↩ Ajukan Retur
                          </button>
                        </>
                      )}
                      <button
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                        onClick={() => setPrintSpk(s)}
                        type="button"
                      >
                        <Printer className="h-3 w-3" /> Cetak A4
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Print View A4 SPK */}
      {printSpk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs print:static print:bg-white print:p-0">
          <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl print:max-w-none print:rounded-none print:border-0 print:shadow-none">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 print:hidden">
              <span className="font-semibold text-xs text-slate-700">
                Pratinjau Cetak SPK (Format A4)
              </span>
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white"
                  onClick={() => window.print()}
                  type="button"
                >
                  <Printer className="h-3.5 w-3.5" /> Cetak Sekarang
                </button>
                <button
                  aria-label="Tutup"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  onClick={() => setPrintSpk(null)}
                  type="button"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-6 text-xs text-slate-900">
              <div className="flex items-center justify-between border-b-2 border-[#1F1E4A] pb-3">
                <div className="flex items-center gap-3">
                  <Image
                    alt="Logo PT. Bionic Natura"
                    className="h-10 w-10 object-contain"
                    height={40}
                    src="/logo-bionic.png"
                    width={40}
                  />
                  <div>
                    <p className="font-bold text-base text-[#1F1E4A]">
                      SURAT PERINTAH KERJA (SPK)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      PT. Bionic Natura — Plant Operation
                    </p>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <p className="font-bold text-sm text-[#0F766E]">
                    {printSpk.no_spk}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Periode: {printSpk.mulai} s/d {printSpk.selesai}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 font-mono text-[11px] sm:grid-cols-4">
                <div>
                  <span className="text-slate-400">Kode Produk:</span>{" "}
                  <strong>{printSpk.kode_produk}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Formula:</span>{" "}
                  <strong>{printSpk.kode_formula}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Batch:</span>{" "}
                  <strong>{printSpk.batch}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Target:</span>{" "}
                  <strong>
                    {printSpk.total_rencana_pcs.toLocaleString("id-ID")} pcs
                  </strong>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-3">
                <p className="mb-2 font-semibold text-slate-800">
                  Cek Kebersihan &amp; Kesiapan Mesin (Diisi Lapangan)
                </p>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-500">
                  <div className="h-10 rounded border border-dashed border-slate-300 p-1.5">
                    Mesin: ___________
                  </div>
                  <div className="h-10 rounded border border-dashed border-slate-300 p-1.5">
                    Kondisi: _________
                  </div>
                  <div className="h-10 rounded border border-dashed border-slate-300 p-1.5">
                    Jam Cek: _________
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 text-[10px] text-slate-500">
                Footnote Verifikasi Sistem (tanpa tanda tangan wajib): Diterbitkan
                oleh PPIC • Serah bahan diverifikasi Warehouse RM • Terima bahan
                dikonfirmasi Produksi • Status terkini: {printSpk.status}.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
