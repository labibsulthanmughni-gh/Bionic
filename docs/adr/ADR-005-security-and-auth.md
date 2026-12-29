# ADR-005: Keamanan Sesi, RBAC, Audit Log, & Notifikasi Real-Time

- **Status**: Disetujui (29 Desember 2026)
- **Konteks**: Aplikasi diakses dari komputer bersama di lantai produksi dan perangkat masing-masing divisi; harus mencegah sesi menggantung, eskalasi hak akses, dan penghapusan data tanpa jejak.
- **Keputusan**:
  1. **Autentikasi Wajib & 7 Peran**: `/login` wajib; 1 **Super Admin** + 6 divisi (**Manager, PPIC, Marketing, Warehouse RM, Produksi, Warehouse FG**). Menu & API ditentukan murni dari JWT server-side.
  2. **Token 1 Jam Idle / Maks 6 Jam Online**: JWT HS256 di cookie `HttpOnly`, `Secure`, `SameSite=Lax`. `exp = min(now + 1 jam, session_start + 6 jam)`. Perpanjangan (`POST /api/auth/refresh`) **hanya dipicu oleh aktivitas nyata user** (klik, ketik, navigasi, scroll), bukan oleh Smart Polling.
  3. **Proteksi & Revocation**: Hash `bcryptjs`, wajib ganti password awal, lock 15 menit setelah 5x salah + rate limit Redis, pencabutan instan via `token_version`, anti-CSRF `Origin` check.
  4. **Audit Log & Soft-Delete Universal**: Semua aksi tercatat di `LOG_AKTIVITAS` (tab Log di `/users` untuk Super Admin, Manager, PPIC). Semua hapus adalah *soft-delete* dengan modal alasan wajib; hanya Super Admin bisa *restore*.
  5. **Notifikasi Real-Time Role-Scoped**: Dihitung dinamis dari kondisi anomali aktif (tanpa tab Sheets baru), otomatis hilang saat selesai, dan klik langsung membuka halaman/tab terkait.
