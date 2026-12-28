"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";

interface CalendarEvent {
  kode: string;
  nama: string;
  batch: number;
  shift: string;
  status: "terbit" | "terjadwal" | "kurang";
}

const JAN_2027_EVENTS: Record<number, CalendarEvent[]> = {
  1: [],
  4: [
    {
      kode: "219",
      nama: "Brownie Chocochips 10g",
      batch: 15,
      shift: "Shift 1",
      status: "terbit",
    },
    {
      kode: "24",
      nama: "Ubi Ungu 50g",
      batch: 4,
      shift: "Shift 2",
      status: "terjadwal",
    },
  ],
  5: [
    {
      kode: "25",
      nama: "Ubi Kuning 50g",
      batch: 3,
      shift: "Shift 1",
      status: "kurang",
    },
  ],
  7: [
    {
      kode: "219",
      nama: "Brownie Chocochips 10g",
      batch: 10,
      shift: "Shift 1",
      status: "terbit",
    },
  ],
  12: [
    {
      kode: "24",
      nama: "Ubi Ungu 50g",
      batch: 6,
      shift: "Shift 1",
      status: "terjadwal",
    },
  ],
};

const HOLIDAYS: Record<number, string> = {
  1: "Tahun Baru",
};

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function ProductionCalendar() {
  const [selectedDay, setSelectedDay] = useState<number | null>(4);

  // Januari 2027 dimulai hari Jumat (index 4 jika Senin=0)
  const leadingEmpty = 4;
  const totalDays = 31;
  const cells = [
    ...Array.from({ length: leadingEmpty }, () => null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const selectedEvents = selectedDay ? (JAN_2027_EVENTS[selectedDay] ?? []) : [];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
            Kalender Produksi — Januari 2027
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> SPK Terbit
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-teal-600" /> Terjadwal
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Bahan Kurang
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Libur
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
        {DAYS.map((d) => (
          <div className="py-1" key={d}>
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) {
            return <div className="h-16 rounded-lg bg-slate-50/40 dark:bg-slate-800/20" key={`empty-${idx}`} />;
          }

          const isSunday = (leadingEmpty + day - 1) % 7 === 6;
          const holiday = HOLIDAYS[day];
          const events = JAN_2027_EVENTS[day] ?? [];
          const isSelected = selectedDay === day;

          return (
            <button
              className={`flex h-16 flex-col items-start justify-between rounded-lg border p-1.5 text-left transition-colors ${
                isSelected
                  ? "border-teal-700 bg-teal-50/60 dark:border-teal-500 dark:bg-teal-950/40"
                  : isSunday || holiday
                    ? "border-slate-100 bg-slate-100/70 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40"
                    : "border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              }`}
              key={day}
              onClick={() => setSelectedDay(day)}
              type="button"
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-[11px] font-semibold tabular-nums">
                  {day}
                </span>
                {holiday && (
                  <span className="truncate text-[9px] text-rose-500">
                    {holiday}
                  </span>
                )}
              </div>

              <div className="flex w-full flex-wrap gap-1">
                {events.map((ev) => (
                  <span
                    className={`rounded px-1 py-0.2 font-mono text-[9px] font-semibold text-white ${
                      ev.status === "terbit"
                        ? "bg-emerald-600"
                        : ev.status === "terjadwal"
                          ? "bg-teal-700"
                          : "bg-rose-600"
                    }`}
                    key={`${day}-${ev.kode}`}
                  >
                    {ev.kode}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Detail Tanggal {selectedDay} Januari 2027
          </p>
          {selectedEvents.length === 0 ? (
            <p className="mt-1 text-slate-500">
              {HOLIDAYS[selectedDay]
                ? `Hari Libur: ${HOLIDAYS[selectedDay]}`
                : "Tidak ada jadwal produksi."}
            </p>
          ) : (
            <ul className="mt-2 space-y-1">
              {selectedEvents.map((ev) => (
                <li
                  className="flex items-center justify-between text-slate-700 dark:text-slate-300"
                  key={`${ev.kode}-${ev.shift}`}
                >
                  <span>
                    <strong className="font-mono">{ev.kode}</strong> — {ev.nama}{" "}
                    ({ev.shift})
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {ev.batch} batch
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
