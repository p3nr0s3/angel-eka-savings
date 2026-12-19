# angel ♡ eka — our little savings journey

Web financial planner (PWA, mobile-friendly) yang dibuat persis berdasarkan workbook Excel **angel ♡ eka**, lengkap dengan penyimpanan **PostgreSQL** (rekomendasi: **Neon Free Postgres** supaya gratis selamanya & permanen), login **1 PIN/password bersama**, kustomisasi tema warna, dan siap deploy ke **Render**.

---

## Fitur Utama (6 Halaman)

1. **Dashboard** — Meta cards (Saving Since, Target Date, Account), 4 kartu saldo + banner rekonsiliasi saldo Bank Mandiri, 3 kartu progress pot, spotlight Wedding Fund + donut chart, kontribusi Angel ♡ vs Kak Eka ♡ (persentase, jumlah transaksi, breakdown per pot, progress bar), Cash Flow Overview bar chart, rotating quotes, dan footer ayat (bisa di-hide/edit).
2. **Transaction Tracker** — Tambah, edit, hapus, cari & filter setoran (`Date`, `Depositor`, `Savings type`, `Amount`, `Notes`).
3. **Withdrawal Tracker** — Catat penarikan (hanya keluar dari 1 pot), peringatan otomatis jika saldo pot menjadi minus.
4. **Monthly Summary** — Rekap bulanan kumulatif otomatis + baris `TOTAL` + 2 chart interaktif (kontribusi bulanan & pertumbuhan 3 pot).
5. **Our Progress** — Tabel posisi tiap pot (rata-rata/bulan, estimasi selesai, status on track), **Dream Simulator** (tahun bisa diedit & disimpan), dan pembagian kebutuhan bulanan Wedding Fund sesuai rasio setoran aktual (default `50% : 50%`).
6. **Settings & Customize** — Kustomisasi nama judul, tanggal, nama rekening, saldo aktual Bank Mandiri (untuk rekonsiliasi), nama saver, nama & target 3 pot, 6 rotating quotes, ayat footer, serta **4 preset warna tema** (default: *Excel Classic*).
7. **PWA & Mobile-Friendly** — Bisa di-install ke layar utama HP (*Add to Home Screen*) sehingga gampang mencatat tepat setelah transfer di Livin' by Mandiri.

> Catatan: Database menyimpan kunci stabil (`saver1`/`saver2` & `wedding`/`saver1`/`saver2`), jadi kamu bebas mengganti nama Angel, Kak Eka, atau nama pot di halaman Settings tanpa merusak riwayat transaksi lama.

---

## Cara Deploy Gratis ke Render + Neon Postgres

### 1. Buat Database Gratis di Neon
1. Buka [https://neon.tech](https://neon.tech) lalu daftar/login (bisa pakai Google/GitHub).
2. Buat project baru (pilih region **Singapore** supaya cepat dari Indonesia).
3. Salin **Connection String** PostgreSQL-nya (format: `postgresql://...sslmode=require`).

### 2. Upload Kode ke GitHub
1. Buat repository baru di GitHub (disarankan **Private**).
2. Upload atau push seluruh isi folder project ini ke repository tersebut.

### 3. Deploy di Render
1. Buka [https://render.com](https://render.com) → **New +** → **Web Service** (atau **Blueprint** karena file `render.yaml` sudah tersedia).
2. Hubungkan repository GitHub tadi.
3. Pastikan pengaturan:
   - **Runtime**: `Node`
   - **Region**: `Singapore`
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. Tambahkan **Environment Variables**:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(paste Connection String dari Neon)*
   - `APP_PASSWORD` = *(PIN/password bersama kalian, misal `241226` atau password rahasia)*
   - `SESSION_SECRET` = *(klik Generate atau isi string acak panjang)*
5. Klik **Create Web Service**. Saat server pertama kali jalan, tabel PostgreSQL dan Settings default akan dibuat otomatis!

### 4. Install di HP (PWA)
- **Android (Chrome)**: Buka URL Render → menu titik tiga `⋮` → **Install app** / **Add to Home screen**.
- **iPhone (Safari)**: Buka URL Render → tombol **Share** → **Add to Home Screen**.

---

## Menjalankan di Komputer Lokal

Pastikan sudah menginstall **Node.js 20+ LTS**.

```bash
npm install
cp .env.example .env
# Isi DATABASE_URL dan APP_PASSWORD di .env
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan backend Express di `http://localhost:3000`.

Untuk build & test mode production lokal:
```bash
npm run build
npm start
```
