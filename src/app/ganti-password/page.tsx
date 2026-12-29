"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function GantiPasswordPage() {
  const router = useRouter();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        setError(json.error ?? "Gagal mengganti password.");
        return;
      }
      router.push("/");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EEF3F0] p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] dark:bg-teal-950 dark:text-teal-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-900 dark:text-white">
              Wajib Ganti Password
            </h1>
            <p className="text-xs text-slate-500">
              Demi keamanan, perbarui password awal sebelum melanjutkan.
            </p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Password Lama <span className="text-rose-600">*</span>
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Masukkan password saat ini"
              required
              type="password"
              value={oldPassword}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Password Baru (min. 8 karakter) <span className="text-rose-600">*</span>
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Contoh: Bionic2026!"
              required
              type="password"
              value={newPassword}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Konfirmasi Password Baru <span className="text-rose-600">*</span>
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
              required
              type="password"
              value={confirmPassword}
            />
          </label>

          <button
            className="w-full rounded-lg bg-[#0F766E] py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            disabled={saving}
            type="submit"
          >
            {saving ? "Menyimpan..." : "Simpan Password Baru"}
          </button>
        </form>
      </div>
    </div>
  );
}
