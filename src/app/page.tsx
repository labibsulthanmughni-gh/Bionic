"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Gauge,
  Package,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  ACTION_ITEMS,
  DIVISION_FLOW,
  PRODUCT_CARDS,
} from "@/data/mock-plant";
import { ProductionCalendar } from "@/components/production-calendar";

export default function RingkasanPage() {
  const [traceQuery, setTraceQuery] = useState("");
  const [dataSource, setDataSource] = useState("mock-example");

  useEffect(() => {
    const fetchSummary = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/summary");
        if (res.ok) {
          const json = (await res.json()) as { source?: string };
          if (json.source) setDataSource(json.source);
        }
      } catch {
        // Abaikan error jaringan sementara saat polling
      }
    };

    fetchSummary();
    const timer = setInterval(fetchSummary, 20_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-xl text-slate-900 sm:text-2xl dark:text-white">
            Ringkasan Plant Operation
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pantau alur lintas divisi, capaian target produksi, dan OEE secara
            real-time ({dataSource === "google-sheets" ? "Live Sheets" : "Data Contoh"}).
          </p>
        </div>

        {/* Batch Traceability Quick Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            onChange={(e) => setTraceQuery(e.target.value)}
            placeholder="Lacak No. SPK atau Kode Batch..."
            type="text"
            value={traceQuery}
          />
        </div>
      </div>

      {traceQuery.trim().length > 0 && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-sm dark:border-teal-800 dark:bg-teal-950/40">
          <p className="font-semibold text-teal-900 dark:text-teal-200">
            Hasil Pelacakan Cepat: <span className="font-mono">{traceQuery}</span>
          </p>
          <p className="mt-1 text-xs text-teal-800 dark:text-teal-300">
            SPK 008/219/47/G012632802/12 → Formula G012632802 → Mesin M01 →
            Hasil 740 Karton (44.400 pcs) → Status: Berjalan.
          </p>
        </div>
      )}

      {/* 6 Kotak Alur Divisi */}
      <section>
        <h2 className="mb-3 font-semibold text-sm text-slate-700 dark:text-slate-300">
          Alur Operasional &amp; Update Divisi
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {DIVISION_FLOW.map((item, idx) => {
            const topAccents = [
              "border-t-sky-600",
              "border-t-indigo-600",
              "border-t-amber-600",
              "border-t-emerald-600",
              "border-t-violet-600",
              "border-t-teal-700",
            ];
            return (
            <div
              className={`rounded-xl border border-t-4 border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 ${topAccents[idx] ?? "border-t-teal-700"}`}
              key={item.divisi}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-slate-900 dark:text-white">
                  {item.divisi}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.status === "aman"
                      ? "bg-emerald-500"
                      : item.status === "perhatian"
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                />
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {item.ringkas}
              </p>
              <div className="mt-2.5 flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="h-3 w-3" />
                <span>{item.lastUpdate}</span>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* OEE & Perlu Tindakan */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* OEE Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
              OEE Plant (Hari Ini)
            </h2>
            <Gauge className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          </div>
          <p className="mt-2 font-bold font-mono text-3xl text-teal-700 tabular-nums dark:text-teal-400">
            84.2%
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <div>
              <p className="text-slate-400">Availability</p>
              <p className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                91.0%
              </p>
            </div>
            <div>
              <p className="text-slate-400">Performance</p>
              <p className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                94.5%
              </p>
            </div>
            <div>
              <p className="text-slate-400">Quality</p>
              <p className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                98.0%
              </p>
            </div>
          </div>
        </div>

        {/* Perlu Tindakan */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
              Perlu Tindakan
            </h2>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              {ACTION_ITEMS.length} item
            </span>
          </div>
          <div className="space-y-2">
            {ACTION_ITEMS.map((act) => (
              <div
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                key={act.id}
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle
                    className={`h-4 w-4 shrink-0 ${
                      act.prioritas === "tinggi"
                        ? "text-rose-500"
                        : "text-amber-500"
                    }`}
                  />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {act.judul}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {act.divisi} • {act.waktu}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Kartu Produk */}
      <section>
        <h2 className="mb-3 font-semibold text-sm text-slate-700 dark:text-slate-300">
          Kartu Produk Aktif (Periode Berjalan)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PRODUCT_CARDS.map((p) => {
            const prodPct =
              p.targetPcs > 0
                ? Math.min(100, Math.round((p.hasilPcs / p.targetPcs) * 100))
                : 0;
            const shipPct =
              p.forecastPcs > 0
                ? Math.min(
                    100,
                    Math.round((p.terkirimPcs / p.forecastPcs) * 100)
                  )
                : 0;

            return (
              <div
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                key={p.kode}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {p.kode}
                      </span>
                      <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                        {p.kategoriOrder}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-sm text-slate-900 dark:text-white">
                      {p.namaSingkat}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      p.statusBahan === "Aman"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : p.statusBahan === "Menipis"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    {p.statusBahan === "Aman" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Package className="h-3 w-3" />
                    )}
                    Bahan: {p.statusBahan}
                  </span>
                </div>

                {/* Progress Bars */}
                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <div className="mb-1 flex justify-between">
                      <span className="text-slate-500">Produksi / Target</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                        {p.hasilPcs.toLocaleString("id-ID")} /{" "}
                        {p.targetPcs.toLocaleString("id-ID")} pcs ({prodPct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-teal-700 dark:bg-teal-500"
                        style={{ width: `${prodPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between">
                      <span className="text-slate-500">Kirim / Forecast</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                        {p.terkirimPcs.toLocaleString("id-ID")} /{" "}
                        {p.forecastPcs.toLocaleString("id-ID")} pcs ({shipPct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${shipPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Update Divisi */}
                <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-slate-800">
                  <span>Mkt: {p.updateDivisi.marketing}</span>
                  <span>PPIC: {p.updateDivisi.ppic}</span>
                  <span>RM: {p.updateDivisi.rm}</span>
                  <span>Prod: {p.updateDivisi.produksi}</span>
                  <span>FG: {p.updateDivisi.fg}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kalender Produksi Bulanan */}
      <ProductionCalendar />
    </div>
  );
}
