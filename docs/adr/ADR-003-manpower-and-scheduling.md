# ADR-003: Penjadwalan Kalender, Pipelining Proses, & Man Power 3 Divisi

- **Status**: Disetujui (29 Desember 2026)
- **Konteks**: Lini produksi memiliki bottleneck berbeda (mis. Oven 1 shift, Packing 3 shift), operator proses berikutnya masuk setelah batch 1 selesai, dan jadwal shift harus mencakup Man Power 3 divisi (RM, Produksi, FG).
- **Keputusan**:
  1. **Skenario Lini & Proses di `/master`**: `MASTER_LINI` dinamis, `MASTER_MESIN.kode_proses`, `URUTAN_PROSES.pemicu_mulai` (`SETELAH_1_BATCH` / `SETELAH_SEMUA_BATCH` + `jeda_jam`), `JAM_KERJA` dengan jam istirahat tetap (`istirahat_mulai`–`istirahat_selesai`). Dapat dikelola oleh PPIC, Produksi, dan Super Admin.
  2. **Penjadwalan + Roster di `/planning` (3 Tab)**:
     - Tab 1: Bar *Generate Jadwal 1 Minggu* + Kalender interaktif (klik tanggal untuk input/edit/hapus manual) + rekap Man Power 3 divisi.
     - Tab 2: *Generate Roster Shift* (3-Shift / Long-Shift, aktif setelah Jadwal 1 Minggu tersedia) & Penugasan Nama Operator per divisi (`KURANG_OPERATOR` + saran pengganti/lembur aman).
     - Tab 3: CRUD Pekerja & Cuti untuk 3 divisi (`WAREHOUSE_RM`, `PRODUKSI`, `WAREHOUSE_FG`).
  3. **Input Kebutuhan Man Power RM & FG**: Tersedia ruang/form khusus bagi **Warehouse RM** dan **Warehouse FG** untuk mengisi/mengedit/menghapus kebutuhan Man Power setiap shift, yang langsung tersinkron ke rekap `/planning` dan generator roster.
- **Konsekuensi**: Menambahkan tabel/tab kebutuhan Man Power per shift (`KEBUTUHAN_MP` atau kolom di `AGENDA`/rencana shift) agar input RM & FG terpisah bersih dari perhitungan mesin Produksi.
