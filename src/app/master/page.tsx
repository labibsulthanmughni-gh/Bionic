"use client";

import { Database, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";

type MasterTab =
  | "PRODUK"
  | "RM"
  | "FORMULA"
  | "BOM"
  | "SATUAN"
  | "LINI"
  | "PROSES"
  | "MESIN"
  | "JAM_KERJA"
  | "KALENDER";

interface GenericRow {
  id: string;
  [key: string]: string | number;
}

const TAB_META: Record<
  MasterTab,
  {
    label: string;
    addLabel: string;
    columns: { key: string; label: string; mono?: boolean; right?: boolean }[];
  }
> = {
  PRODUK: {
    label: "Produk",
    addLabel: "Tambah Produk",
    columns: [
      { key: "kode_produk", label: "Kode", mono: true },
      { key: "nama_singkat", label: "Nama Singkat" },
      { key: "kategori", label: "Lini / Kategori" },
      { key: "kategori_order", label: "Order" },
      { key: "neto_gr", label: "Neto (gr)", mono: true, right: true },
      { key: "pcs_per_karton", label: "Pcs/Karton", mono: true, right: true },
    ],
  },
  RM: {
    label: "Bahan RM",
    addLabel: "Tambah Bahan RM",
    columns: [
      { key: "kode_rm", label: "Kode RM", mono: true },
      { key: "nama", label: "Nama Bahan" },
      { key: "kategori", label: "Kategori" },
      { key: "satuan_dasar", label: "Satuan", mono: true },
      { key: "safety_stock", label: "Safety Stock", mono: true, right: true },
    ],
  },
  FORMULA: {
    label: "Formula",
    addLabel: "Tambah Formula",
    columns: [
      { key: "kode_formula", label: "Kode Formula", mono: true },
      { key: "kode_produk", label: "Produk", mono: true },
      { key: "keterangan", label: "Keterangan" },
    ],
  },
  BOM: {
    label: "BOM",
    addLabel: "Tambah Item BOM",
    columns: [
      { key: "kode_formula", label: "Formula", mono: true },
      { key: "kode_rm", label: "Bahan RM", mono: true },
      { key: "qty", label: "Qty", mono: true, right: true },
      { key: "basis", label: "Basis" },
    ],
  },
  SATUAN: {
    label: "Satuan",
    addLabel: "Tambah Satuan",
    columns: [
      { key: "kode_satuan", label: "Kode Satuan", mono: true },
      { key: "nama", label: "Nama Satuan" },
    ],
  },
  LINI: {
    label: "Lini Produksi",
    addLabel: "Tambah Lini",
    columns: [
      { key: "kode_lini", label: "Kode Lini", mono: true },
      { key: "nama", label: "Nama Lini" },
      { key: "status", label: "Status" },
    ],
  },
  PROSES: {
    label: "Proses & Urutan",
    addLabel: "Tambah Urutan Proses",
    columns: [
      { key: "kode_lini", label: "Lini", mono: true },
      { key: "urutan", label: "Urutan", mono: true },
      { key: "nama_proses", label: "Proses" },
      { key: "pemicu_mulai", label: "Pemicu Mulai", mono: true },
      { key: "jeda_jam", label: "Jeda (jam)", mono: true, right: true },
    ],
  },
  MESIN: {
    label: "Mesin & Kecepatan",
    addLabel: "Tambah Mesin",
    columns: [
      { key: "kode_mesin", label: "Kode Mesin", mono: true },
      { key: "nama", label: "Nama Mesin" },
      { key: "kode_proses", label: "Proses Terkait", mono: true },
      { key: "operator_per_mesin", label: "Operator", mono: true, right: true },
    ],
  },
  JAM_KERJA: {
    label: "Jam Kerja",
    addLabel: "Tambah Jam Kerja",
    columns: [
      { key: "shift", label: "Shift", mono: true },
      { key: "mulai", label: "Masuk", mono: true },
      { key: "selesai", label: "Keluar", mono: true },
      { key: "istirahat_mulai", label: "Istirahat Mulai", mono: true },
      { key: "istirahat_selesai", label: "Istirahat Selesai", mono: true },
      { key: "istirahat_menit", label: "Durasi (mnt)", mono: true, right: true },
    ],
  },
  KALENDER: {
    label: "Kalender Libur",
    addLabel: "Tambah Hari Libur",
    columns: [
      { key: "tanggal", label: "Tanggal", mono: true },
      { key: "libur", label: "Libur" },
      { key: "keterangan", label: "Keterangan" },
    ],
  },
};

export default function MasterPage() {
  const [tab, setTab] = useState<MasterTab>("PRODUK");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<GenericRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GenericRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [store, setStore] = useState<Record<MasterTab, GenericRow[]>>({
    PRODUK: [],
    RM: [],
    FORMULA: [],
    BOM: [],
    SATUAN: [],
    LINI: [
      { id: "LN1", kode_lini: "BROWNIES", nama: "Lini Brownies Crispy", status: "ACTIVE" },
      { id: "LN2", kode_lini: "KERIPIK", nama: "Lini Keripik Ubi", status: "ACTIVE" },
    ],
    PROSES: [
      { id: "PR1", kode_lini: "BROWNIES", urutan: 1, nama_proses: "B01 — Mixing & Oven", pemicu_mulai: "SETELAH_1_BATCH", jeda_jam: 0.5 },
      { id: "PR2", kode_lini: "BROWNIES", urutan: 2, nama_proses: "B02 — Packing Brownies", pemicu_mulai: "SETELAH_1_BATCH", jeda_jam: 0 },
    ],
    MESIN: [],
    JAM_KERJA: [],
    KALENDER: [],
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/master");
      if (res.ok) {
        const json = (await res.json()) as Record<string, GenericRow[]>;
        setStore((prev) => ({
          ...prev,
          PRODUK: json.produk ?? [],
          RM: json.rm ?? [],
          FORMULA: json.formula ?? [],
          BOM: json.bom ?? [],
          SATUAN: json.satuan ?? [],
          MESIN: (json.mesin ?? []).map((m) => ({
            ...m,
            kode_proses: m.kode_proses ?? "B02",
          })),
          JAM_KERJA: (json.jamKerja ?? []).map((j) => ({
            ...j,
            istirahat_mulai: j.istirahat_mulai ?? "12:00",
            istirahat_selesai: j.istirahat_selesai ?? "13:00",
          })),
          KALENDER: json.kalender ?? [],
        }));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const rows = store[tab];
  const meta = TAB_META[tab];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries()) as Record<string, string>;

    // Local prototype support for LINI & PROSES until Phase 3 API route upgrade
    if (tab === "LINI" || tab === "PROSES") {
      const newRow: GenericRow = {
        id: editing?.id ?? `${tab}-${Date.now()}`,
        ...raw,
      };
      setStore((prev) => ({
        ...prev,
        [tab]: editing
          ? prev[tab].map((x) => (x.id === editing.id ? newRow : x))
          : [...prev[tab], newRow],
      }));
      setShowForm(false);
      setEditing(null);
      setSaving(false);
      setMessage(`${meta.label} diperbarui (siap sinkron ke tab Sheets di Tahap 3).`);
      return;
    }

    try {
      const canPatch = editing && (tab === "PRODUK" || tab === "RM");
      const res = await fetch("/api/master", {
        method: canPatch ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          canPatch
            ? {
                type: tab,
                id: editing.id,
                kode: tab === "PRODUK" ? raw.kode_produk : raw.kode_rm,
                ...raw,
              }
            : { type: tab, ...raw }
        ),
      });
      if (res.ok) {
        setShowForm(false);
        setEditing(null);
        setMessage(`${meta.label} berhasil disimpan ke Google Sheets.`);
        await loadData();
      } else {
        const err = (await res.json()) as { error?: string };
        setMessage(err.error ?? "Gagal menyimpan data.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (reason: string) => {
    if (!deleteTarget) return;
    if (tab === "PRODUK" || tab === "RM") {
      const res = await fetch("/api/master", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: tab, id: deleteTarget.id, reason }),
      });
      if (res.ok) {
        setMessage("Data ditandai terhapus (soft-delete) di Google Sheets.");
        await loadData();
      }
    } else {
      setStore((prev) => ({
        ...prev,
        [tab]: prev[tab].filter((x) => x.id !== deleteTarget.id),
      }));
      setMessage(`Item ${meta.label} ditandai terhapus (alasan: ${reason}).`);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <Database className="h-5 w-5 text-[#0F766E]" />
            Data Master Terpadu
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Seluruh master operasional (termasuk Lini, Proses &amp; Urutan
            Pipelining, Mesin, dan Jam Kerja) dalam satu laman dengan Edit &amp;
            Hapus penuh.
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            onClick={() => {
              setEditing(null);
              setShowForm((v) => !v);
            }}
            type="button"
          >
            <Plus className="h-3.5 w-3.5" />
            {meta.addLabel}
          </button>
        </div>
      </div>

      {/* 10 Tab Master Operasional (Pengguna dipisah ke /users) */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800">
        {(Object.keys(TAB_META) as MasterTab[]).map((t) => (
          <button
            className={`border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
              tab === t
                ? "border-[#0F766E] text-[#0F766E] dark:border-teal-400 dark:text-teal-400"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
            key={t}
            onClick={() => {
              setTab(t);
              setShowForm(false);
              setEditing(null);
            }}
            type="button"
          >
            {TAB_META[t].label} ({store[t].length})
          </button>
        ))}
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200">
          {message}
        </div>
      )}

      {/* Dynamic Pre-filled Form per Tab */}
      {showForm && (
        <form
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          key={`${tab}-${editing?.id ?? "new"}`}
          onSubmit={handleSubmit}
        >
          {tab === "PRODUK" && (
            <>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kode Produk <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kode_produk ?? "")} name="kode_produk" placeholder="Contoh: 219" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Lengkap <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.nama ?? "")} name="nama" placeholder="Contoh: BROWNIE CRISPY 10G" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Singkat <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.nama_singkat ?? "")} name="nama_singkat" placeholder="Contoh: Brownie Chocochips 10g" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Lini / Kategori <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kategori ?? "BROWNIES")} name="kategori">
                  {store.LINI.map((l) => (
                    <option key={String(l.kode_lini)} value={String(l.kode_lini)}>
                      {String(l.kode_lini)} — {String(l.nama)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kategori Order <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kategori_order ?? "MTO")} name="kategori_order">
                  <option value="MTO">MTO</option>
                  <option value="MTS">MTS</option>
                </select>
              </label>
              <div className="flex gap-2">
                <label className="block w-1/2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Neto (gr) <span className="text-rose-600">*</span>
                  <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.neto_gr ?? "")} name="neto_gr" placeholder="Contoh: 10" required type="number" />
                </label>
                <label className="block w-1/2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Pcs/Karton <span className="text-rose-600">*</span>
                  <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.pcs_per_karton ?? "")} name="pcs_per_karton" placeholder="Contoh: 60" required type="number" />
                </label>
              </div>
            </>
          )}

          {tab === "RM" && (
            <>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kode RM <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kode_rm ?? "")} name="kode_rm" placeholder="Contoh: B02G" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Bahan <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.nama ?? "")} name="nama" placeholder="Contoh: Gula Halus Rose Brand" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kategori <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kategori ?? "BAHAN_BAKU")} name="kategori">
                  <option value="BAHAN_BAKU">BAHAN_BAKU</option>
                  <option value="BTP">BTP</option>
                  <option value="BP">BP</option>
                  <option value="KEMASAN">KEMASAN</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Satuan Dasar <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.satuan_dasar ?? "GRAM")} name="satuan_dasar">
                  <option value="GRAM">GRAM</option>
                  <option value="PCS">PCS</option>
                  <option value="ROL">ROL</option>
                  <option value="KG">KG</option>
                  <option value="KARTON">KARTON</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Safety Stock <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.safety_stock ?? 0)} name="safety_stock" placeholder="Contoh: 1000" required type="number" />
              </label>
            </>
          )}

          {tab === "LINI" && (
            <>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kode Lini <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kode_lini ?? "")} name="kode_lini" placeholder="Contoh: COOKIES" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Lini <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.nama ?? "")} name="nama" placeholder="Contoh: Lini Cookies Gluten Free" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.status ?? "ACTIVE")} name="status">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </label>
            </>
          )}

          {tab === "PROSES" && (
            <>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Lini <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.kode_lini ?? "BROWNIES")} name="kode_lini">
                  {store.LINI.map((l) => (
                    <option key={String(l.kode_lini)} value={String(l.kode_lini)}>
                      {String(l.kode_lini)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Urutan ke- <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.urutan ?? 1)} name="urutan" required type="number" />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Proses <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.nama_proses ?? "")} name="nama_proses" placeholder="Contoh: B02 — Packing" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Pemicu Mulai Operator <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.pemicu_mulai ?? "SETELAH_1_BATCH")} name="pemicu_mulai">
                  <option value="SETELAH_1_BATCH">SETELAH_1_BATCH (Pipelining)</option>
                  <option value="SETELAH_SEMUA_BATCH">SETELAH_SEMUA_BATCH</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Jeda / Cooling (jam) <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" defaultValue={String(editing?.jeda_jam ?? 0)} name="jeda_jam" step="0.5" type="number" />
              </label>
            </>
          )}

          {tab !== "PRODUK" && tab !== "RM" && tab !== "LINI" && tab !== "PROSES" &&
            meta.columns.map((col) => (
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300" key={col.key}>
                {col.label} <span className="text-rose-600">*</span>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  defaultValue={String(editing?.[col.key] ?? "")}
                  name={col.key}
                  placeholder={`Masukkan ${col.label.toLowerCase()}`}
                  required
                />
              </label>
            ))}

          <div className="flex items-center gap-2 sm:col-span-3">
            <button className="rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={saving} type="submit">
              {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Data"}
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

      {/* Unified Table with Universal Edit & Delete on ALL tabs */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        {rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {loading ? `Memuat ${meta.label}...` : `Belum ada data pada tab ${meta.label}.`}{" "}
            {!loading && (
              <button
                className="font-semibold text-[#0F766E] underline"
                onClick={() => setShowForm(true)}
                type="button"
              >
                {meta.addLabel} sekarang
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                {meta.columns.map((c) => (
                  <th className={`px-4 py-3 font-semibold ${c.right ? "text-right" : ""}`} key={c.key}>
                    {c.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  {meta.columns.map((c) => (
                    <td
                      className={`px-4 py-3 ${c.mono ? "font-mono tabular-nums" : ""} ${c.right ? "text-right" : ""}`}
                      key={c.key}
                    >
                      {String(r[c.key] ?? "-")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="text-slate-500 hover:text-[#0F766E]"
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
            ? `${meta.label}: ${String(deleteTarget[meta.columns[0].key] ?? deleteTarget.id)}`
            : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        open={Boolean(deleteTarget)}
      />
    </div>
  );
}
