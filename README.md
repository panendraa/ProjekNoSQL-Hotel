# Sistem Booking Hotel — Implementasi Basis Data Dokumen (MongoDB Atlas)

Repositori ini berisi implementasi migrasi basis data **Sistem Booking Hotel** dari model relasional (MySQL, 10 tabel) ke model dokumen menggunakan **MongoDB Atlas** (5 koleksi: `tamu`, `admin`, `kamar`, `pemesanan`, `ulasan`). Seluruh skrip dirancang modular dan idempoten, mencakup validasi `$jsonSchema`, pembangkitan data sintetis, operasi CRUD, *aggregation pipeline*, optimasi indeks (`explain`), pengujian otomatis (15 kasus uji), serta *backup* basis data (`mongodump`).

## Prasyarat Perangkat Lunak
- **MongoDB Shell (`mongosh`)** versi 2.x atau lebih baru
- **MongoDB Database Tools** (`mongodump` & `mongorestore`)
- Akun **MongoDB Atlas** (tier gratis *M0 Sandbox* sudah mencukupi)

## Persiapan Klaster MongoDB Atlas (Untuk Pengguna Baru)
Jika ingin menjalankan proyek ini pada klaster MongoDB Atlas milik sendiri, ikuti langkah berikut:
1. **Buat Akun & Klaster:** Masuk ke [cloud.mongodb.com](https://cloud.mongodb.com), buat *Project* baru, lalu pilih **Create Deployment** $\rightarrow$ pilih paket gratis **M0** $\rightarrow$ klik **Create Deployment**.
2. **Buat User Database:** Masuk ke menu **Database Access** $\rightarrow$ **Add New Database User** $\rightarrow$ pilih metode **Password**, isi *username* dan *password* (simpan kredensial ini), lalu beri hak akses **Atlas admin** atau **Read and write to any database**.
3. **Izinkan Akses IP:** Masuk ke menu **Network Access** $\rightarrow$ **Add IP Address** $\rightarrow$ klik **Add Current IP Address** (atau `0.0.0.0/0` untuk pengujian sementara) $\rightarrow$ klik **Confirm**.
4. **Salin Alamat Cluster:** Kembali ke menu **Database** $\rightarrow$ klik **Connect** $\rightarrow$ pilih **Shell** $\rightarrow$ salin alamat *connection string* klaster Anda (berformat `mongodb+srv://<nama-cluster>.mongodb.net/`).

## Struktur Direktori
```text
ProjekNoSQL_Hotel/
├── skrip/
│   ├── 01_schema.js                  # Pembuatan 5 koleksi, validator $jsonSchema, dan unique index
│   ├── 02_seed.js                    # Pembangkitan data (100 tamu, 30 admin, 50 kamar, 1200 pemesanan, 300 ulasan)
│   ├── 03_crud.js                    # Demonstrasi operasi Create, Read, Update, dan Delete
│   ├── 04_aggregation.js             # 6 aggregation pipeline analitik (A1–A6)
│   ├── 05_indeks_explain.js          # Perbandingan COLLSCAN vs IXSCAN (4 indeks optimasi)
│   └── 06_pengujian.js             # Suite 15 kasus uji otomatis (11 positif, 4 negatif)
├── bukti/
│   ├── 00_ping_atlas.png             # Bukti koneksi awal ke klaster MongoDB Atlas
│   ├── 01_schema_validasi.png      # Bukti pembuatan skema dan uji penolakan validator
│   ├── 02_seed_count.png             # Bukti jumlah dokumen hasil seeding
│   ├── 03_crud_1_create.png          # Bukti operasi Create
│   ├── 03_crud_2_read.png            # Bukti operasi Read
│   ├── 03_crud_3_update.png          # Bukti operasi Update
│   ├── 03_crud_4_delete.png          # Bukti operasi Delete
│   ├── 04_agg_A1.png                 # Bukti eksekusi aggregation pipeline A1
│   ├── 04_agg_A2.png                 # Bukti eksekusi aggregation pipeline A2
│   ├── 04_agg_A3.png                 # Bukti eksekusi aggregation pipeline A3
│   ├── 04_agg_A4.png                 # Bukti eksekusi aggregation pipeline A4
│   ├── 04_agg_A5.png                 # Bukti eksekusi aggregation pipeline A5
│   ├── 04_agg_A6.png                 # Bukti eksekusi aggregation pipeline A6
│   ├── 04_aggregation_output.txt     # Log lengkap keluaran 6 pipeline aggregation
│   ├── 05_indeks_explain.png         # Bukti perbandingan explain() sebelum & sesudah indeks
│   ├── 05_indeks_explain_output.txt  # Log keluaran perbandingan explain()
│   ├── 06_pengujian.png              # Bukti hasil 15/15 kasus uji otomatis
│   ├── 06_pengujian_output.txt       # Log keluaran 15 kasus uji otomatis
│   └── 07_mongodump.png              # Bukti eksekusi backup mongodump
├── dump/
│   └── booking_hotel/                # Hasil backup BSON dan metadata JSON untuk 5 koleksi
└── README.md                         # Panduan eksekusi dan dokumentasi paket
```

## Cara Menjalankan Skrip dari Nol (PowerShell)
1. Tetapkan variabel koneksi sesuai klaster dan akun MongoDB Atlas Anda:
   ```powershell
   $URI = "mongodb+srv://<alamat-cluster>.mongodb.net/"
   $USER = "<username_database>"
   ```
2. Jalankan keenam skrip secara berurutan dari `01` sampai `06` (masukkan *password* basis data saat diminta):
   ```powershell
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/01_schema.js
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/02_seed.js
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/03_crud.js
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/04_aggregation.js
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/05_indeks_explain.js
   mongosh "$URI" --apiVersion 1 --username $USER --file skrip/06_pengujian.js
   ```

## Backup dan Restore Basis Data
- **Backup (`mongodump`):**
  ```powershell
  mongodump --uri="$URI" --username $USER --db booking_hotel --out dump
  ```
- **Restore (`mongorestore`):**
  ```powershell
  mongorestore --uri="$URI" --username $USER --drop --db booking_hotel dump/booking_hotel
  ```