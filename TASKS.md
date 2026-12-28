# TASKS: PPIC Dashboard

Sumber kebenaran: `PRD.md` (v3.0). Nomor bagian di bawah merujuk ke PRD.

## P. Planning (diselesaikan pemilik produk, bukan agent)
- [x] PRD: tujuan, aktor, use case, kebutuhan dan acceptance
- [x] Spek fitur, status SPK, aturan Ringkasan (bagian 16)
- [x] Skema tab, rumus, daftar API, kasus uji (bagian 15)
- [x] Task list
- [x] Waktu, hari libur, long shift bisa diatur PPIC (16.5); pembelian RM di luar aplikasi
- [x] Peringatan bahan kurang disetujui
- [ ] Setujui atau ubah sisa aturan bertanda (usulan) di bagian 16
- [x] Draf data contoh: `PPIC_Draft_Spreadsheet_v3.xlsx`
- [ ] Cek data contoh: kode K04I, neto, rendemen, mesin, proses
- [ ] Persetujuan manager
- **Selesai jika:** semua kotak tercentang; baru mulai T0

## T0. Prototype dan kontrak data
- [ ] Komponen Next.js dengan data contoh: app shell, Ringkasan, Production Planning, laporan produksi
- [ ] Tipe TypeScript dan skema Zod untuk setiap tab dan respons API, dipakai bersama frontend dan backend
- **Selesai jika:** perwakilan divisi menyetujui tampilan di laptop dan HP

Untuk tiap fitur T3 sampai T9: UI dengan data contoh, lalu API dan rumus, sambungkan, uji, coba oleh pemilik produk.

## Cara kerja agent
- Kerjakan satu tugas (T0, T1, ...) per sesi, berurutan. Status dan syarat ikut bagian 16.
- Sebelum menulis kode: tulis rencana file dan pertanyaan.
- Ikuti 15.1. Jika PRD tidak menjawab, tanyakan, jangan mengarang.
- Centang hanya jika sudah diuji. Selesai satu tugas: jalankan `typecheck`, `test`, `build`, lalu laporkan dan commit.
- Hanya data contoh. Jangan commit `.env`.

## T1. Fondasi (15.2, 15.3)
- [ ] Proyek Next.js App Router, TypeScript strict, Tailwind, Vitest
- [ ] `.env.example` berisi semua variabel, tanpa nilai rahasia
- [ ] `scripts/setup-sheet.ts` membuat semua tab dan header sama persis dengan `PPIC_Draft_Spreadsheet_v3.xlsx`, termasuk MODE_KERJA dan PENGATURAN; aman dijalankan dua kali
- [ ] Repository Sheets di `src/data`: baca batch, cache, tulis nilai RAW
- [ ] Kunci tulis Redis dan cek kolom `version`
- **Selesai jika:** setup berjalan di spreadsheet kosong; dua penulisan bersamaan tidak saling menimpa

## T2. Login, hak akses, log (15.6, bagian 9)
- [ ] Login, logout, ganti password wajib, kunci akun setelah 5 kali salah
- [ ] Token 1 jam, perpanjangan sampai 6 jam, `token_version`
- [ ] Guard peran di setiap route dan pembatasan permintaan
- [ ] LOG_AKTIVITAS untuk login dan semua penulisan
- [ ] Skrip pembuat user PPIC pertama, password dari input, bukan dari kode
- **Selesai jika:** uji Token, Peran, dan lock akun lolos

## T3. Menu Data & Pengaturan (15.8)
- [ ] Satu menu bertab: Produk, Bahan & Formula, Satuan & Konversi, Proses & Mesin, Waktu & Libur, User
- [ ] Gudang RM hanya tab Bahan, kolom terbatas
- [ ] Pengaturan waktu sesuai 16.5: jam shift dan long shift, mode kerja, libur mingguan, tanggal khusus
- [ ] Satu formula aktif per produk; kode formula manual dan unik
- [ ] Tambah, ubah, tandai hapus dengan alasan, pulihkan
- [ ] Satuan yang sudah dipakai tidak bisa dihapus
- **Selesai jika:** produk contoh 219 lengkap dengan formula dan konversi karton

## T4. Forecast dan stok (UC-01, UC-08)
- [ ] LOG_FC, LOG_RM, LOG_FG: daftar, tambah, ubah, hapus, pulihkan
- [ ] Revisi forecast terbaru dipakai, riwayat tampil
- [ ] Stok minus ditolak, termasuk akibat edit atau hapus
- **Selesai jika:** uji Revisi forecast dan Simpan bersamaan lolos

## T5. Rumus dan jadwal (15.5, UC-02)
- [ ] pcs per batch hanya menjumlahkan bahan bersatuan GRAM
- [ ] Target periode, batch, kebutuhan, pembelian, status bahan di `src/domain`
- [ ] Jadwal per jam: urutan proses, istirahat, libur, bentrok mesin, man power, semua dari pengaturan
- [ ] PPIC bisa mengubah tanggal, shift, jam mulai pekerjaan yang belum diproses
- [ ] Peringatan bahan kurang (nama, stok, butuh, selisih); batch tidak diturunkan otomatis
- [ ] Rencana mingguan dan agenda di Production Planning
- **Selesai jika:** uji Target MTS/MTO, Setengah batch, Dua mesin packing lolos; ada uji jadwal yang melewati libur

## T6. SPK dan bahan (UC-02, UC-03)
- [ ] Terbitkan, revisi, batal SPK; nomor mulai lagi tiap bulan
- [ ] Perpindahan status hanya sesuai 16.2, dengan uji untuk yang ditolak
- [ ] Cetak SPK mengikuti contoh, footnote verifikasi, cek mesin dikosongkan
- [ ] Serah, terima, kurang, lebih, substitusi dengan persetujuan PPIC
- [ ] Stok bahan berkurang saat Produksi mengonfirmasi, tidak dua kali
- **Selesai jika:** uji Nomor SPK lolos dan alur status berjalan penuh

## T7. Produksi dan OEE (UC-04, UC-05, UC-06)
- [ ] Laporan per shift: hasil per kode batch, reject, downtime, sampel QC, trial
- [ ] Juldate, nomor batch, expired diisi Produksi; kode batch tidak ganda
- [ ] Verifikasi FG menambah stok satu kali; selisih wajib alasan
- [ ] Pengiriman dan penutupan SPK
- [ ] OEE per produk, hari, shift, mesin
- **Selesai jika:** uji Karton, Kode batch, OEE lolos

## T8. Roster (UC-07)
- [ ] Master pekerja, kemampuan, cuti
- [ ] Mode 3 shift (2-2-2-libur 2, empat grup) dan long shift (2-2-libur 2, tiga grup)
- [ ] Penugasan sesuai kemampuan; ganti manual dengan validasi rotasi
- [ ] Peringatan lembur per hari dan per minggu
- **Selesai jika:** uji otomatis membuktikan tidak ada shift malam yang disambung shift lain

## T9. Ringkasan (15.8)
- [ ] Filter bulan atau rentang, dan produk
- [ ] Enam kotak alur dan daftar perlu tindakan sesuai 16.3
- [ ] Kartu produk: bar produksi/target, bar kirim/forecast, stok, bahan, update tiap divisi
- [ ] Grafik kumulatif dan kalender bulanan
- **Selesai jika:** angka cocok dengan hitungan manual untuk 3 produk contoh; uji Capaian kirim lolos

## T10. Rilis
- [ ] Audit keamanan, perbaiki temuan berat
- [ ] Uji di HP dan laptop, tanpa geser ke samping (kecuali cetak)
- [ ] Ringkasan diukur, target 3 detik
- [ ] Backup spreadsheet harian
- [ ] Deploy Vercel dengan data contoh, panduan domain Cloudflare untuk IT
- **Selesai jika:** semua kasus uji 15.9 lolos
