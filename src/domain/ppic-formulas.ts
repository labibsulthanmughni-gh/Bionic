export interface BomItem {
  kodeRm: string;
  qty: number;
  satuanDasar: string;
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

export function hitungBeratBatchKg(bom: BomItem[]): number {
  const totalGram = bom
    .filter((item) => item.satuanDasar.toUpperCase() === "GRAM")
    .reduce((sum, item) => sum + item.qty, 0);
  return Math.floor(totalGram / 1000);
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

export function hitungOee(params: {
  availability: number;
  performance: number;
  quality: number;
}): number {
  return Number(
    (params.availability * params.performance * params.quality * 100).toFixed(1)
  );
}
