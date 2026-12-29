"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CUMULATIVE_DATA = [
  { tgl: "04 Jan", produksi: 12_000, kirim: 8000, target: 15_000 },
  { tgl: "05 Jan", produksi: 26_500, kirim: 16_000, target: 30_000 },
  { tgl: "06 Jan", produksi: 41_000, kirim: 24_000, target: 45_000 },
  { tgl: "07 Jan", produksi: 56_400, kirim: 32_000, target: 60_000 },
  { tgl: "08 Jan", produksi: 68_000, kirim: 44_000, target: 75_000 },
  { tgl: "09 Jan", produksi: 82_400, kirim: 58_000, target: 90_000 },
  { tgl: "10 Jan", produksi: 96_000, kirim: 72_000, target: 102_350 },
];

const OEE_GAUGE_DATA = [{ name: "OEE", value: 84.2, fill: "#0F766E" }];

const REJECT_DATA = [
  { name: "Gosong", value: 420, color: "#E11D48" },
  { name: "Sortir Packing", value: 310, color: "#D97706" },
  { name: "Remahan", value: 195, color: "#4F46E5" },
  { name: "Waste Kemasan", value: 140, color: "#7C3AED" },
  { name: "Sortir Metal", value: 65, color: "#0284C7" },
];

const DOWNTIME_DATA = [
  { penyebab: "Ganti Produk", menit: 65, color: "#EA580C" },
  { penyebab: "Setting Mesin", menit: 45, color: "#F97316" },
  { penyebab: "Tunggu Bahan", menit: 30, color: "#FB923C" },
  { penyebab: "Mesin Rusak", menit: 25, color: "#DC2626" },
  { penyebab: "Cleaning", menit: 20, color: "#0891B2" },
];

export function CumulativeProductionChart() {
  return (
    <div className="rounded-xl border border-t-4 border-slate-200 border-t-emerald-600 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
            Kumulatif Produksi vs Target &amp; Pengiriman
          </h2>
          <p className="text-[11px] text-slate-500">
            Satuan pcs • Ambang variance ±5% • Hover untuk rincian harian
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-600" /> Produksi
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-600" /> Pengiriman
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#1F1E4A]" /> Target
          </span>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={CUMULATIVE_DATA}>
            <defs>
              <linearGradient id="prodFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="shipFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#0891B2" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0891B2" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="tgl" fontSize={11} stroke="#64748B" tickLine={false} />
            <YAxis
              fontSize={11}
              stroke="#64748B"
              tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
            <Area
              dataKey="target"
              fill="none"
              name="Target (pcs)"
              stroke="#1F1E4A"
              strokeDasharray="5 5"
              strokeWidth={2}
              type="monotone"
            />
            <Area
              dataKey="produksi"
              fill="url(#prodFill)"
              name="Produksi (pcs)"
              stroke="#059669"
              strokeWidth={2.5}
              type="monotone"
            />
            <Area
              dataKey="kirim"
              fill="url(#shipFill)"
              name="Pengiriman (pcs)"
              stroke="#0891B2"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function OeeGaugeCard() {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-t-4 border-slate-200 border-t-[#0F766E] bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
          OEE Plant (Packing)
        </h2>
        <p className="text-[11px] text-slate-500">
          Availability × Performance × Quality
        </p>
      </div>

      <div className="relative mx-auto h-44 w-full max-w-[220px]">
        <ResponsiveContainer height="100%" width="100%">
          <RadialBarChart
            barSize={16}
            cx="50%"
            cy="55%"
            data={OEE_GAUGE_DATA}
            endAngle={0}
            innerRadius="72%"
            outerRadius="100%"
            startAngle={180}
          >
            <PolarAngleAxis domain={[0, 100]} tick={false} type="number" />
            <RadialBar background cornerRadius={10} dataKey="value" />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-7 text-center">
          <p className="font-bold font-mono text-3xl text-[#0F766E] tabular-nums dark:text-teal-400">
            84.2%
          </p>
          <p className="text-[11px] font-semibold text-emerald-600">
            Patokan ≥ 80%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center text-xs dark:border-slate-800">
        <div>
          <p className="text-[11px] text-sky-600">Availability</p>
          <p className="font-mono font-bold text-slate-800 tabular-nums dark:text-slate-200">
            91.0%
          </p>
        </div>
        <div>
          <p className="text-[11px] text-indigo-600">Performance</p>
          <p className="font-mono font-bold text-slate-800 tabular-nums dark:text-slate-200">
            94.5%
          </p>
        </div>
        <div>
          <p className="text-[11px] text-emerald-600">Quality</p>
          <p className="font-mono font-bold text-slate-800 tabular-nums dark:text-slate-200">
            98.0%
          </p>
        </div>
      </div>
    </div>
  );
}

export function RejectDonutChart() {
  const totalReject = REJECT_DATA.reduce((acc, cur) => acc + cur.value, 0);

  return (
    <div className="rounded-xl border border-t-4 border-slate-200 border-t-rose-600 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
        Komposisi Reject
      </h2>
      <p className="text-[11px] text-slate-500">
        Total{" "}
        <span className="font-mono font-semibold text-rose-600 tabular-nums">
          {totalReject.toLocaleString("id-ID")} pcs
        </span>{" "}
        • Ambang ≤ 2%
      </p>

      <div className="mt-2 h-44 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <PieChart>
            <Pie
              cx="50%"
              cy="50%"
              data={REJECT_DATA}
              dataKey="value"
              innerRadius={44}
              nameKey="name"
              outerRadius={68}
              paddingAngle={3}
            >
              {REJECT_DATA.map((entry) => (
                <Cell fill={entry.color} key={entry.name} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
        {REJECT_DATA.map((item) => (
          <span className="inline-flex items-center gap-1" key={item.name}>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DowntimeParetoChart() {
  return (
    <div className="rounded-xl border border-t-4 border-slate-200 border-t-orange-600 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
        Pareto Downtime Mesin
      </h2>
      <p className="text-[11px] text-slate-500">
        Total 185 menit • Diurutkan dari penyebab terbesar
      </p>

      <div className="mt-3 h-52 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={DOWNTIME_DATA} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid horizontal={false} stroke="#E2E8F0" strokeDasharray="3 3" />
            <XAxis fontSize={11} stroke="#64748B" type="number" />
            <YAxis
              dataKey="penyebab"
              fontSize={11}
              stroke="#64748B"
              type="category"
              width={92}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="menit" name="Menit" radius={[0, 6, 6, 0]}>
              {DOWNTIME_DATA.map((entry) => (
                <Cell fill={entry.color} key={entry.penyebab} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
