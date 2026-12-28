export interface DivisionStatus {
  divisi: string;
  aktor: string;
  ringkas: string;
  lastUpdate: string;
  status: "aman" | "perhatian" | "kritis";
}

export interface ProductCardData {
  kode: string;
  namaSingkat: string;
  kategoriOrder: "MTO" | "MTS";
  forecastPcs: number;
  stokFgPcs: number;
  targetPcs: number;
  hasilPcs: number;
  terkirimPcs: number;
  statusBahan: "Aman" | "Menipis" | "Kurang";
  updateDivisi: {
    marketing: string;
    ppic: string;
    rm: string;
    produksi: string;
    fg: string;
  };
}

export interface ActionItem {
  id: string;
  judul: string;
  divisi: string;
  prioritas: "tinggi" | "sedang";
  waktu: string;
}

export const DIVISION_FLOW: DivisionStatus[] = [
  {
    divisi: "1. Marketing",
    aktor: "Forecast",
    ringkas: "3 produk aktif (103.850 pcs)",
    lastUpdate: "10 mnt lalu",
    status: "aman",
  },
  {
    divisi: "2. PPIC",
    aktor: "Rencana & SPK",
    ringkas: "2 SPK berjalan, 1 draft",
    lastUpdate: "5 mnt lalu",
    status: "aman",
  },
  {
    divisi: "3. Gudang RM",
    aktor: "Bahan Baku",
    ringkas: "1 bahan menipis (W01F)",
    lastUpdate: "18 mnt lalu",
    status: "perhatian",
  },
  {
    divisi: "4. Produksi",
    aktor: "Shift & Mesin",
    ringkas: "M01 & M02 aktif (Shift 1)",
    lastUpdate: "2 mnt lalu",
    status: "aman",
  },
  {
    divisi: "5. Gudang FG",
    aktor: "Verifikasi & Kirim",
    ringkas: "1 batch menunggu verifikasi",
    lastUpdate: "12 mnt lalu",
    status: "perhatian",
  },
  {
    divisi: "6. Manager",
    aktor: "OEE & Log",
    ringkas: "OEE Plant: 84.2%",
    lastUpdate: "Real-time",
    status: "aman",
  },
];

export const PRODUCT_CARDS: ProductCardData[] = [
  {
    kode: "219",
    namaSingkat: "Brownie Chocochips 10g",
    kategoriOrder: "MTO",
    forecastPcs: 65_850,
    stokFgPcs: 0,
    targetPcs: 65_850,
    hasilPcs: 44_400,
    terkirimPcs: 24_000,
    statusBahan: "Aman",
    updateDivisi: {
      marketing: "08:15",
      ppic: "08:40",
      rm: "09:10",
      produksi: "13:05",
      fg: "12:30",
    },
  },
  {
    kode: "24",
    namaSingkat: "Ubi Ungu 50g",
    kategoriOrder: "MTS",
    forecastPcs: 20_000,
    stokFgPcs: 1500,
    targetPcs: 20_500,
    hasilPcs: 12_000,
    terkirimPcs: 8000,
    statusBahan: "Menipis",
    updateDivisi: {
      marketing: "Kemarin",
      ppic: "07:50",
      rm: "08:30",
      produksi: "11:45",
      fg: "10:15",
    },
  },
  {
    kode: "25",
    namaSingkat: "Ubi Kuning 50g",
    kategoriOrder: "MTO",
    forecastPcs: 18_000,
    stokFgPcs: 2000,
    targetPcs: 16_000,
    hasilPcs: 0,
    terkirimPcs: 0,
    statusBahan: "Kurang",
    updateDivisi: {
      marketing: "Kemarin",
      ppic: "08:00",
      rm: "09:05",
      produksi: "-",
      fg: "-",
    },
  },
];

export const ACTION_ITEMS: ActionItem[] = [
  {
    id: "ACT-01",
    judul: "Persetujuan substitusi bahan W01F pada SPK 008/219/47/G012632802/12",
    divisi: "PPIC",
    prioritas: "tinggi",
    waktu: "12 mnt lalu",
  },
  {
    id: "ACT-02",
    judul: "Verifikasi 185 karton Brownie Chocochips 10g (Batch 3622601219)",
    divisi: "Gudang FG",
    prioritas: "sedang",
    waktu: "25 mnt lalu",
  },
  {
    id: "ACT-03",
    judul: "Stok bahan E06A kurang 450 kg untuk jadwal Ubi Kuning 50g",
    divisi: "Gudang RM",
    prioritas: "tinggi",
    waktu: "40 mnt lalu",
  },
];
