import { describe, expect, it } from "vitest";
import {
  formatNomorSpk,
  hitungBeratBatchKg,
  hitungOee,
  hitungTargetPeriode,
} from "../ppic-formulas";

describe("PPIC Domain Formulas", () => {
  it("menghitung target periode MTO dan MTS dengan benar", () => {
    expect(
      hitungTargetPeriode({
        forecastPcs: 65_850,
        stokFgAwalPcs: 0,
        kategoriOrder: "MTO",
        safetyStockPcs: 2000,
      })
    ).toBe(65_850);

    expect(
      hitungTargetPeriode({
        forecastPcs: 20_000,
        stokFgAwalPcs: 1500,
        kategoriOrder: "MTS",
        safetyStockPcs: 2000,
      })
    ).toBe(20_500);
  });

  it("hanya menjumlahkan bahan bersatuan GRAM untuk berat batch kg", () => {
    const beratKg = hitungBeratBatchKg([
      { kodeRm: "B02G", qty: 17_834, satuanDasar: "GRAM" },
      { kodeRm: "J01E", qty: 29_500, satuanDasar: "GRAM" },
      { kodeRm: "BK310", qty: 74, satuanDasar: "PCS" },
      { kodeRm: "BK311", qty: 0.46, satuanDasar: "ROL" },
    ]);
    expect(beratKg).toBe(47);
  });

  it("memformat nomor SPK sesuai aturan PRD", () => {
    expect(
      formatNomorSpk({
        urutanBulan: 8,
        kodeProduk: "219",
        beratBatchKg: 47,
        kodeFormula: "G012632802",
        bulan: 12,
      })
    ).toBe("008/219/47/G012632802/12");
  });

  it("menghitung OEE dalam persen", () => {
    expect(
      hitungOee({ availability: 0.91, performance: 0.945, quality: 0.98 })
    ).toBe(84.3);
  });
});
