# Glossary Domain: Plant Operation (PT. Bionic Natura)

Kamus istilah tunggal agar pemahaman antara pemilik produk dan pengembang selalu selaras.

| Istilah | Definisi Resmi di Plant Operation |
| --- | --- |
| **Lini (`MASTER_LINI`)** | Jalur produksi dinamis (mis. `BROWNIES`, `KERIPIK`, atau lini baru) yang memiliki urutan proses sendiri. |
| **Batch** | Satu kali siklus adonan/masak berdasarkan 1x takaran `BOM` (`PER_BATCH`). Penjadwalan memakai kelipatan `0,5` batch. |
| **Pipelining (`SETELAH_1_BATCH`)** | Aturan bahwa proses berikutnya (mis. Packing) & jam masuk operatornya dapat mulai segera setelah minimal 1 batch dari proses sebelumnya selesai + `jeda_jam`. |
| **SPK (Surat Perintah Kerja)** | Dokumen kerja resmi yang **hanya diterbitkan PPIC** (atau Super Admin); divisi lain hanya mengisi/mengedit kolom bagiannya masing-masing. Satu SPK dapat berjalan lintas hari/shift. |
| **WIP (Work In Progress)** | Hasil proses awal (mis. sudah digoreng/dioven) yang belum selesai dipacking di shift yang sama dan menginap untuk dipacking besoknya. |
| **Kode Batch** | Identitas unik hasil packing: `juldate(3) YY nomor_batch kode_produk`. Untuk WIP yang dipacking besoknya, `juldate` & `expired` mengikuti tanggal packing. |
| **Sisa Rol** | Sisa gulungan kemasan di lantai produksi yang dipakai lanjut untuk pengemasan SPK berikutnya (dicatat per SPK, tidak dikembalikan ke stok Warehouse RM). |
| **Verifikasi Ulang** | Status `MENUNGGU_VERIFIKASI_ULANG` yang otomatis aktif jika Produksi mengedit laporan yang sudah diverifikasi Warehouse FG; memicu notifikasi ke Warehouse FG & PPIC. |
| **FEFO** | *First Expired First Out* — prioritas pengiriman barang jadi dari tanggal `expired` terdekat, dengan peringatan untuk batch sisa simpan < 90 hari. |
| **Variance Rendemen** | Persentase selisih hasil aktual produksi SPK dibandingkan target rencana; disorot jika melenceng > ±5%. |
| **Man Power** | Jumlah kebutuhan operator/staf per shift yang dihitung untuk 3 divisi operasional: **Warehouse RM, Produksi, dan Warehouse FG**. |
| **OEE** | *Overall Equipment Effectiveness* (Packing) = `Availability × Performance × Quality`. Pembagi nol menghasilkan `DATA_BELUM_LENGKAP`. |
