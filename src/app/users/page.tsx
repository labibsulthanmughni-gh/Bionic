"use client";

import { History, KeyRound, Plus, RefreshCw, Search, Shield } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface UserRow {
  id: string;
  username: string;
  nama: string;
  peran: string;
  status: string;
  wajib_ganti: string;
}

interface LogRow {
  id: string;
  waktu: string;
  username: string;
  peran: string;
  aksi: string;
  tab: string;
  record_id: string;
  alasan: string;
}

export default function UsersPage() {
  const [tab, setTab] = useState<"USERS" | "LOGS">("USERS");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logQuery, setLogQuery] = useState("");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const json = (await res.json()) as { users: UserRow[]; logs: LogRow[] };
        setUsers(json.users ?? []);
        setLogs(json.logs ?? []);
        if ((json.users ?? []).length === 0) setTab("LOGS");
      } else {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setNotice({ type: "err", text: err?.error ?? "Gagal memuat data pengguna & log." });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const json = (await res.json()) as { error?: string };
      if (res.ok) {
        setShowForm(false);
        setNotice({ type: "ok", text: "Akun baru disimpan ke Google Sheets (wajib ganti password saat login)." });
        await loadData();
      } else {
        setNotice({ type: "err", text: json.error ?? "Gagal membuat akun." });
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePatch = async (id: string, body: { resetPassword?: boolean; status?: "ACTIVE" | "INACTIVE" }) => {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    if (res.ok) {
      setNotice({
        type: "ok",
        text: body.resetPassword
          ? "Password direset ke Bionic2026! & token lama dicabut."
          : `Status akun diperbarui menjadi ${body.status}.`,
      });
      await loadData();
    } else {
      const err = (await res.json().catch(() => null)) as { error?: string } | null;
      setNotice({ type: "err", text: err?.error ?? "Gagal memperbarui akun." });
    }
  };

  const filteredLogs = logs.filter((l) =>
    `${l.username} ${l.peran} ${l.aksi} ${l.tab} ${l.record_id} ${l.alasan}`
      .toLowerCase()
      .includes(logQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            <Shield className="h-5 w-5 text-[#1F1E4A] dark:text-indigo-400" />
            Pengguna &amp; Log Aktivitas
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Terhubung langsung ke tab `PENGGUNA` &amp; `LOG_AKTIVITAS` Google Sheets.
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
          {tab === "USERS" && users.length > 0 && (
            <button
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F1E4A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-950"
              onClick={() => setShowForm((v) => !v)}
              type="button"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Pengguna
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800">
        {users.length > 0 && (
          <button
            className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 text-xs font-semibold ${
              tab === "USERS"
                ? "border-[#1F1E4A] text-[#1F1E4A] dark:border-indigo-400 dark:text-indigo-300"
                : "border-transparent text-slate-500"
            }`}
            onClick={() => setTab("USERS")}
            type="button"
          >
            <Shield className="h-3.5 w-3.5" /> Kelola Pengguna ({users.length})
          </button>
        )}
        <button
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 text-xs font-semibold ${
            tab === "LOGS"
              ? "border-[#0F766E] text-[#0F766E] dark:border-teal-400 dark:text-teal-300"
              : "border-transparent text-slate-500"
          }`}
          onClick={() => setTab("LOGS")}
          type="button"
        >
          <History className="h-3.5 w-3.5" /> Log Aktivitas ({logs.length})
        </button>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.type === "err"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-indigo-200 bg-indigo-50 text-indigo-900"
          }`}
        >
          {notice.text}
        </div>
      )}

      {tab === "USERS" && users.length > 0 ? (
        <>
          {showForm && (
            <form
              className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
              onSubmit={handleCreate}
            >
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Username <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="username" placeholder="Contoh: prod.shift2" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Lengkap <span className="text-rose-600">*</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="nama" placeholder="Contoh: Leader Shift 2" required />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Divisi / Peran <span className="text-rose-600">*</span>
                <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" name="peran">
                  <option value="MANAGER">Manager</option>
                  <option value="PPIC">PPIC</option>
                  <option value="MARKETING">Marketing</option>
                  <option value="WAREHOUSE_RM">Warehouse RM</option>
                  <option value="PRODUKSI">Produksi</option>
                  <option value="WAREHOUSE_FG">Warehouse FG</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </label>
              <div className="flex items-center gap-2 sm:col-span-3">
                <button className="rounded-lg bg-[#1F1E4A] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={saving} type="submit">
                  {saving ? "Menyimpan..." : "Simpan Akun (Password Awal Bionic2026!)"}
                </button>
                <button className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600" onClick={() => setShowForm(false)} type="button">
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">Divisi / Peran</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-[#1F1E4A] dark:text-indigo-300">{u.username}</td>
                    <td className="px-4 py-3 font-medium">{u.nama}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{u.peran}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${u.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                          onClick={() => handlePatch(u.id, { resetPassword: true })}
                          type="button"
                        >
                          <KeyRound className="h-3 w-3" /> Reset PW
                        </button>
                        <button
                          className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                          onClick={() =>
                            handlePatch(u.id, {
                              status: u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                            })
                          }
                          type="button"
                        >
                          {u.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs dark:border-slate-700 dark:bg-slate-900"
              onChange={(e) => setLogQuery(e.target.value)}
              placeholder="Cari username, aksi, tab, atau alasan..."
              value={logQuery}
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            {filteredLogs.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                {loading ? "Memuat LOG_AKTIVITAS..." : "Belum ada catatan aktivitas yang cocok."}
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Waktu</th>
                    <th className="px-4 py-3 font-semibold">User &amp; Peran</th>
                    <th className="px-4 py-3 font-semibold">Aksi</th>
                    <th className="px-4 py-3 font-semibold">Tab / Record</th>
                    <th className="px-4 py-3 font-semibold">Alasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 font-mono text-slate-500 tabular-nums">
                        {l.waktu.slice(0, 19).replace("T", " ")}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono font-semibold">{l.username}</span>{" "}
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {l.peran}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#0F766E]">{l.aksi}</td>
                      <td className="px-4 py-3 font-mono">{l.tab} • {l.record_id}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{l.alasan || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
