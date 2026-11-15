// Mengakses database booking_hotel
const dbHotel = db.getSiblingDB("booking_hotel");

print("=== 1. MENYIAPKAN KOLEKSI MANDIRI (TAMU & ADMIN) ===");
const koleksiMandiri = ["tamu", "admin"];
koleksiMandiri.forEach((nama) => {
    if (!dbHotel.getCollectionNames().includes(nama)) {
        dbHotel.createCollection(nama);
    }
});
// Indeks unik setara constraint UNIQUE di MySQL
dbHotel.tamu.createIndex({ email: 1 }, { unique: true });
dbHotel.admin.createIndex({ username: 1 }, { unique: true });
print("Koleksi tamu dan admin siap.");

// Fungsi bantu untuk membuat atau memperbarui koleksi ber-validator (idempoten / bisa dijalankan berulang)
function terapkanValidator(namaKoleksi, skemaValidator) {
    if (dbHotel.getCollectionNames().includes(namaKoleksi)) {
        dbHotel.runCommand({
            collMod: namaKoleksi,
            validator: skemaValidator,
            validationLevel: "strict",
            validationAction: "error"
        });
        print(`Validator koleksi '${namaKoleksi}' berhasil diperbarui.`);
    } else {
        dbHotel.createCollection(namaKoleksi, {
            validator: skemaValidator,
            validationLevel: "strict",
            validationAction: "error"
        });
        print(`Koleksi '${namaKoleksi}' berhasil dibuat dengan validator.`);
    }
}

print("\n=== 2. MENERAPKAN VALIDATOR $jsonSchema PADA 3 KOLEKSI ===");

// A. Validator Koleksi KAMAR (Tabel Kamar + Embed Tabel Tipe_kamar)
const validatorKamar = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "nomor_kamar", "status_kamar", "tipe"],
        properties: {
            _id: { bsonType: "string", pattern: "^KMR-[0-9]{4}$" },
            nomor_kamar: { bsonType: "int", minimum: 100 },
            status_kamar: { enum: ["tersedia", "terisi", "maintenance"] },
            tipe: {
                bsonType: "object",
                required: ["id_tipe_kamar", "nama_tipe", "harga_per_malam", "kapasitas", "fasilitas"],
                properties: {
                    id_tipe_kamar: { bsonType: "string", pattern: "^TPK-[0-9]{4}$" },
                    nama_tipe: { enum: ["Standard", "Deluxe", "Suite"] },
                    harga_per_malam: { bsonType: "int", minimum: 100000 },
                    kapasitas: { bsonType: "int", minimum: 1, maximum: 10 },
                    fasilitas: {
                        bsonType: "array",
                        minItems: 1,
                        items: { bsonType: "string" }
                    }
                }
            }
        }
    }
};
terapkanValidator("kamar", validatorKamar);
dbHotel.kamar.createIndex({ nomor_kamar: 1 }, { unique: true });

// B. Validator Koleksi PEMESANAN (Pemesanan + Embed Pembayaran & Laporan/riwayat_status)
const validatorPemesanan = {
    $jsonSchema: {
        bsonType: "object",
        required: [
            "_id", "tanggal_pemesanan", "tanggal_check_in", "tanggal_check_out",
            "total_harga", "status_pemesanan", "id_tamu", "id_kamar", "id_admin", "riwayat_status"
        ],
        properties: {
            _id: { bsonType: "string", pattern: "^PSN-[0-9]{4}$" },
            tanggal_pemesanan: { bsonType: "date" },
            tanggal_check_in: { bsonType: "date" },
            tanggal_check_out: { bsonType: "date" },
            total_harga: { bsonType: "int", minimum: 0 },
            status_pemesanan: {
                enum: ["menunggu", "dikonfirmasi", "check_in", "check_out", "dibatalkan"]
            },
            id_tamu: { bsonType: "string", pattern: "^TMU-[0-9]{4}$" },
            id_kamar: { bsonType: "string", pattern: "^KMR-[0-9]{4}$" },
            id_admin: {
                bsonType: "array",
                items: { bsonType: "string", pattern: "^ADM-[0-9]{4}$" }
            },
            pembayaran: {
                bsonType: ["object", "null"],
                required: ["id_pembayaran", "metode_pembayaran", "tanggal_pembayaran", "jumlah_bayar", "status_pembayaran"],
                properties: {
                    id_pembayaran: { bsonType: "string", pattern: "^PBY-[0-9]{4}$" },
                    metode_pembayaran: { enum: ["transfer_bank", "e_wallet", "kartu_kredit"] },
                    tanggal_pembayaran: { bsonType: "date" },
                    jumlah_bayar: { bsonType: "int", minimum: 0 },
                    status_pembayaran: { enum: ["menunggu", "berhasil", "gagal"] },
                    detail: { bsonType: "object" }
                }
            },
            riwayat_status: {
                bsonType: "array",
                items: {
                    bsonType: "object",
                    required: ["jenis", "status", "waktu", "id_admin"],
                    properties: {
                        jenis: { enum: ["pembayaran", "pemesanan"] },
                        status: { bsonType: "string" },
                        waktu: { bsonType: "date" },
                        id_admin: {
                            bsonType: "array",
                            items: { bsonType: "string" }
                        }
                    }
                }
            }
        }
    }
};
terapkanValidator("pemesanan", validatorPemesanan);

// C. Validator Koleksi ULASAN (Setara CHECK bintang BETWEEN 1 AND 5 di MySQL)
const validatorUlasan = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "bintang", "komentar", "id_tamu", "id_kamar"],
        properties: {
            _id: { bsonType: "string", pattern: "^ULS-[0-9]{4}$" },
            bintang: { bsonType: "int", minimum: 1, maximum: 5 },
            komentar: { bsonType: "string", minLength: 5, maxLength: 255 },
            id_tamu: { bsonType: "string", pattern: "^TMU-[0-9]{4}$" },
            id_kamar: { bsonType: "string", pattern: "^KMR-[0-9]{4}$" }
        }
    }
};
terapkanValidator("ulasan", validatorUlasan);

print("\n=== 3. UJI 4 PERCOBAAN DATA TIDAK VALID (WAJIB DITOLAK) ===");

const ujiNegatif = [
    {
        namaUji: "Uji 1 (Kamar): status_kamar di luar enum ('renovasi') & harga negatif",
        koleksi: "kamar",
        dokumen: {
            _id: "KMR-9991",
            nomor_kamar: Int32(991),
            status_kamar: "renovasi", // Tidak valid
            tipe: {
                id_tipe_kamar: "TPK-0001",
                nama_tipe: "Standard",
                harga_per_malam: Int32(-50000), // Tidak valid
                kapasitas: Int32(2),
                fasilitas: ["AC"]
            }
        }
    },
    {
        namaUji: "Uji 2 (Kamar): subdokumen 'tipe' tidak disertakan & fasilitas kosong",
        koleksi: "kamar",
        dokumen: {
            _id: "KMR-9992",
            nomor_kamar: Int32(992),
            status_kamar: "tersedia" // Field wajib 'tipe' hilang
        }
    },
    {
        namaUji: "Uji 3 (Pemesanan): metode_pembayaran tidak terdaftar ('tunai')",
        koleksi: "pemesanan",
        dokumen: {
            _id: "PSN-9993",
            tanggal_pemesanan: new Date("2026-01-10T00:00:00Z"),
            tanggal_check_in: new Date("2026-01-12T00:00:00Z"),
            tanggal_check_out: new Date("2026-01-14T00:00:00Z"),
            total_harga: Int32(1440000),
            status_pemesanan: "menunggu",
            id_tamu: "TMU-0001",
            id_kamar: "KMR-0001",
            id_admin: ["ADM-0001"],
            pembayaran: {
                id_pembayaran: "PBY-9993",
                metode_pembayaran: "tunai", // Tidak ada di enum
                tanggal_pembayaran: new Date("2026-01-10T00:00:00Z"),
                jumlah_bayar: Int32(1440000),
                status_pembayaran: "menunggu"
            },
            riwayat_status: []
        }
    },
    {
        namaUji: "Uji 4 (Ulasan): rating bintang 6 (melebihi batas maksimum 5)",
        koleksi: "ulasan",
        dokumen: {
            _id: "ULS-9994",
            bintang: Int32(6), // Melanggar batas maximum: 5
            komentar: "Pelayanan sangat memuaskan sekali!",
            id_tamu: "TMU-0001",
            id_kamar: "KMR-0001"
        }
    }
];

ujiNegatif.forEach((uji) => {
    try {
        dbHotel.getCollection(uji.koleksi).insertOne(uji.dokumen);
        print(`[GAGAL] ${uji.namaUji} -> Data justru lolos!`);
    } catch (err) {
        print(`[BERHASIL DITOLAK] ${uji.namaUji}`);
        print(`   Kode Error: ${err.codeName || "DocumentValidationFailure"} - ${err.message.substring(0, 90)}...`);
    }
});