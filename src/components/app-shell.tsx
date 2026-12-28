"use client";

import {
  Activity,
  CalendarDays,
  ClipboardList,
  Database,
  Factory,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Role =
  | "Manager"
  | "PPIC"
  | "Marketing"
  | "Gudang RM"
  | "Produksi"
  | "Gudang FG";

const ROLES: Role[] = [
  "Manager",
  "PPIC",
  "Marketing",
  "Gudang RM",
  "Produksi",
  "Gudang FG",
];

const ROLE_CONFIG: Record<
  Role,
  {
    accentBg: string;
    accentText: string;
    badgeBg: string;
    menus: string[];
  }
> = {
  Manager: {
    accentBg: "bg-teal-700",
    accentText: "text-teal-700 dark:text-teal-400",
    badgeBg: "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    menus: ["/", "/planning", "/produksi", "/spk", "/roster"],
  },
  PPIC: {
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-600 dark:text-indigo-400",
    badgeBg:
      "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
    menus: ["/", "/planning", "/spk", "/roster", "/master"],
  },
  Marketing: {
    accentBg: "bg-sky-600",
    accentText: "text-sky-600 dark:text-sky-400",
    badgeBg: "bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    menus: ["/", "/planning"],
  },
  "Gudang RM": {
    accentBg: "bg-amber-600",
    accentText: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    menus: ["/", "/spk", "/master"],
  },
  Produksi: {
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-600 dark:text-emerald-400",
    badgeBg:
      "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    menus: ["/", "/produksi", "/spk"],
  },
  "Gudang FG": {
    accentBg: "bg-violet-600",
    accentText: "text-violet-600 dark:text-violet-400",
    badgeBg:
      "bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    menus: ["/", "/produksi"],
  },
};

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/planning", label: "Production Planning", icon: CalendarDays },
  { href: "/produksi", label: "Laporan Produksi", icon: Factory },
  { href: "/spk", label: "SPK & Bahan", icon: ClipboardList },
  { href: "/roster", label: "Roster Pekerja", icon: Users },
  { href: "/master", label: "Data & Pengaturan", icon: Database },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [role, setRole] = useState<Role>("Manager");
  const [lastSync, setLastSync] = useState("Baru saja");
  const [syncing, setSyncing] = useState(false);

  const activeConfig = ROLE_CONFIG[role];
  const visibleMenus = NAV_ITEMS.filter((item) =>
    activeConfig.menus.includes(item.href)
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const handleManualRefresh = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      const now = new Date();
      setLastSync(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 450);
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
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <Link className="flex items-center gap-3" href="/">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200">
              <Image
                alt="Logo PT. Bionic Natura"
                className="h-8 w-8 object-contain"
                height={32}
                src="/logo-bionic.png"
                width={32}
              />
            </div>
            <div className="leading-tight">
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                Plant Operation
              </p>
              <p className={`text-[11px] font-semibold ${activeConfig.accentText}`}>
                PT. Bionic Natura
              </p>
            </div>
          </Link>
          <button
            aria-label="Tutup sidebar"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <div
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeConfig.badgeBg}`}
          >
            Divisi Aktif: {role}
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleMenus.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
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
              className={`flex items-center gap-2 text-xs font-medium ${activeConfig.accentText}`}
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm lg:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              aria-label="Buka menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
              Mode Prototype (Data Contoh)
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <select
              aria-label="Pilih peran"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              onChange={(e) => setRole(e.target.value as Role)}
              value={role}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  Peran: {r}
                </option>
              ))}
            </select>

            <button
              aria-label="Refresh data"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={handleManualRefresh}
              type="button"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-teal-700" : ""}`}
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
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
