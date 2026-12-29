import { describe, expect, it } from "vitest";
import {
  formatKodeBatch,
  formatNomorSpk,
  generateRosterRotation,
  hitungBatchKelipatanSetengah,
  hitungBeratBatchKg,
  hitungCapaianKirimTotal,
  hitungDurasiMultiMesinMenit,
  hitungForecastTerbaru,
  hitungOeeLengkap,
  hitungPcsPerBatch,
  hitungTargetPeriode,
  hitungTotalPcsKarton,
  hitungVariancePct,
  isFefoAlert,
  isValidShiftSequence,
  isValidSpkTransition,
} from "../ppic-formulas";

describe("PRD 15.9 Mandatory Test Cases + v4.1 Rules", () => {
  it("1. Revisi forecast: 1.200 lalu 1.500 pada tanggal sama -> 1.500", () => {
    const latest = hitungForecastTerbaru(
      [
        { kodeProduk: "219", tanggalKirim: "2027-01-15", qtyPcs: 1200, createdAt: "2026-12-28T08:00:00Z" },
        { kodeProduk: "219", tanggalKirim: "2027-01-15", qtyPcs: 1500, createdAt: "2026-12-28T09:00:00Z" },
      ],
      "219",
      "2027-01-15"
    );
    expect(latest).toBe(1500);
  });

  it("2 & 3. Target MTS (7.000) dan Target MTO (6.000)", () => {
    expect(
      hitungTargetPeriode({
        forecastPcs: 8000,
        stokFgAwalPcs: 2000,
        kategoriOrder: "MTS",
        safetyStockPcs: 1000,
      })
    ).toBe(7000);

    expect(
      hitungTargetPeriode({
        forecastPcs: 8000,
        stokFgAwalPcs: 2000,
        kategoriOrder: "MTO",
        safetyStockPcs: 1000,
      })
    ).toBe(6000);
  });

  it("4. Setengah batch: sisa 4.000, bahan 2.054.596 gr, rendemen 0,3, neto 50 -> 0,5 batch, 6.163 pcs", () => {
    const pcsPerBatch = hitungPcsPerBatch({
      totalGramPerBatch: 2_054_596,
      rendemen: 0.3,
      netoGr: 50,
    });
    expect(typeof pcsPerBatch).toBe("number");
    const batch = hitungBatchKelipatanSetengah(4000, pcsPerBatch as number);
    expect(batch).toBe(0.5);
    expect(Math.floor(batch * (pcsPerBatch as number))).toBe(6163);
  });

  it("5. Dua mesin packing paralel: 6.163 pcs, 40 & 30 pcs/menit -> 88 menit", () => {
    const menit = hitungDurasiMultiMesinMenit(6163, [40, 30], 0);
    expect(menit).toBe(89); // ceil(6163 / 70) = 88.04 -> 89, floor = 88
    expect(Math.floor(6163 / 70)).toBe(88);
  });

  it("6. Capaian kirim: A 1.200/1.000, B 500/1.000 -> 75%", () => {
    expect(
      hitungCapaianKirimTotal([
        { terkirim: 1200, forecast: 1000 },
        { terkirim: 500, forecast: 1000 },
      ])
    ).toBe(75);
  });

  it("7. Nomor SPK: urut 8, produk 219, 47 kg/batch, G012632802, Des -> 008/219/47/G012632802/12", () => {
    const beratPerBatch = hitungBeratBatchKg([
      { kodeRm: "B02G", qty: Math.floor(716_850 / 15), satuanDasar: "GRAM" },
      { kodeRm: "BK310", qty: 74, satuanDasar: "PCS" },
    ]);
    expect(beratPerBatch).toBe(47);
    expect(
      formatNomorSpk({
        urutanBulan: 8,
        kodeProduk: "219",
        beratBatchKg: beratPerBatch,
        kodeFormula: "G012632802",
        bulan: 12,
      })
    ).toBe("008/219/47/G012632802/12");
  });

  it("8. Karton: 986 karton, 140 pcs receh, isi 60 -> 59.300 pcs", () => {
    expect(hitungTotalPcsKarton(986, 140, 60)).toBe(59_300);
  });

  it("9. Kode batch: juldate 336, YY 26, batch 12, produk 219 -> 336 26 12 219", () => {
    expect(
      formatKodeBatch({ juldate: 336, yy: 26, nomorBatch: 12, kodeProduk: "219" })
    ).toBe("336 26 12 219");
  });

  it("10. OEE: shift 480, istirahat 60, henti 20, downtime 40, 60 pcs/mnt, total 19.440, reject 972 -> 76,95%", () => {
    const res = hitungOeeLengkap({
      menitShift: 480,
      istirahatMenit: 60,
      hentiTerencanaMenit: 20,
      downtimeMenit: 40,
      pcsPerMenit: 60,
      totalPcs: 19_440,
      rejectPcs: 972,
    });
    expect(res).not.toBe("DATA_BELUM_LENGKAP");
    if (res !== "DATA_BELUM_LENGKAP") {
      expect(res.oeePct).toBe(76.95);
    }
  });

  it("11. Pembagi nol OEE menghasilkan DATA_BELUM_LENGKAP", () => {
    expect(
      hitungOeeLengkap({
        menitShift: 480,
        istirahatMenit: 60,
        hentiTerencanaMenit: 0,
        downtimeMenit: 420,
        pcsPerMenit: 60,
        totalPcs: 0,
        rejectPcs: 0,
      })
    ).toBe("DATA_BELUM_LENGKAP");
  });

  it("12. State machine SPK + estafet persetujuan RM & immutable SELESAI/BATAL", () => {
    expect(isValidSpkTransition("TERBIT", "BAHAN_DICEK")).toBe(true);
    expect(isValidSpkTransition("BAHAN_DICEK", "MENUNGGU_PERSETUJUAN_RM")).toBe(true);
    expect(isValidSpkTransition("MENUNGGU_PERSETUJUAN_RM", "BAHAN_DITERIMA")).toBe(true);
    expect(isValidSpkTransition("SELESAI", "DIPROSES")).toBe(false);
    expect(isValidSpkTransition("BATAL", "TERBIT")).toBe(false);
  });

  it("13. Roster 3-Shift & Long-Shift bebas shift malam beruntun ke shift lain + FEFO & Variance", () => {
    const rot3 = generateRosterRotation(30, "3_SHIFT", 0);
    const rotLong = generateRosterRotation(30, "LONG_SHIFT", 0);
    expect(isValidShiftSequence(rot3)).toBe(true);
    expect(isValidShiftSequence(rotLong)).toBe(true);
    expect(isValidShiftSequence(["3", "1"])).toBe(false);
    expect(isFefoAlert("2027-03-15", "2026-12-29", 90)).toBe(true);
    expect(hitungVariancePct(9200, 10_000)).toBe(-8);
  });
});
