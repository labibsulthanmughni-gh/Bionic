# PRD PPIC Dashboard

Versi 3.0, draf untuk persetujuan, 28 Desember 2026. Menggantikan PRD 2.0.

## 1. Tujuan dan ruang lingkup

Satu aplikasi web untuk alur forecast, rencana produksi, SPK, bahan, hasil produksi, barang jadi, dan pengiriman PT. Bionic Natura.

Ukuran berhasil:

- Tiap divisi menginput datanya sendiri dan tidak perlu membuka spreadsheet.
- Setiap hasil produksi bisa ditelusuri dari SPK, kode formula, kode batch, dan tanggal expired.
- Manager melihat kondisi keseluruhan dalam satu halaman, lengkap dengan waktu update tiap divisi.

Belum termasuk: input Maintenance dan QC, tanda tangan basah atau digital, dan pemindahan data laporan lama.

## 2. Arsitektur

Browser mengakses domain perusahaan di Cloudflare, yang diarahkan ke aplikasi Next.js di Vercel. Server Next.js membaca dan menulis Google Sheets lewat Google Sheets API dengan service account. Browser tidak pernah mengakses Sheets secara langsung.

| Hal | Ketentuan |
| --- | --- |
| Data | Satu spreadsheet, dibagikan hanya ke service account dan pemilik |
| Aturan hitung | Ditulis ulang di server Next.js. Rumus spreadsheet tidak lagi menjadi acuan |
| Kuota Sheets API | Baca digabung per permintaan (batch) dan disimpan sementara (cache) |
| Simpan bersamaan | Penulisan diantrekan dengan kunci terpusat di luar Vercel, misalnya Redis |
| Paket Vercel | Hobby (gratis) sementara untuk uji coba dengan data contoh. Pindah ke Pro sebelum dipakai untuk kerja, karena Hobby hanya untuk pemakaian non-komersial |

## 3. Aktor

| Aktor | Tanggung jawab |
| --- | --- |
| PPIC | Master data, forecast dicek, jadwal, SPK, roster, user, penutupan SPK |
| Marketing | Forecast dan revisinya |
| Gudang RM | Stok bahan, serah bahan, tambahan bahan, usul substitusi |
| Produksi | Terima bahan, catatan produksi, hasil, reject, downtime |
| Gudang FG | Verifikasi hasil, stok barang jadi, pengiriman |
| Manager | Melihat Ringkasan dan log, tanpa mengubah data |

## 4. Use case diagram

![Diagram: Siapa menjalankan apa di PPIC Dashboard (use case diagram · 6 aktor)](images/chart-1c99e5ddc71d194e.png)

+ Marketing
+ PPIC
+ Gudang RM
+ Produksi
+ Gudang FG
+ Manager
+ UC-01 Input forecast
+ UC-02 Rencana dan SPK
+ UC-07 Roster pekerja
+ UC-03 Siapkan bahan
+ UC-04 Laporan produksi
+ UC-05 Verifikasi hasil
+ UC-06 Kirim, tutup SPK
+ Lihat Ringkasan
+ UC-08 Koreksi data: semua divisi pada datanya sendiri. Semua aktor bisa melihat Ringkasan.
+ Marketing — UC-01 Input forecast
+ PPIC — UC-02 Rencana dan SPK; UC-07 Roster pekerja; UC-06 Kirim, tutup SPK
+ Gudang RM — UC-03 Siapkan bahan
+ Produksi — UC-03 Siapkan bahan; UC-04 Laporan produksi
+ Gudang FG — UC-05 Verifikasi hasil; UC-06 Kirim, tutup SPK
+ Lihat Ringkasan — Manager

## 5. Use case scenario

### UC-01 Input forecast

- Aktor: Marketing. Prasyarat: produk aktif.
- Alur: pilih produk, isi jumlah dan tanggal kirim, simpan. PPIC melihat forecast di Ringkasan.
- Alternatif: revisi membuat catatan baru. Jika SPK sudah terbit, PPIC mendapat tanda untuk meninjau.

### UC-02 Buat rencana mingguan dan terbitkan SPK

- Aktor: PPIC. Prasyarat: formula aktif, proses, mesin, dan stok tersedia.
- Alur: cek stok FG, susun rencana Senin sampai Minggu, sistem cek bahan, pilih pekerjaan, terbitkan SPK. Jadwal terkunci.
- Alternatif: bahan kurang ditampilkan sebelum terbit. Perubahan setelah terbit memakai revisi atau pembatalan beralasan.

### UC-03 Siapkan dan serahkan bahan

- Aktor: Gudang RM, Produksi.
- Alur: RM cek stok fisik, serahkan sesuai SPK, Produksi mengonfirmasi terima. Stok bahan berkurang saat dikonfirmasi.
- Alternatif: kurang atau substitusi diajukan ke PPIC untuk disetujui atau ditolak. Tambahan bahan saat produksi dicatat sebagai Kurang, sisa sebagai Lebih. Rol diserahkan utuh, sisanya dipakai lanjut oleh Produksi.

### UC-04 Laporan produksi per shift

- Aktor: Produksi. Prasyarat: SPK sudah menerima bahan.
- Alur: pilih SPK, shift, dan mesin. Isi juldate, nomor batch, expired, karton dan pcs, reject per jenis, downtime, henti terencana, sampel QC, trial, man power, status lanjut atau selesai.
- Alternatif: satu SPK memiliki beberapa laporan. WIP yang dipacking besoknya mendapat expired sesuai tanggal packing.

### UC-05 Verifikasi hasil oleh Gudang FG

- Aktor: Gudang FG.
- Alur: cek jumlah per kode batch dan expired, isi posisi pallet, terima. Stok FG bertambah.
- Alternatif: jumlah berbeda diterima memakai angka FG dengan alasan, dan terlihat oleh PPIC.

### UC-06 Pengiriman dan penutupan SPK

- Aktor: Gudang FG, PPIC.
- Alur: FG mencatat pengiriman. PPIC meninjau selisih rencana dan hasil, lalu menutup SPK.

### UC-07 Generate roster dan penugasan

- Aktor: PPIC. Prasyarat: master pekerja dan kemampuan mesin.
- Alur: pilih periode dan mode (3 shift atau long shift), sistem menyusun rotasi dan menempatkan nama sesuai kemampuan.
- Alternatif: orang kurang atau cuti ditandai. Penggantian manual yang melanggar rotasi ditolak.

### UC-08 Koreksi data

- Aktor: divisi pemilik data atau PPIC.
- Alur: ubah atau hapus dengan alasan. Hapus hanya menandai baris, PPIC bisa memulihkan.
- Alternatif: ditolak jika stok menjadi minus atau data dipakai SPK yang sudah ditutup.

## 6. Kebutuhan fungsional

| Kode | Aktor | Kebutuhan | Acceptance |
| --- | --- | --- | --- |
| FR-01 | Semua | Login dengan username dan password, wajib ganti di awal | 5 kali salah mengunci 15 menit |
| FR-02 | PPIC | Kelola user dan peran | User nonaktif langsung ditolak pada permintaan berikutnya |
| FR-03 | Semua | Menu dan data sesuai peran | Permintaan di luar peran ditolak server, bukan hanya disembunyikan |
| FR-04 | Marketing | Input dan revisi forecast | Revisi terbaru dipakai, riwayat tetap ada |
| FR-05 | PPIC | Master produk, bahan, dengan nama singkat | Kode ganda ditolak |
| FR-06 | PPIC | Master formula: kode diketik manual | Satu produk boleh banyak formula, hanya 1 aktif |
| FR-07 | PPIC | Satuan dan konversi (rol, karton, pallet) ke satuan dasar | Satuan yang dipakai tidak bisa dihapus |
| FR-08 | PPIC | Rencana mingguan dan hitung jadwal per shift | Libur, istirahat, dan mesin bentrok diperhitungkan |
| FR-09 | PPIC | Terbitkan dan cetak SPK | Nomor unik, urutan mulai lagi tiap bulan |
| FR-10 | Gudang RM | Serah, tambah, dan substitusi bahan | Substitusi butuh persetujuan PPIC dan hanya berlaku di SPK itu |
| FR-11 | Produksi | Terima bahan dan laporan per shift | Kode batch tidak ganda |
| FR-12 | Gudang FG | Verifikasi hasil, stok, pengiriman | Barang keluar melebihi stok ditolak |
| FR-13 | Semua | Edit dan hapus dengan alasan | Data terhapus bisa dipulihkan dan tidak ikut dihitung |
| FR-14 | PPIC, Manager | Log aktivitas: waktu, user, aksi, nilai lama dan baru | Input, edit, hapus, generate, dan login tercatat |
| FR-15 | Semua | Ringkasan: alur, perlu tindakan, kartu produk, kalender bulanan | Tiap kartu menampilkan update terakhir tiap divisi |
| FR-16 | Semua | OEE, reject, downtime per produk, hari, shift, mesin | Cocok dengan hitungan manual pada 3 contoh |
| FR-17 | PPIC | Roster dan penugasan pekerja | Tidak ada shift malam yang langsung disambung shift lain |

## 7. Aturan bisnis

### Forecast, target, dan bahan

- Target periode = forecast dikurangi stok FG nyata di awal periode, ditambah safety stock untuk make to stock, minimal 0. Untuk periode mendatang dipakai stok hari ini.
- Capaian produksi = hasil kumulatif dibagi target periode. Capaian kirim = terkirim kumulatif dibagi forecast.
- Status bahan: Aman jika cukup untuk kebutuhan dan safety stock, Menipis jika safety stock terpakai, Kurang jika tidak cukup.
- Kartu produk hanya untuk produk aktif yang punya forecast pada periode itu.

### Penomoran

- No. SPK: urutan bulan / kode produk / berat bahan per batch dalam kg (dibulatkan ke bawah, mengikuti contoh) / kode formula / bulan. Contoh: 008/219/47/G012632802/12.
- Kode batch: juldate, YY, nomor batch, kode produk. Juldate, nomor batch, dan expired diisi Produksi.
- SPK dicetak tanpa kolom tanda tangan wajib, dengan footnote siapa memverifikasi tiap tahap dan kapan. Kode Regist boleh kosong. Bagian cek mesin dikosongkan.

### OEE (packing)

- Waktu rencana = jam shift dikurangi istirahat dan henti terencana.
- Availability = (waktu rencana - downtime) / waktu rencana.
- Performance = total hasil / (kecepatan standar x waktu jalan).
- Quality = produk baik / total hasil. Reject gram dikonversi ke pcs dengan neto. Sampel QC dan trial dicatat terpisah.

### Shift dan roster

- Mode 3 shift: 2 hari shift 1, 2 hari shift 2, 2 hari shift 3, 2 hari libur, empat grup.
- Mode long shift (12 jam): 2 hari long 1, 2 hari long 2, 2 hari libur, tiga grup. Sistem memperingatkan jika lembur seseorang melewati 4 jam per hari atau 18 jam per minggu.
- Hari libur pabrik diatur PPIC per tanggal.

## 8. Struktur data

| Kelompok | Tab |
| --- | --- |
| Master | MASTER\_PRODUK, MASTER\_RM, MASTER\_FORMULA, BOM, MASTER\_SATUAN, KONVERSI, MASTER\_MESIN, KECEPATAN\_MESIN, DETAIL\_PROSES, URUTAN\_PROSES, MASTER\_PEKERJA, KEMAMPUAN |
| Waktu | JAM\_KERJA, KALENDER\_KERJA, CUTI, ROSTER, PENUGASAN |
| Transaksi | LOG\_FC, LOG\_RM, LOG\_FG, PENJADWALAN, JADWAL\_PROSES, AGENDA |
| SPK dan produksi | SPK, SPK\_BAHAN, LAPORAN\_PRODUKSI, HASIL\_BATCH, REJECT, DOWNTIME |
| Sistem | PENGGUNA, LOG\_AKTIVITAS, PENGATURAN |

Setiap baris punya ID tetap, waktu dibuat dan diubah, user, dan status terhapus. MASTER\_PRODUK ditambah nama singkat, pcs per karton, karton per pallet, dan masa expired.

## 9. Keamanan dan token

| Hal | Ketentuan |
| --- | --- |
| Token akses | Berlaku 1 jam, ditandatangani server, disimpan di cookie HttpOnly, Secure, SameSite |
| Perpanjangan | Otomatis selama sesi belum lewat 6 jam sejak login |
| Guard API | Setiap rute memeriksa tanda tangan, masa berlaku, peran, dan versi token user |
| Pencabutan | Reset password, nonaktif, atau logout menaikkan versi token |
| Password | Disimpan sebagai hash bcrypt atau argon2. User lama mengatur ulang password |
| Kunci rahasia | Hanya di environment variable Vercel, tidak di repository atau browser |
| Pembatasan | Batas jumlah permintaan per user dan per alamat, pemeriksaan asal permintaan, validasi input |
| Spreadsheet | Teks berawalan tanda rumus disimpan sebagai teks |

Acceptance: token kedaluwarsa, token diubah, atau peran salah selalu ditolak, dan tidak ada rahasia yang terkirim ke browser.

## 10. Non-fungsional

- Dapat dipakai di laptop dan HP tanpa geser ke samping.
- Ringkasan tampil dalam 3 detik pada pemakaian normal (target, diukur saat uji).
- Backup spreadsheet harian.
- Waktu memakai zona Asia/Jakarta.

## 11. Skill bantu untuk pengembang

Skill ini dipasang di coding agent milik pengembang, bukan bagian dari aplikasi. Semuanya buatan pihak ketiga kecuali milik Cloudflare, jadi periksa isinya sebelum dipasang.

| Skill | Fungsi sebenarnya | Dipakai saat |
| --- | --- | --- |
| antislop | Aturan agar kode, tampilan, dan teks tidak generik | Sepanjang pengerjaan |
| impeccable | Panduan desain antarmuka | Membuat dan meninjau layar |
| ponytail | Mendorong perubahan sekecil dan sesederhana mungkin. Bukan alat debug | Menulis dan meninjau kode |
| caveman | Membuat jawaban agent sangat ringkas untuk menghemat token. Bukan alat debug | Opsional |
| security-audit (Cloudflare) | Audit keamanan bertahap dengan temuan yang diverifikasi ulang | Sebelum rilis dan setelah fitur besar |

Untuk debug, andalkan uji otomatis untuk rumus, log server, dan salinan spreadsheet khusus uji.

## 12. Tahapan rilis

| Tahap | Isi | Selesai jika |
| --- | --- | --- |
| 1 | Fondasi: login, token, lapisan data, kunci tulis, log | Uji keamanan dasar lolos |
| 2 | Master data, formula, satuan | Data contoh produk 219 lengkap |
| 3 | Forecast, stok RM dan FG | Stok cocok dengan hitungan manual |
| 4 | Rencana mingguan dan jadwal | Kalender benar |
| 5 | SPK dan bahan | SPK cetak sesuai contoh |
| 6 | Laporan produksi, verifikasi FG, OEE | OEE cocok manual |
| 7 | Roster | Rotasi tidak dilanggar |
| 8 | Ringkasan | Disetujui manager |
| 9 | Audit keamanan dan uji jalan | Tidak ada temuan berat terbuka |

## 13. Keputusan terbuka

- Jumlah pekerja produksi dan pembagian grup, diisi lewat master pekerja.
- Aturan bertanda (usulan) lain di bagian 16.
- Daftar beli untuk Purchasing ditunda.

## 14. Persetujuan

| Dibuat | Diperiksa | Disetujui |
| --- | --- | --- |
|  |  |  |

## 15. Spesifikasi teknis untuk coding agent

### 15.1 Aturan untuk agent

- Kerjakan per tahap di bagian 15.10. Jangan lanjut sebelum uji tahap itu lolos.
- Jangan mengarang kolom, rumus, atau peran. Jika tidak ada di PRD, tanyakan.
- Semua hitungan berupa fungsi murni di `src/domain` dengan uji otomatis.
- Gunakan data contoh. Jangan memasukkan data asli atau kunci rahasia ke repository atau prompt.
- Teks antarmuka berbahasa Indonesia. Nama kode berbahasa Inggris, nama tab dan kolom sesuai PRD.

### 15.2 Teknologi dan struktur

Next.js (App Router), TypeScript strict, Tailwind CSS, Zod, `googleapis`, `jose` (token), `bcryptjs`, Upstash Redis (kunci tulis dan pembatasan permintaan), Vitest.

```
src/app            halaman dan route handler /api
src/domain         rumus: target, batch, bahan, jadwal, oee, roster, nomor
src/data           akses Sheets: repository per tab, cache, kunci
src/auth           token, sesi, hak akses
src/components     komponen antarmuka
tests              uji rumus dan API
scripts/setup-sheet.ts   membuat tab dan header
```

Environment: `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `SPREADSHEET_ID`, `JWT_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `APP_URL`.

### 15.3 Skema tab

Semua tab data memakai kolom sistem: `id, created_at, created_by, updated_at, updated_by, deleted_at, deleted_by, delete_reason, version`. Tanggal `YYYY-MM-DD`, waktu ISO 8601 dengan +07:00, kode disimpan sebagai teks.

| Tab | Kolom selain kolom sistem |
| --- | --- |
| PENGGUNA | username, nama, peran, password\_hash, status, wajib\_ganti, gagal\_login, terkunci\_sampai, token\_version |
| MASTER\_PRODUK | kode\_produk, nama, nama\_singkat, kategori, kategori\_order, neto\_gr, rendemen, safety\_stock\_pcs, kode\_lini, pcs\_per\_karton, karton\_per\_pallet, masa\_expired\_hari, status |
| MASTER\_RM | kode\_rm, nama, kategori, satuan\_dasar, safety\_stock, status |
| MASTER\_FORMULA | kode\_formula, kode\_produk, status, keterangan |
| BOM | kode\_formula, kode\_rm, qty, basis |
| MASTER\_SATUAN | kode\_satuan, nama, status |
| KONVERSI | jenis\_item, kode\_item, satuan, faktor\_ke\_satuan\_dasar |
| DETAIL\_PROSES | kode\_proses, nama, cara\_hitung, nilai, operator\_per\_mesin, jumlah\_mesin, status |
| URUTAN\_PROSES | kode\_lini, urutan, kode\_proses, jeda\_jam |
| MASTER\_MESIN | kode\_mesin, nama, operator\_per\_mesin, status |
| KECEPATAN\_MESIN | kode\_mesin, kode\_produk, pcs\_per\_menit, menit\_ganti |
| JAM\_KERJA | shift (1, 2, 3, L1, L2), mulai, selesai, istirahat\_menit |
| KALENDER\_KERJA | tanggal, libur, keterangan |
| MASTER\_PEKERJA | id\_pekerja, nama, grup, status |
| KEMAMPUAN | id\_pekerja, kode\_mesin\_atau\_proses |
| CUTI | id\_pekerja, tanggal\_mulai, tanggal\_selesai, alasan |
| ROSTER | tanggal, id\_pekerja, shift\_atau\_libur, mode |
| PENUGASAN | tanggal, shift, job\_id, kode\_mesin\_atau\_proses, id\_pekerja |
| LOG\_FC | tanggal\_kirim, kode\_produk, qty\_pcs, harga |
| LOG\_RM | tanggal, kode\_rm, tipe, alasan, qty, spk\_id, keterangan |
| LOG\_FG | tanggal, kode\_produk, tipe, alasan, qty\_pcs, kode\_batch, expired, pallet, keterangan |
| PENJADWALAN | tanggal, shift, kode\_produk, batch, status, mesin, deadline, prioritas |
| JADWAL\_PROSES | job\_id, kode\_proses, mesin, operator, mulai, selesai, sumber |
| AGENDA | tanggal, shift, kegiatan, man\_power |
| SPK | no\_spk, job\_id, kode\_produk, kode\_formula, batch, total\_rencana\_pcs, mulai, selesai, status, revisi |
| SPK\_BAHAN | spk\_id, kode\_rm, kategori, qty\_rencana, qty\_diserahkan, qty\_diterima, qty\_kurang, qty\_lebih, substitusi\_dari, status\_persetujuan |
| LAPORAN\_PRODUKSI | spk\_id, tanggal, shift, kode\_mesin, henti\_terencana\_menit, man\_power, sampel\_qc\_pcs, trial\_pcs, status\_lanjut, keterangan |
| HASIL\_BATCH | laporan\_id, kode\_batch, juldate, nomor\_batch, tanggal\_packing, expired, karton, pcs\_receh, total\_pcs, status\_verifikasi, qty\_diterima, alasan\_selisih, pallet |
| REJECT | laporan\_id, jenis, qty, satuan |
| DOWNTIME | laporan\_id, mulai, selesai, penyebab, keterangan |
| LOG\_AKTIVITAS | waktu, username, peran, aksi, tab, record\_id, nilai\_lama, nilai\_baru, alasan |

### 15.4 Nilai tetap

- Peran: PPIC, MARKETING, GUDANG\_RM, GUDANG\_FG, PRODUKSI, MANAGER.
- Basis BOM: PER\_BATCH, PER\_PCS. Cara hitung: MENIT\_PER\_BATCH, GRAM\_PER\_JAM, PCS\_PER\_MENIT.
- Tipe log: AWAL, IN, OUT. Kategori order: MTO, MTS. Kategori bahan: BAHAN\_BAKU, BTP, BP, KEMASAN.
- Status jadwal: RENCANA, KUNCI. Status SPK: TERBIT, BAHAN\_KURANG, BAHAN\_DICEK, BAHAN\_DITERIMA, DIPROSES, MENUNGGU\_FG, SELESAI, BATAL.
- Jenis reject: GOSONG, SORTIR\_METAL, SORTIR\_PACKING, SORTIR\_MESIN, REMAHAN, WASTE\_KEMASAN.
- Penyebab downtime (bisa ditambah): MESIN\_RUSAK, SETTING, GANTI\_PRODUK, TUNGGU\_BAHAN, BAHAN\_HABIS, CLEANING.

### 15.5 Rumus

```
stok = jumlah(AWAL + IN - OUT) baris yang tidak terhapus
forecast = baris terbaru per (kode_produk, tanggal_kirim)
target_periode = max(0, F - stok_awal_periode + (MTS ? safety : 0))
sisa = max(0, target_periode - hasil)
pcs_per_batch = total_qty_PER_BATCH_bahan_bersatuan_GRAM * rendemen / neto_gr
batch = ceil(sisa / pcs_per_batch * 2) / 2
kebutuhan = qty * (PER_BATCH ? batch : floor(batch * pcs_per_batch))
pembelian = max(0, kebutuhan - stok + safety)
rol_diserahkan = ceil(kebutuhan_dalam_rol)
capaian_kirim_total = sum(min(K_i, F_i)) / sum(F_i)
total_pcs = karton * pcs_per_karton + pcs_receh
no_spk = urut_bulan(3 digit)/kode_produk/floor(gram_PER_BATCH/1000)/kode_formula/bulan(2 digit)
kode_batch = juldate(3) YY nomor_batch kode_produk
waktu_rencana = menit_shift - istirahat - henti_terencana
A = (waktu_rencana - downtime) / waktu_rencana
P = total / (pcs_per_menit * (waktu_rencana - downtime))
Q = (total - reject_pcs) / total
OEE = A * P * Q
reject_pcs_dari_gram = gram / neto_gr
```

Pembagi nol menghasilkan status DATA\_BELUM\_LENGKAP, bukan angka 0. Juldate dan expired diisi Produksi. Aplikasi boleh menampilkan usulan, tetapi nilai yang diisi yang disimpan.

Jadwal: proses mengikuti urutan lini, proses berikutnya mulai setelah sebelumnya selesai ditambah jeda. Hanya jam kerja di luar istirahat dan libur yang dihitung. Mesin terpakai membuat pekerjaan mundur. Urutan antrean: KUNCI, prioritas, tanggal. Man power per shift: mesin yang sama dipakai bergantian dihitung sekali, mesin atau proses berbeda dijumlahkan, ditambah agenda.

### 15.6 Token, hak akses, dan penulisan

- Access token JWT 1 jam berisi sub, peran, token\_version, session\_start. Perpanjangan ditolak setelah 6 jam dari session\_start.
- Setiap route: verifikasi token, cocokkan token\_version dan status user, cek peran, validasi Zod, baru jalankan.
- Setiap penulisan: ambil kunci Redis, baca ulang data, cek version dan aturan, tulis data dan LOG\_AKTIVITAS dalam satu batchUpdate, lepas kunci.
- Hapus hanya mengisi deleted\_at. Edit dan hapus wajib alasan.
- Tulis sel sebagai nilai mentah (RAW) agar teks tidak dijalankan sebagai rumus.

| Data | Boleh tulis |
| --- | --- |
| Master, formula, jadwal, SPK, roster, user | PPIC |
| LOG\_FC | MARKETING, PPIC |
| LOG\_RM, serah bahan | GUDANG\_RM, PPIC |
| Terima bahan, laporan, hasil batch | PRODUKSI, PPIC |
| Verifikasi hasil, LOG\_FG | GUDANG\_FG, PPIC |
| Semua data | MANAGER hanya baca |

### 15.7 API

| Route | Fungsi | Peran |
| --- | --- | --- |
| POST /api/auth/login, refresh, logout, password | Sesi | Semua |
| GET, POST, PATCH, DELETE /api/data/\[resource\] | CRUD sesuai tabel hak akses, DELETE berarti tandai hapus | Sesuai data |
| POST /api/data/\[resource\]/\[id\]/restore | Pulihkan | PPIC |
| POST /api/schedule/calculate | Hitung jadwal | PPIC |
| POST /api/spk, /api/spk/\[id\]/revise, cancel, close | SPK | PPIC |
| POST /api/spk/\[id\]/issue-material, receive, substitute | Bahan | RM, Produksi, PPIC |
| POST /api/reports, /api/reports/\[id\]/verify | Laporan dan verifikasi | Produksi, FG |
| POST /api/roster/generate | Roster | PPIC |
| GET /api/dashboard?from&to&product | Ringkasan | Semua |
| GET /api/logs | Log aktivitas | PPIC, MANAGER |

Respons galat: `{ code, message }` dengan 400, 401, 403, 409 (version berubah), atau 429.

### 15.8 Layar

| Layar | Isi |
| --- | --- |
| Login, ganti password | Formulir |
| Ringkasan | Filter bulan atau rentang dan produk. Enam kotak alur: forecast, jadwal, bahan, produksi, stok FG, pengiriman. Daftar perlu tindakan. Kartu produk. Grafik kumulatif. Kalender bulanan |
| Kartu produk | Nama singkat, bar produksi/target, bar kirim/forecast, stok FG, status bahan, update terakhir tiap divisi (kuning jika lebih dari 1 hari kerja) |
| Production Planning | Rencana mingguan, jadwal, SPK, agenda, roster |
| Forecast, Stok RM, Stok FG | Daftar, tambah, ubah, hapus, pulihkan |
| Produksi | Terima bahan, laporan per shift, reject, downtime, OEE |
| Data & Pengaturan, Log | Kelola |

Kelola Data dan Pengaturan digabung menjadi satu menu, **Data & Pengaturan**, dengan tab: Produk, Bahan & Formula, Satuan & Konversi, Proses & Mesin, Waktu & Libur, Pekerja, dan User. PPIC melihat semua tab. Gudang RM hanya melihat tab Bahan dan hanya boleh mengubah data barang (kode, nama, kategori, satuan). Peran lain tidak melihat menu ini.

Tambahan tab spreadsheet PENGATURAN berisi `kunci` dan `nilai`, antara lain hari libur mingguan dan batas lembur.

Warna: navy #1F1E4A dan hijau #0F766E, latar #EEF3F0, logo PT. Bionic Natura. Di HP tabel menjadi kartu dan kalender menjadi daftar per hari.

### 15.9 Kasus uji wajib

| Uji | Masukan | Hasil |
| --- | --- | --- |
| Revisi forecast | 1.200 lalu 1.500, tanggal sama | 1.500 |
| Target MTS | F 8.000, stok awal 2.000, safety 1.000 | 7.000 |
| Target MTO | F 8.000, stok awal 2.000 | 6.000 |
| Setengah batch | sisa 4.000, bahan 2.054.596 gr, rendemen 0,3, neto 50 | 0,5 batch, 6.163 pcs |
| Dua mesin packing | 6.163 pcs, 40 dan 30 pcs/menit | 88 menit tanpa ganti produk |
| Capaian kirim | A 1.200 dari 1.000, B 500 dari 1.000 | 75% |
| Nomor SPK | urut 8, produk 219, 716.850 gr untuk 15 batch, G012632802, Desember | 008/219/47/G012632802/12 |
| Karton | 986 karton, 140 pcs, isi 60 | 59.300 pcs |
| Kode batch | juldate 336, YY 26, batch 12, produk 219 | 336 26 12 219 |
| OEE | shift 480, istirahat 60, henti 20, downtime 40, 60 pcs/menit, total 19.440, reject 972 | 76,95% |
| Token | lewat 1 jam tanpa refresh, atau diubah | 401 |
| Peran | GUDANG\_FG menyimpan forecast | 403 |
| Simpan bersamaan | dua barang keluar melebihi sisa stok | satu ditolak |

### 15.10 Urutan tugas

1. Proyek, environment, `setup-sheet.ts`, repository Sheets, cache, kunci.
2. Login, token, hak akses, log aktivitas, uji keamanan dasar.
3. CRUD master, formula, satuan, konversi.
4. Forecast, stok RM dan FG, hapus dan pulihkan.
5. Rumus target, batch, bahan, lalu jadwal dan kalender.
6. SPK, cetak, alur bahan.
7. Laporan produksi, verifikasi FG, OEE.
8. Master pekerja, roster, penugasan.
9. Ringkasan.
10. Audit keamanan, uji di HP dan laptop, deploy.

### 15.11 Nilai awal pengaturan

Nilai awal, bisa diubah PPIC di Data & Pengaturan: long shift 06.30 sampai 18.30 dan 18.30 sampai 06.30 dengan istirahat 60 menit, shift 06.30, 14.30, 22.30, serta Minggu libur.

## 16. Spesifikasi fitur

Aturan bertanda (usulan) belum disetujui dan perlu dicek sebelum dikerjakan. Urutan tugas di TASKS.md menggantikan bagian 12 dan 15.10.

### 16.1 Input dan validasi

| Fitur | Input wajib | Validasi | Hasil |
| --- | --- | --- | --- |
| Produk | kode, nama, kategori order, neto, rendemen, lini, pcs per karton, karton per pallet, masa expired, status | Kode unik dan bukan 0, angka lebih dari 0, rendemen 0 sampai 1 | Bisa dipakai di forecast |
| Bahan | kode, nama, kategori, satuan dasar, status | Kode unik, satuan dasar terkunci setelah ada transaksi | Bisa dipakai di formula |
| Formula | kode formula, produk, daftar bahan, qty, basis | Bahan aktif, qty lebih dari 0, hanya 1 formula aktif | Dasar batch dan SPK |
| Konversi | item, satuan, faktor | Faktor lebih dari 0, tidak ganda | Input satuan lain dikonversi |
| Forecast | produk, tanggal kirim, jumlah, harga (opsional) | Produk aktif, jumlah 0 atau lebih (0 = batal) | Target periode berubah |
| Stok RM dan FG | tanggal, item, tipe, alasan, qty | Qty lebih dari 0, stok tidak minus, AWAL sekali per item, tanggal tidak di masa depan | Stok berubah |
| Jadwal | tanggal, shift, produk, batch, mesin | Batch kelipatan 0,5, produk punya formula dan proses aktif | Jam proses dan man power |
| Laporan produksi | SPK, tanggal, shift, mesin, hasil per kode batch, man power | SPK sudah menerima bahan, kode batch unik, expired setelah tanggal packing, downtime tidak melebihi waktu rencana | Menunggu verifikasi FG |
| Verifikasi | qty diterima, pallet | Alasan wajib jika berbeda, hanya sekali per hasil batch | Stok FG bertambah |
| Pekerja dan cuti | nama, grup, kemampuan, tanggal cuti | Cuti tidak tumpang tindih | Dasar roster |

Semua daftar punya pencarian, filter tanggal, dan urutan terbaru di atas. Semua form menampilkan pesan galat di dekat kolomnya.

### 16.2 Status SPK

| Dari | Ke | Aktor | Syarat |
| --- | --- | --- | --- |
| Jadwal RENCANA | TERBIT | PPIC | Formula aktif, jadwal terkunci |
| TERBIT | BAHAN\_DICEK | Gudang RM | Semua bahan tersedia atau substitusi disetujui |
| TERBIT | BAHAN\_KURANG | Gudang RM | Ada bahan kurang |
| BAHAN\_KURANG | TERBIT | PPIC | Revisi batch, tanggal, atau substitusi |
| BAHAN\_DICEK | BAHAN\_DITERIMA | Produksi | Konfirmasi jumlah diterima, stok RM berkurang |
| BAHAN\_DITERIMA | DIPROSES | Produksi | Laporan pertama disimpan |
| DIPROSES | MENUNGGU\_FG | Produksi | Laporan ditandai selesai |
| MENUNGGU\_FG | SELESAI | PPIC | Semua hasil diverifikasi FG |
| Sebelum BAHAN\_DITERIMA | BATAL | PPIC | Alasan wajib |

Perpindahan di luar tabel ditolak server. SPK SELESAI dan BATAL tidak bisa diubah (usulan).

### 16.3 Ringkasan

| Kotak | Angka | Kuning atau merah (usulan) |
| --- | --- | --- |
| Forecast | Total pcs periode | Kuning jika produk aktif belum punya forecast |
| Jadwal | sum(min(pcs terjadwal, target)) / sum(target) | Kuning jika di bawah 100% |
| Bahan | Jumlah bahan Kurang dan Menipis | Merah jika ada Kurang, kuning jika Menipis |
| Produksi | sum(min(hasil, target)) / sum(target) | Dibanding rencana sampai kemarin: kuning jika tertinggal, merah jika lebih dari 10 poin |
| Stok FG | Total pcs | Kuning jika ada produk di bawah safety stock |
| Pengiriman | Capaian kirim | Merah jika ada tanggal kirim lewat dan belum terpenuhi |

Daftar Perlu tindakan, diurutkan dari tanggal terdekat: bahan kurang (PPIC, RM), SPK lewat tanggal tanpa laporan (Produksi), hasil belum diverifikasi lebih dari 1 hari (FG), pengiriman jatuh tempo 3 hari dengan stok kurang (PPIC, FG), dan data tidak lengkap seperti produk aktif tanpa formula (PPIC). Jika pembagi nol, kotak menampilkan tanda strip.

### 16.4 Aturan tambahan (usulan)

- Disetujui: bahan kurang memunculkan peringatan dan batch tidak diturunkan otomatis. PPIC yang memutuskan.
- Forecast direvisi setelah SPK terbit memberi tanda Tinjau pada SPK tanpa mengubahnya.
- Sisa rol di Produksi dicatat sebagai informasi per SPK dan tidak menambah stok gudang RM.
- Laporan bisa diubah Produksi selama belum diverifikasi FG. Setelah itu hanya PPIC, dengan alasan.

### 16.5 Pengaturan waktu dan pembelian

Semua diatur PPIC di Data & Pengaturan, tab Waktu & Libur, tanpa mengubah kode.

| Pengaturan | Ketentuan | Acceptance |
| --- | --- | --- |
| Jam shift dan long shift | Jam mulai, selesai, dan istirahat untuk shift 1, 2, 3, long 1, long 2 | Jadwal dan OEE berikutnya memakai jam baru |
| Mode kerja | 3 shift atau long shift per rentang tanggal | Kalender dan roster mengikuti mode |
| Libur mingguan | Hari yang libur secara bawaan, awalnya Minggu, boleh dikosongkan | Jadwal melompati hari libur |
| Tanggal khusus | Satu tanggal ditandai libur atau masuk | Mengalahkan libur mingguan |
| Jam jadwal | PPIC bisa mengubah tanggal, shift, dan jam mulai pekerjaan yang belum diproses | Proses berikutnya menyesuaikan, bentrok diperingatkan |

Perubahan pengaturan berlaku untuk jadwal yang dihitung ulang. SPK yang sudah diproses dan laporannya tidak berubah.

Pembelian bahan dilakukan bagian Purchasing di luar aplikasi. Tahap ini hanya mencatat bahan masuk (IN) dan keluar (OUT) oleh Gudang RM. Tidak ada peran Purchasing, pesanan pembelian, atau daftar beli. Peringatan bahan kurang tampil di rencana mingguan sebelum SPK terbit, di SPK, dan di Ringkasan, lengkap dengan nama bahan, stok, kebutuhan, dan selisihnya.

### 16.6 Draft spreadsheet

Acuan nama tab dan kolom: PPIC\_Draft\_Spreadsheet\_v3.xlsx. Tab tambahan MODE\_KERJA berisi `tanggal_mulai, tanggal_selesai, mode` (3\_SHIFT atau LONG\_SHIFT). Kemasan boleh berbasis PER\_BATCH dengan satuan PCS atau ROL, dan tidak ikut dihitung dalam pcs per batch. Semua isi draft adalah data contoh.
