"use client";

import {
  Activity,
  Bell,
  CalendarDays,
  ClipboardList,
  Database,
  Factory,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  RefreshCw,
  Shield,
  Sun,
  TrendingUp,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { UserRole } from "@/lib/auth";

const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    accentBg: string;
    accentText: string;
    badgeBg: string;
    menus: string[];
  }
> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    accentBg: "bg-[#1F1E4A]",
    accentText: "text-[#1F1E4A] dark:text-indigo-300",
    badgeBg: "bg-indigo-50 text-[#1F1E4A] dark:bg-indigo-950 dark:text-indigo-200",
    menus: [
      "/",
      "/forecast",
      "/planning",
      "/spk",
      "/gudang-rm",
      "/produksi",
      "/gudang-fg",
      "/master",
      "/users",
    ],
  },
  MANAGER: {
    label: "Manager",
    accentBg: "bg-[#0F766E]",
    accentText: "text-[#0F766E] dark:text-teal-400",
    badgeBg: "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    menus: [
      "/",
      "/forecast",
      "/planning",
      "/spk",
      "/gudang-rm",
      "/produksi",
      "/gudang-fg",
      "/users",
    ],
  },
  PPIC: {
    label: "PPIC",
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-600 dark:text-indigo-400",
    badgeBg: "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
    menus: [
      "/",
      "/forecast",
      "/planning",
      "/spk",
      "/gudang-rm",
      "/produksi",
      "/gudang-fg",
      "/master",
      "/users",
    ],
  },
  MARKETING: {
    label: "Marketing",
    accentBg: "bg-sky-600",
    accentText: "text-sky-600 dark:text-sky-400",
    badgeBg: "bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    menus: ["/", "/forecast"],
  },
  WAREHOUSE_RM: {
    label: "Warehouse RM",
    accentBg: "bg-amber-600",
    accentText: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    menus: ["/", "/planning", "/spk", "/gudang-rm", "/master"],
  },
  PRODUKSI: {
    label: "Produksi",
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-600 dark:text-emerald-400",
    badgeBg:
      "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    menus: ["/", "/planning", "/spk", "/produksi", "/master"],
  },
  WAREHOUSE_FG: {
    label: "Warehouse FG",
    accentBg: "bg-violet-600",
    accentText: "text-violet-600 dark:text-violet-400",
    badgeBg: "bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    menus: ["/", "/planning", "/gudang-fg"],
  },
};

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/forecast", label: "Forecast", icon: TrendingUp },
  { href: "/planning", label: "Penjadwalan & Roster", icon: CalendarDays },
  { href: "/spk", label: "Tracking SPK & Bahan", icon: ClipboardList },
  { href: "/gudang-rm", label: "Warehouse RM", icon: Package },
  { href: "/produksi", label: "Laporan Produksi", icon: Factory },
  { href: "/gudang-fg", label: "Warehouse FG", icon: Truck },
  { href: "/master", label: "Data Master Terpadu", icon: Database },
  { href: "/users", label: "Pengguna & Log", icon: Shield },
];

const NOTIFICATIONS: {
  id: string;
  title: string;
  desc: string;
  time: string;
  href: string;
  roles: UserRole[];
}[] = [
  {
    id: "N1",
    title: "Verifikasi Ulang Batch 3622601219",
    desc: "Produksi mengedit laporan shift 1 — butuh verifikasi ulang Warehouse FG.",
    time: "4 mnt lalu",
    href: "/gudang-fg",
    roles: ["SUPER_ADMIN", "MANAGER", "PPIC", "WAREHOUSE_FG"],
  },
  {
    id: "N2",
    title: "Tambahan Bahan (KURANG) W01F",
    desc: "Produksi mengajukan tambahan 250 gr W01F pada SPK 008/219/47/G012632802/12.",
    time: "12 mnt lalu",
    href: "/spk",
    roles: ["SUPER_ADMIN", "MANAGER", "PPIC", "WAREHOUSE_RM", "PRODUKSI"],
  },
  {
    id: "N3",
    title: "Kurang Operator Shift 2 (M02)",
    desc: "Slot operator Packing M02 kurang 1 orang — lihat saran pengganti aman.",
    time: "18 mnt lalu",
    href: "/planning",
    roles: ["SUPER_ADMIN", "MANAGER", "PPIC", "PRODUKSI"],
  },
  {
    id: "N4",
    title: "FEFO Alert: Batch 3612601024 < 90 Hari",
    desc: "Prioritaskan pengiriman Ubi Ungu 50g sebelum tanggal expired.",
    time: "30 mnt lalu",
    href: "/gudang-fg",
    roles: ["SUPER_ADMIN", "MANAGER", "WAREHOUSE_FG"],
  },
  {
    id: "N5",
    title: "Order Urgent Marketing: Produk 219",
    desc: "Tambahan forecast urgent 12.000 pcs untuk kirim 15 Jan 2027.",
    time: "45 mnt lalu",
    href: "/forecast",
    roles: ["SUPER_ADMIN", "MANAGER", "PPIC", "MARKETING"],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<{
    username: string;
    nama: string;
    peran: UserRole;
  } | null>(null);
  const [lastSync, setLastSync] = useState("Baru saja");
  const [syncing, setSyncing] = useState(false);
  const lastRefreshRef = useRef<number>(0);

  const isAuthPage = pathname === "/login" || pathname === "/ganti-password";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Fetch authenticated session profile
  useEffect(() => {
    if (isAuthPage) return;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { user?: { username: string; nama: string; peran: UserRole } } | null) => {
        if (json?.user) {
          setUser(json.user);
        }
      })
      .catch(() => undefined);
  }, [isAuthPage, pathname]);

  // Activity-based sliding refresh (ADR-005): only real human interactions, throttled every 10 min
  useEffect(() => {
    if (isAuthPage) return;
    lastRefreshRef.current = Date.now();
    const onHumanActivity = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current < 10 * 60_000) return;
      lastRefreshRef.current = now;
      fetch("/api/auth/refresh", { method: "POST" }).then((res) => {
        if (res.status === 401) {
          router.push("/login");
        }
      });
    };

    window.addEventListener("click", onHumanActivity, { passive: true });
    window.addEventListener("keydown", onHumanActivity, { passive: true });
    window.addEventListener("scroll", onHumanActivity, { passive: true });
    return () => {
      window.removeEventListener("click", onHumanActivity);
      window.removeEventListener("keydown", onHumanActivity);
      window.removeEventListener("scroll", onHumanActivity);
    };
  }, [isAuthPage, router]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  const role: UserRole = user?.peran ?? "MANAGER";
  const activeConfig = ROLE_CONFIG[role] ?? ROLE_CONFIG.MANAGER;
  const visibleMenus = NAV_ITEMS.filter((item) =>
    activeConfig.menus.includes(item.href)
  );
  const roleNotifs = NOTIFICATIONS.filter((n) => n.roles.includes(role));

  const handleManualRefresh = () => {
    setSyncing(true);
    router.refresh();
    setTimeout(() => {
      setSyncing(false);
      setLastSync(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 350);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {sidebarOpen && (
        <button
          aria-label="Tutup menu"
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-[#1F1E4A] px-4 text-white dark:border-slate-800">
          <Link className="flex items-center gap-3" href="/">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white p-1 shadow-xs">
              <Image
                alt="Logo PT. Bionic Natura"
                className="h-8 w-8 object-contain"
                height={32}
                src="/logo-bionic.png"
                width={32}
              />
            </div>
            <div className="leading-tight">
              <p className="font-bold text-sm tracking-tight">Plant Operation</p>
              <p className="text-[11px] font-medium text-teal-300">
                PT. Bionic Natura
              </p>
            </div>
          </Link>
          <button
            aria-label="Tutup sidebar"
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <div
            className={`rounded-lg px-3 py-2 text-xs font-semibold ${activeConfig.badgeBg}`}
          >
            <p>{user?.nama ?? "Memuat sesi..."}</p>
            <p className="font-mono text-[10px] opacity-80">
              {activeConfig.label} {user ? `• @${user.username}` : ""}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleMenus.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? `${activeConfig.accentBg} text-white shadow-xs`
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
                href={item.href}
                key={item.href}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div
              className={`flex items-center gap-2 text-xs font-semibold ${activeConfig.accentText}`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Smart Polling: 20 dtk</span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Sync: {lastSync}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm lg:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3">
            <button
              aria-label="Buka menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] sm:inline dark:bg-teal-950 dark:text-teal-300">
              Sesi Aktif • 1 Jam Idle / Maks 6 Jam
            </span>
          </div>

          <div className="relative flex items-center gap-2 sm:gap-2.5">
            <button
              aria-label="Notifikasi"
              className="relative rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              onClick={() => setNotifOpen((v) => !v)}
              type="button"
            >
              <Bell className="h-4 w-4" />
              {roleNotifs.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 font-mono text-[9px] font-bold text-white">
                  {roleNotifs.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute top-12 right-0 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-100 px-4 py-2.5 text-xs font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                  Notifikasi ({activeConfig.label})
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {roleNotifs.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-400">
                      Tidak ada ketidaksesuaian aktif.
                    </p>
                  ) : (
                    roleNotifs.map((n) => (
                      <Link
                        className="block p-3 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        href={n.href}
                        key={n.id}
                        onClick={() => setNotifOpen(false)}
                      >
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {n.desc}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-[#0F766E]">
                          {n.time} • Buka halaman terkait →
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}

            <button
              aria-label="Refresh data"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={handleManualRefresh}
              type="button"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-[#0F766E]" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              aria-label="Toggle tema"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              onClick={() => setDark((prev) => !prev)}
              type="button"
            >
              {dark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              aria-label="Keluar"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
              onClick={handleLogout}
              title="Keluar"
              type="button"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
