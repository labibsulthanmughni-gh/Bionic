"use client";

import { Lock, ShieldCheck, User } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = (await res.json()) as {
        error?: string;
        wajib_ganti?: boolean;
      };
      if (!res.ok) {
        setError(json.error ?? "Login gagal. Periksa username & password.");
        return;
      }
      if (json.wajib_ganti) {
        router.push("/ganti-password");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Koneksi terputus. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EEF3F0] p-4 dark:bg-slate-950">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-[#1F1E4A] px-6 py-6 text-white">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
              <Image
                alt="Logo PT. Bionic Natura"
                className="h-9 w-9 object-contain"
                height={36}
                src="/logo-bionic.png"
                width={36}
              />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">
                Plant Operation
              </h1>
              <p className="text-xs text-teal-300">PT. Bionic Natura</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-300">
            Masuk dengan akun divisi Anda. Sesi aktif 1 jam idle, maksimal 6 jam
            saat online.
          </p>
        </div>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Username <span className="text-rose-600">*</span>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                autoComplete="username"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-xs text-slate-900 focus:border-[#0F766E] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: ppic.bionic"
                required
                value={username}
              />
            </div>
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Password <span className="text-rose-600">*</span>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                autoComplete="current-password"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-xs text-slate-900 focus:border-[#0F766E] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password Anda"
                required
                type="password"
                value={password}
              />
            </div>
          </label>

          <button
            className="w-full rounded-lg bg-[#0F766E] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
            disabled={loading}
            type="submit"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
            <span>Terkunci otomatis 15 menit setelah 5x salah password</span>
          </div>
        </form>
      </div>
    </div>
  );
}
