export interface BomItem {
  kodeRm: string;
  qty: number;
  satuanDasar: string;
  basis?: "PER_BATCH" | "PER_PCS";
}

export interface ForecastEntry {
  kodeProduk: string;
  tanggalKirim: string;
  qtyPcs: number;
  createdAt: string;
}

export type SpkStatus =
  | "TERBIT"
  | "BAHAN_KURANG"
  | "BAHAN_DICEK"
  | "MENUNGGU_PERSETUJUAN_RM"
  | "BAHAN_DITERIMA"
  | "DIPROSES"
  | "MENUNGGU_FG"
  | "SELESAI"
  | "BATAL";

export function hitungForecastTerbaru(
  entries: ForecastEntry[],
  kodeProduk: string,
  tanggalKirim: string
): number {
  const matching = entries
    .filter(
      (e) => e.kodeProduk === kodeProduk && e.tanggalKirim === tanggalKirim
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return matching.at(-1)?.qtyPcs ?? 0;
}

export function hitungTargetPeriode(params: {
  forecastPcs: number;
  stokFgAwalPcs: number;
  kategoriOrder: "MTO" | "MTS";
  safetyStockPcs: number;
}): number {
  const safety = params.kategoriOrder === "MTS" ? params.safetyStockPcs : 0;
  return Math.max(0, params.forecastPcs - params.stokFgAwalPcs + safety);
}

export function hitungPcsPerBatch(params: {
  totalGramPerBatch: number;
  rendemen: number;
  netoGr: number;
}): number | "DATA_BELUM_LENGKAP" {
  if (params.netoGr <= 0 || params.totalGramPerBatch <= 0 || params.rendemen <= 0) {
    return "DATA_BELUM_LENGKAP";
  }
  return (params.totalGramPerBatch * params.rendemen) / params.netoGr;
}

export function hitungBatchKelipatanSetengah(
  sisaPcs: number,
  pcsPerBatch: number
): number {
  if (sisaPcs <= 0 || pcsPerBatch <= 0) return 0;
  return Math.ceil((sisaPcs / pcsPerBatch) * 2) / 2;
}

export function hitungBeratBatchKg(bom: BomItem[]): number {
  const totalGram = bom
    .filter(
      (item) =>
        item.satuanDasar.toUpperCase() === "GRAM" &&
        (item.basis ?? "PER_BATCH") === "PER_BATCH"
    )
    .reduce((sum, item) => sum + item.qty, 0);
  return Math.floor(totalGram / 1000);
}

export function hitungDurasiMultiMesinMenit(
  totalPcs: number,
  kecepatanMesinPcsPerMenit: number[],
  menitGanti = 0
): number | "DATA_BELUM_LENGKAP" {
  const totalKecepatan = kecepatanMesinPcsPerMenit
    .filter((v) => v > 0)
    .reduce((a, b) => a + b, 0);
  if (totalKecepatan <= 0) return "DATA_BELUM_LENGKAP";
  return Math.ceil(totalPcs / totalKecepatan) + menitGanti;
}

export function hitungCapaianKirimTotal(
  items: { terkirim: number; forecast: number }[]
): number | "DATA_BELUM_LENGKAP" {
  const totalF = items.reduce((s, i) => s + i.forecast, 0);
  if (totalF <= 0) return "DATA_BELUM_LENGKAP";
  const capped = items.reduce((s, i) => s + Math.min(i.terkirim, i.forecast), 0);
  return Number(((capped / totalF) * 100).toFixed(2));
}

export function hitungTotalPcsKarton(
  karton: number,
  pcsReceh: number,
  pcsPerKarton: number
): number {
  return karton * pcsPerKarton + pcsReceh;
}

export function formatNomorSpk(params: {
  urutanBulan: number;
  kodeProduk: string;
  beratBatchKg: number;
  kodeFormula: string;
  bulan: number;
}): string {
  const seq = String(params.urutanBulan).padStart(3, "0");
  const bln = String(params.bulan).padStart(2, "0");
  return `${seq}/${params.kodeProduk}/${params.beratBatchKg}/${params.kodeFormula}/${bln}`;
}

export function formatKodeBatch(params: {
  juldate: number;
  yy: number;
  nomorBatch: number;
  kodeProduk: string;
}): string {
  const jd = String(params.juldate).padStart(3, "0");
  const yr = String(params.yy).padStart(2, "0");
  return `${jd} ${yr} ${params.nomorBatch} ${params.kodeProduk}`;
}

export function hitungOeeLengkap(params: {
  menitShift: number;
  istirahatMenit: number;
  hentiTerencanaMenit: number;
  downtimeMenit: number;
  pcsPerMenit: number;
  totalPcs: number;
  rejectPcs: number;
  rejectGram?: number;
  netoGr?: number;
}):
  | { availability: number; performance: number; quality: number; oeePct: number }
  | "DATA_BELUM_LENGKAP" {
  const waktuRencana =
    params.menitShift - params.istirahatMenit - params.hentiTerencanaMenit;
  const waktuJalan = waktuRencana - params.downtimeMenit;
  if (
    waktuRencana <= 0 ||
    waktuJalan <= 0 ||
    params.pcsPerMenit <= 0 ||
    params.totalPcs <= 0
  ) {
    return "DATA_BELUM_LENGKAP";
  }

  const rejectDariGram =
    params.rejectGram && params.netoGr && params.netoGr > 0
      ? params.rejectGram / params.netoGr
      : 0;
  const totalReject = params.rejectPcs + rejectDariGram;

  const availability = waktuJalan / waktuRencana;
  const performance = params.totalPcs / (params.pcsPerMenit * waktuJalan);
  const quality = (params.totalPcs - totalReject) / params.totalPcs;
  const oeePct = Number((availability * performance * quality * 100).toFixed(2));
  return { availability, performance, quality, oeePct };
}

export function hitungOee(params: {
  availability: number;
  performance: number;
  quality: number;
}): number {
  return Number(
    (params.availability * params.performance * params.quality * 100).toFixed(1)
  );
}

export function hitungVariancePct(
  hasilAktual: number,
  rencanaPcs: number
): number | "DATA_BELUM_LENGKAP" {
  if (rencanaPcs <= 0) return "DATA_BELUM_LENGKAP";
  return Number((((hasilAktual - rencanaPcs) / rencanaPcs) * 100).toFixed(2));
}

export function isFefoAlert(
  expiredIso: string,
  refDateIso: string,
  thresholdDays = 90
): boolean {
  const exp = new Date(expiredIso).getTime();
  const ref = new Date(refDateIso).getTime();
  const diffDays = (exp - ref) / (1000 * 60 * 60 * 24);
  return diffDays <= thresholdDays;
}

const VALID_SPK_TRANSITIONS: Record<SpkStatus, SpkStatus[]> = {
  TERBIT: ["BAHAN_DICEK", "BAHAN_KURANG", "BATAL"],
  BAHAN_KURANG: ["TERBIT", "BATAL"],
  BAHAN_DICEK: ["BAHAN_DITERIMA", "MENUNGGU_PERSETUJUAN_RM", "BATAL"],
  MENUNGGU_PERSETUJUAN_RM: ["BAHAN_DITERIMA", "BAHAN_KURANG", "BATAL"],
  BAHAN_DITERIMA: ["DIPROSES"],
  DIPROSES: ["MENUNGGU_FG"],
  MENUNGGU_FG: ["SELESAI"],
  SELESAI: [],
  BATAL: [],
};

export function isValidSpkTransition(from: SpkStatus, to: SpkStatus): boolean {
  return VALID_SPK_TRANSITIONS[from].includes(to);
}

/** Validate shift rotation: night shift (3 or L2) cannot immediately precede another shift */
export function isValidShiftSequence(shifts: string[]): boolean {
  for (let i = 0; i < shifts.length - 1; i++) {
    const cur = shifts[i];
    const next = shifts[i + 1];
    const isNight = cur === "3" || cur === "L2";
    const isOff = next === "LIBUR" || next === "OFF";
    if (isNight && !isOff && next !== cur) {
      return false;
    }
  }
  return true;
}

export function generateRosterRotation(
  days: number,
  mode: "3_SHIFT" | "LONG_SHIFT",
  groupOffset: number
): string[] {
  const pattern =
    mode === "3_SHIFT"
      ? ["1", "1", "2", "2", "3", "3", "LIBUR", "LIBUR"]
      : ["L1", "L1", "L2", "L2", "LIBUR", "LIBUR"];
  return Array.from(
    { length: days },
    (_, i) => pattern[(i + groupOffset) % pattern.length]
  );
}
