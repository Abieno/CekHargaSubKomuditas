# Ekspor SQL + Sinkronisasi Spreadsheet

## Latar belakang
Proyek ini tidak bisa dipindah ke Supabase pribadi (batasan platform: proyek yang sudah pakai Lovable Cloud tidak bisa dialihkan). Solusi yang dipilih: **ekspor SQL sekarang sebagai cadangan**, plus **menghubungkan data dengan spreadsheet**.

## Bagian 1 — Ekspor SQL (cadangan penuh)
- Membuat file `ekspor-supabase-harga-komoditas.sql` berisi:
  - Struktur tabel `categories` dan `commodities` (kolom, relasi, trigger `updated_at`, RLS policy, grants)
  - Seluruh data: 14 kategori + 191 komoditas sebagai perintah `INSERT`
- File ini bisa langsung dijalankan di SQL Editor Supabase pribadi kapan pun, sehingga tabel & data muncul di akun Supabase-mu.
- Data diambil langsung dari database saat ini (yang sumbernya dari spreadsheet awal), jadi aman walau spreadsheet nanti dibersihkan/diubah.

## Bagian 2 — Sinkronisasi spreadsheet → website
Catatan penting: spreadsheet sumber adalah file Excel yang di-upload, bukan Google Sheets yang selalu online. Sinkronisasi **realtime otomatis** hanya mungkin jika datanya berada di **Google Sheets** (yang punya URL publik). Dua opsi:

### Opsi A — Google Sheets + sinkronisasi terjadwal (mendekati realtime) — DIREKOMENDASIKAN
1. Kamu pindahkan/salin data ke Google Sheets, lalu aktifkan **File → Share → Anyone with the link** (atau Publish to web).
2. Saya buat endpoint sinkronisasi di server (`/api/public/sync-spreadsheet`) yang:
   - Mengambil data dari Google Sheets (format CSV)
   - Memperbarui tabel `commodities`/`categories` (insert/update, termasuk kolom `image_url` jika ada kolom gambar)
3. Endpoint dipanggil otomatis berkala (misal tiap 15–30 menit) lewat penjadwal (pg_cron). Karena website sudah punya realtime subscription, perubahan harga langsung muncul di layar pengunjung tanpa refresh.

### Opsi B — Impor ulang manual kapan saja
- Kamu kirim file Excel terbaru di chat, saya update database. Tidak otomatis, tapi tanpa perlu Google Sheets.

## Yang perlu kamu siapkan
- Untuk Opsi A: link Google Sheets yang sudah di-share publik.
- Untuk Bagian 1: tidak perlu apa-apa — saya buatkan file SQL-nya langsung.

## Teknis
- Ekspor SQL: hasil query `SELECT` dari kedua tabel, diformat jadi `INSERT` statements; file disimpan di `/mnt/documents` sebagai lampiran.
- Sinkronisasi: server route TanStack di `src/routes/api/public/sync-spreadsheet.ts`, fetch CSV Google Sheets, parse, upsert via service role; pg_cron via migration untuk penjadwalan.
