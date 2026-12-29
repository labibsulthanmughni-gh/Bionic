# ADR-002: Strategi Caching & Concurrency Google Sheets

- **Status**: Disetujui (29 Desember 2026)
- **Konteks**: Google Sheets API memiliki batas kuota ~60 read/menit per Service Account, sementara 6 divisi mengakses dashboard bersamaan dengan Smart Polling 20 detik.
- **Keputusan**:
  1. **Read Cache (Upstash Redis)**: Seluruh pembacaan `batchReadTabs` di-cache di Upstash Redis dengan **TTL 15 detik**.
  2. **Write Invalidation**: Setiap operasi `POST`, `PATCH`, `DELETE`, dan `RESTORE` langsung menghapus (*invalidate*) cache tab terkait di Redis agar perubahan langsung terlihat real-time.
  3. **Atomic Write Lock + Optimistic Locking**: Setiap penulisan memakai kunci terdistribusi `withWriteLock` (Redis `SET NX PX`) + pemeriksaan kolom `version` (tolak HTTP `409 Conflict` jika baris sudah diubah user lain).
  4. **Anti Formula Injection**: Seluruh penulisan memakai `valueInputOption: "RAW"` dengan sanitasi string berawalan `=`, `+`, `-`, `@`.
- **Konsekuensi**: Pemakaian kuota Google Sheets API tetap rendah (~4 read/menit meski 20+ perangkat online bersamaan) dan risiko *race condition* penulisan ganda terhindari.
