// skrip/03_crud.js
const dbHotel = db.getSiblingDB("booking_hotel");

// Bersihkan sisa dokumen uji CRUD jika skrip dijalankan ulang
dbHotel.tamu.deleteMany({ _id: { $in: ["TMU-9001", "TMU-9002", "TMU-9003"] } });
dbHotel.ulasan.deleteMany({ _id: { $in: ["ULS-9001", "ULS-9002", "ULS-9003"] } });

print("====================================================");
print("BAGIAN A: 3 OPERASI CREATE (insertOne, insertMany, upsert)");
print("====================================================");

// 1. CREATE - insertOne: Mendaftarkan 1 tamu baru yang datang langsung (walk-in)
print("\n[C1 - insertOne] Mendaftarkan tamu baru TMU-9001:");
printjson(
    dbHotel.tamu.insertOne({
        _id: "TMU-9001",
        nama_lengkap: "Bagus Pratama",
        email: "bagus.pratama9001@gmail.com",
        password_hash: "2b10$walkin9001",
        nomor_telepon: "081999888777",
        alamat: "Jl. Sunset Road No. 88, Badung",
        tanggal_lahir: new Date("1998-04-12T00:00:00Z")
    })
);

// 2. CREATE - insertMany: Menambahkan 2 ulasan baru sekaligus dari tamu yang baru check-out
print("\n[C2 - insertMany] Menambahkan 2 ulasan baru (ULS-9001 & ULS-9002):");
printjson(
    dbHotel.ulasan.insertMany([
        {
            _id: "ULS-9001",
            bintang: Int32(5),
            komentar: "Proses check-in sangat cepat dan kamar bersih sekali",
            id_tamu: "TMU-0001",
            id_kamar: "KMR-0001"
        },
        {
            _id: "ULS-9002",
            bintang: Int32(4),
            komentar: "Suasana tenang, cocok untuk istirahat kerja",
            id_tamu: "TMU-0002",
            id_kamar: "KMR-0004"
        }
    ])
);

// 3. CREATE - upsert: Memastikan data tamu VIP TMU-9003 tersedia (jika belum ada, otomatis dibuat)
print("\n[C3 - Upsert] Menyimpan/memperbarui tamu VIP TMU-9003 dengan upsert:");
printjson(
    dbHotel.tamu.updateOne(
        { _id: "TMU-9003" },
        {
            $set: {
                nama_lengkap: "Citra Dewi Lestari",
                email: "citra.lestari9003@gmail.com",
                password_hash: "2b10$vip9003",
                nomor_telepon: "081333444555",
                alamat: "Jl. Raya Ubud No. 12, Gianyar",
                tanggal_lahir: new Date("1996-08-20T00:00:00Z")
            }
        },
        { upsert: true }
    )
);

print("\n====================================================");
print("BAGIAN B: 6 OPERASI READ (Query Operasional Hotel)");
print("====================================================");

// 4. READ - Operator Perbandingan ($gte, $lte): Mencari pemesanan dengan total_harga antara Rp2.000.000 s.d. Rp4.000.000
print("\n[R1 - Perbandingan] Pemesanan dengan total_harga Rp2.000.000 - Rp4.000.000 (3 teratas):");
printjson(
    dbHotel.pemesanan
        .find({ total_harga: { $gte: 2000000, $lte: 4000000 } }, { _id: 1, id_tamu: 1, total_harga: 1, status_pemesanan: 1 })
        .limit(3)
        .toArray()
);

// 5. READ - Operator Logika ($and, $or): Mencari kamar berstatus 'tersedia' yang bertipe Deluxe ATAU Suite
print("\n[R2 - Logika] Kamar berstatus 'tersedia' dengan tipe Deluxe atau Suite (3 teratas):");
printjson(
    dbHotel.kamar
        .find(
            {
                $and: [
                    { status_kamar: "tersedia" },
                    { $or: [{ "tipe.nama_tipe": "Deluxe" }, { "tipe.nama_tipe": "Suite" }] }
                ]
            },
            { _id: 1, nomor_kamar: 1, status_kamar: 1, "tipe.nama_tipe": 1, "tipe.harga_per_malam": 1 }
        )
        .limit(3)
        .toArray()
);

// 6. READ - Operator Array ($all): Mencari kamar yang memiliki fasilitas lengkap ("AC", "Minibar", dan "Bathtub")
print("\n[R3 - Array $all] Kamar dengan fasilitas AC, Minibar, dan Bathtub (3 teratas):");
printjson(
    dbHotel.kamar
        .find(
            { "tipe.fasilitas": { $all: ["AC", "Minibar", "Bathtub"] } },
            { _id: 1, nomor_kamar: 1, "tipe.nama_tipe": 1, "tipe.fasilitas": 1 }
        )
        .limit(3)
        .toArray()
);

// 7. READ - Operator $regex: Mencari data tamu yang beralamat di wilayah 'Denpasar' (case-insensitive)
print("\n[R4 - $regex] Tamu yang beralamat di Denpasar (3 teratas):");
printjson(
    dbHotel.tamu
        .find({ alamat: { $regex: /denpasar/i } }, { _id: 1, nama_lengkap: 1, alamat: 1 })
        .limit(3)
        .toArray()
);

// 8. READ - Notasi Titik (Dot Notation): Mencari pemesanan yang dibayar via 'e_wallet' dengan status 'berhasil'
print("\n[R5 - Dot Notation] Pemesanan dengan pembayaran e_wallet yang berhasil (3 teratas):");
printjson(
    dbHotel.pemesanan
        .find(
            {
                "pembayaran.metode_pembayaran": "e_wallet",
                "pembayaran.status_pembayaran": "berhasil"
            },
            { _id: 1, id_tamu: 1, "pembayaran.metode_pembayaran": 1, "pembayaran.jumlah_bayar": 1 }
        )
        .limit(3)
        .toArray()
);

// 9. READ - Proyeksi dengan Sort dan Limit: Menampilkan 5 transaksi pemesanan dengan nilai tertinggi
print("\n[R6 - Proyeksi + Sort + Limit] 5 Pemesanan dengan total_harga tertinggi:");
printjson(
    dbHotel.pemesanan
        .find({}, { _id: 1, id_tamu: 1, id_kamar: 1, total_harga: 1, status_pemesanan: 1 })
        .sort({ total_harga: -1 })
        .limit(5)
        .toArray()
);

print("\n====================================================");
print("BAGIAN C: 4 OPERASI UPDATE ($set, $inc, Array, updateMany)");
print("====================================================");

// 10. UPDATE - $set: Mengubah status kamar nomor 102 (KMR-0002) menjadi 'tersedia' setelah selesai dibersihkan (setara query UPDATE di UTS)
print("\n[U1 - $set] Mengubah status_kamar KMR-0002 (nomor 102) menjadi 'tersedia':");
printjson(
    dbHotel.kamar.updateOne(
        { _id: "KMR-0002" },
        { $set: { status_kamar: "tersedia" } }
    )
);

// 11. UPDATE - $inc: Menaikkan harga_per_malam kamar KMR-0001 sebesar Rp30.000 lalu mengembalikannya agar konsisten
print("\n[U2 - $inc] Menambah harga_per_malam pada KMR-0001 sebesar Rp30.000:");
printjson(
    dbHotel.kamar.updateOne(
        { _id: "KMR-0001" },
        { $inc: { "tipe.harga_per_malam": Int32(30000) } }
    )
);
// Kembalikan ke harga semula (720000) agar data konsisten
dbHotel.kamar.updateOne({ _id: "KMR-0001" }, { $inc: { "tipe.harga_per_malam": Int32(-30000) } });

// 12. UPDATE - Operator Array ($push): Menambahkan entri riwayat_status baru pada pemesanan PSN-0003
print("\n[U3 - Operator Array $push] Menambahkan log riwayat_status baru pada PSN-0003:");
printjson(
    dbHotel.pemesanan.updateOne(
        { _id: "PSN-0003" },
        {
            $push: {
                riwayat_status: {
                    jenis: "pembayaran",
                    status: "berhasil",
                    waktu: new Date("2026-02-17T09:00:00Z"),
                    id_admin: ["ADM-0004"]
                }
            }
        }
    )
);

// 13. UPDATE - updateMany: Menambahkan fasilitas 'Smart Door Lock' ke seluruh kamar bertipe 'Suite'
print("\n[U4 - updateMany] Menambahkan fasilitas 'Smart Door Lock' pada semua kamar tipe Suite:");
printjson(
    dbHotel.kamar.updateMany(
        { "tipe.nama_tipe": "Suite" },
        { $addToSet: { "tipe.fasilitas": "Smart Door Lock" } }
    )
);

print("\n====================================================");
print("BAGIAN D: 2 OPERASI DELETE (deleteOne, deleteMany)");
print("====================================================");

// 14. DELETE - deleteOne: Menghapus 1 ulasan uji (ULS-9001)
print("\n[D1 - deleteOne] Menghapus 1 dokumen ulasan ULS-9001:");
printjson(dbHotel.ulasan.deleteOne({ _id: "ULS-9001" }));

// 15. DELETE - deleteMany: Menghapus seluruh data tamu dan ulasan sementara (TMU-9001, TMU-9003, ULS-9002)
print("\n[D2 - deleteMany] Menghapus dokumen tamu sementara (TMU-9001 & TMU-9003):");
printjson(dbHotel.tamu.deleteMany({ _id: { $in: ["TMU-9001", "TMU-9003"] } }));
dbHotel.ulasan.deleteMany({ _id: "ULS-9002" });