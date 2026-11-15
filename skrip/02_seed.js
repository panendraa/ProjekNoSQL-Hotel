// skrip/02_seed.js
const dbHotel = db.getSiblingDB("booking_hotel");

print("=== 1. MENGOSONGKAN KOLEKSI DENGAN deleteMany() ===");
// Menggunakan deleteMany({}) bukan drop() agar validator $jsonSchema tetap terjaga
dbHotel.tamu.deleteMany({});
dbHotel.kamar.deleteMany({});
dbHotel.admin.deleteMany({});
dbHotel.pemesanan.deleteMany({});
dbHotel.ulasan.deleteMany({});
print("Seluruh koleksi berhasil dikosongkan tanpa menghapus validator.");

// Fungsi PRNG berbenih tetap (Deterministic Seed = 20261104)
let seed = 20261104;
function acak() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
}
function acakInt(min, max) {
    return Math.floor(acak() * (max - min + 1)) + min;
}
function pilihAcak(arr) {
    return arr[acakInt(0, arr.length - 1)];
}
function pad4(num) {
    return String(num).padStart(4, "0");
}

// ==========================================
// 2. SEED KOLEKSI TAMU (8 Data UTS + 92 Sintetis = 100 Dokumen)
// ==========================================
print("\n=== 2. MEMBANGKITKAN DATA KOLEKSI TAMU (100 DOKUMEN) ===");
const daftarTamu = [
    { _id: "TMU-0001", nama_lengkap: "Renggana Jaya", email: "jaya12@gmail.com", password_hash: "2b10$test123", nomor_telepon: "08192837465", alamat: "Jl. Dewi Kunti No. 06, Badung", tanggal_lahir: new Date("2001-09-25T00:00:00Z") },
    { _id: "TMU-0002", nama_lengkap: "Panendra Soma", email: "soma08@gmail.com", password_hash: "2b10$pass298", nomor_telepon: "08213456789", alamat: "Jl. Ida Bagus Mantra No. 32, Gianyar", tanggal_lahir: new Date("2005-03-28T00:00:00Z") },
    { _id: "TMU-0003", nama_lengkap: "Nandi Keswara", email: "keswara278@gmail.com", password_hash: "2b10$halo342", nomor_telepon: "08312456789", alamat: "Jl. Teuku Umar Barat No. 10, Denpasar", tanggal_lahir: new Date("2004-05-16T00:00:00Z") },
    { _id: "TMU-0004", nama_lengkap: "Andika Rai", email: "rai987@gmail.com", password_hash: "2b10$apa978", nomor_telepon: "08412356789", alamat: "Jl. Kerobokan No. 15, Badung", tanggal_lahir: new Date("2005-07-12T00:00:00Z") },
    { _id: "TMU-0005", nama_lengkap: "Bayu Setiawan", email: "bayu.setiawan@gmail.com", password_hash: "2b10$hashed_pass_05", nomor_telepon: "085678901234", alamat: "Jl. Sudirman No. 33, Denpasar", tanggal_lahir: new Date("1997-01-17T00:00:00Z") },
    { _id: "TMU-0006", nama_lengkap: "Nadia Kusuma Wardani", email: "nadia.kusuma@gmail.com", password_hash: "2b10$pass_04", nomor_telepon: "084567890123", alamat: "Jl. Ahmad Yani No. 20, Denpasar", tanggal_lahir: new Date("1999-05-09T00:00:00Z") },
    { _id: "TMU-0007", nama_lengkap: "Salsabila Putri", email: "salsabila.putri@gmail.com", password_hash: "2b10$hashed_02", nomor_telepon: "082345678901", alamat: "Jl. Gatot Subroto Barat No. 5, Denpasar", tanggal_lahir: new Date("2000-07-22T00:00:00Z") },
    { _id: "TMU-0008", nama_lengkap: "Fikri Hidayatullah", email: "fikri.hidayat@gmail.com", password_hash: "2b10$hashed_pass3", nomor_telepon: "083456789012", alamat: "Jl. Diponegoro No. 8, Denpasar", tanggal_lahir: new Date("1995-11-30T00:00:00Z") }
];

const namaDepan = ["Putu", "Made", "Nyoman", "Ketut", "Gede", "Kadek", "Komang", "Luh", "Ayu", "Bagus", "Rizky", "Dian", "Budi", "Siti", "Adi"];
const namaBelakang = ["Pratama", "Wijaya", "Saputra", "Lestari", "Maharani", "Santoso", "Kusuma", "Permana", "Utami", "Hidayat", "Nugroho", "Sari"];
const kotaBali = ["Denpasar", "Badung", "Gianyar", "Tabanan", "Buleleng", "Klungkung", "Bangli", "Karangasem"];

for (let i = 9; i <= 100; i++) {
    const nd = pilihAcak(namaDepan);
    const nb = pilihAcak(namaBelakang);
    const thn = acakInt(1980, 2005);
    const bln = String(acakInt(1, 12)).padStart(2, "0");
    const hri = String(acakInt(1, 28)).padStart(2, "0");
    daftarTamu.push({
        _id: `TMU-${pad4(i)}`,
        nama_lengkap: `${nd} ${nb}`,
        email: `${nd.toLowerCase()}.${nb.toLowerCase()}${i}@gmail.com`,
        password_hash: `2b10$hash_sintetis_${pad4(i)}`,
        nomor_telepon: `0812${String(10000000 + i).substring(1)}`,
        alamat: `Jl. Raya Utama No. ${i}, ${pilihAcak(kotaBali)}`,
        tanggal_lahir: new Date(`${thn}-${bln}-${hri}T00:00:00Z`)
    });
}
dbHotel.tamu.insertMany(daftarTamu);

// ==========================================
// 3. SEED KOLEKSI ADMIN (5 Data UTS + 25 Sintetis = 30 Dokumen)
// ==========================================
print("=== 3. MEMBANGKITKAN DATA KOLEKSI ADMIN (30 DOKUMEN) ===");
const daftarAdmin = [
    { _id: "ADM-0001", nama_admin: "Dewi Anggraeni", username: "dewi.admin", password_hash: "2b10$admin_01", role: "resepsionis" },
    { _id: "ADM-0002", nama_admin: "Bagas Wicaksono", username: "bagas.admin", password_hash: "2b10$admin_02", role: "manajer" },
    { _id: "ADM-0003", nama_admin: "Intan Permatasari", username: "intan.admin", password_hash: "2b10$admin_03", role: "resepsionis" },
    { _id: "ADM-0004", nama_admin: "Yoga Saputra", username: "yoga.admin", password_hash: "2b10$admin_04", role: "resepsionis" },
    { _id: "ADM-0005", nama_admin: "Maya Oktaviani", username: "maya.admin", password_hash: "2b10$admin_05", role: "manajer" }
];

for (let i = 6; i <= 30; i++) {
    const nd = pilihAcak(namaDepan);
    const nb = pilihAcak(namaBelakang);
    daftarAdmin.push({
        _id: `ADM-${pad4(i)}`,
        nama_admin: `${nd} ${nb}`,
        username: `staff.${nd.toLowerCase()}${i}`,
        password_hash: `2b10$admin_${pad4(i)}`,
        role: i % 5 === 0 ? "manajer" : "resepsionis"
    });
}
dbHotel.admin.insertMany(daftarAdmin);

// ==========================================
// 4. SEED KOLEKSI KAMAR (12 Data UTS + 38 Sintetis = 50 Dokumen)
// ==========================================
print("=== 4. MEMBANGKITKAN DATA KOLEKSI KAMAR (50 DOKUMEN) ===");
const katalogTipe = {
    "TPK-0001": {
        id_tipe_kamar: "TPK-0001",
        nama_tipe: "Standard",
        harga_per_malam: Int32(720000),
        kapasitas: Int32(2),
        fasilitas: ["AC", "TV LED", "WiFi", "Kamar mandi dengan shower"]
    },
    "TPK-0002": {
        id_tipe_kamar: "TPK-0002",
        nama_tipe: "Deluxe",
        harga_per_malam: Int32(850000),
        kapasitas: Int32(2),
        fasilitas: ["AC", "TV LED", "WiFi", "Minibar", "Kamar mandi dengan water heater"]
    },
    "TPK-0003": {
        id_tipe_kamar: "TPK-0003",
        nama_tipe: "Suite",
        harga_per_malam: Int32(1250000),
        kapasitas: Int32(4),
        fasilitas: ["AC", "Smart TV", "WiFi", "Minibar", "Ruang tamu terpisah", "Bathtub", "Kamar mandi dengan water heater"]
    }
};

const kamarUTS = [
    { _id: "KMR-0001", nomor_kamar: Int32(101), status_kamar: "tersedia", tipe: katalogTipe["TPK-0001"] },
    { _id: "KMR-0002", nomor_kamar: Int32(102), status_kamar: "terisi", tipe: katalogTipe["TPK-0001"] },
    { _id: "KMR-0003", nomor_kamar: Int32(103), status_kamar: "tersedia", tipe: katalogTipe["TPK-0001"] },
    { _id: "KMR-0004", nomor_kamar: Int32(201), status_kamar: "tersedia", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0005", nomor_kamar: Int32(202), status_kamar: "terisi", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0006", nomor_kamar: Int32(203), status_kamar: "terisi", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0007", nomor_kamar: Int32(301), status_kamar: "tersedia", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0008", nomor_kamar: Int32(302), status_kamar: "maintenance", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0009", nomor_kamar: Int32(303), status_kamar: "tersedia", tipe: katalogTipe["TPK-0002"] },
    { _id: "KMR-0010", nomor_kamar: Int32(401), status_kamar: "tersedia", tipe: katalogTipe["TPK-0003"] },
    { _id: "KMR-0011", nomor_kamar: Int32(402), status_kamar: "terisi", tipe: katalogTipe["TPK-0003"] },
    { _id: "KMR-0012", nomor_kamar: Int32(403), status_kamar: "terisi", tipe: katalogTipe["TPK-0003"] }
];

const daftarKamar = [...kamarUTS];
const daftarStatusKamar = ["tersedia", "tersedia", "tersedia", "terisi", "maintenance"];
const kunciTipe = ["TPK-0001", "TPK-0002", "TPK-0003"];

for (let i = 13; i <= 50; i++) {
    const nomor = 500 + i; // Nomor kamar unik mulai 513 s.d. 550
    const kodeTipe = kunciTipe[i % 3];
    daftarKamar.push({
        _id: `KMR-${pad4(i)}`,
        nomor_kamar: Int32(nomor),
        status_kamar: pilihAcak(daftarStatusKamar),
        tipe: katalogTipe[kodeTipe]
    });
}
dbHotel.kamar.insertMany(daftarKamar);

// ==========================================
// 5. SEED KOLEKSI PEMESANAN (10 Data UTS + 1.190 Sintetis = 1.200 Dokumen)
// ==========================================
print("=== 5. MEMBANGKITKAN DATA KOLEKSI PEMESANAN (1.200 DOKUMEN) ===");
const pemesananUTS = [
    {
        _id: "PSN-0001",
        tanggal_pemesanan: new Date("2025-12-10T00:00:00Z"),
        tanggal_check_in: new Date("2026-01-10T00:00:00Z"),
        tanggal_check_out: new Date("2026-01-12T00:00:00Z"),
        total_harga: Int32(1440000),
        status_pemesanan: "check_out",
        id_tamu: "TMU-0001",
        id_kamar: "KMR-0001",
        id_admin: ["ADM-0001", "ADM-0002"],
        pembayaran: {
            id_pembayaran: "PBY-0001",
            metode_pembayaran: "transfer_bank",
            tanggal_pembayaran: new Date("2025-12-10T00:00:00Z"),
            jumlah_bayar: Int32(1440000),
            status_pembayaran: "berhasil",
            detail: { bank: "BCA", va_number: "88010001" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2025-12-10T09:15:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2025-12-10T09:42:00Z"), id_admin: ["ADM-0001", "ADM-0002"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2025-12-10T09:45:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-01-10T14:00:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_out", waktu: new Date("2026-01-12T12:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0002",
        tanggal_pemesanan: new Date("2026-01-15T00:00:00Z"),
        tanggal_check_in: new Date("2026-02-05T00:00:00Z"),
        tanggal_check_out: new Date("2026-02-08T00:00:00Z"),
        total_harga: Int32(2550000),
        status_pemesanan: "check_out",
        id_tamu: "TMU-0002",
        id_kamar: "KMR-0004",
        id_admin: ["ADM-0001"],
        pembayaran: {
            id_pembayaran: "PBY-0002",
            metode_pembayaran: "e_wallet",
            tanggal_pembayaran: new Date("2026-01-15T00:00:00Z"),
            jumlah_bayar: Int32(2550000),
            status_pembayaran: "berhasil",
            detail: { provider: "GoPay" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-01-15T10:05:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2026-01-15T10:20:00Z"), id_admin: ["ADM-0001"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2026-01-15T10:25:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-02-05T14:00:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_out", waktu: new Date("2026-02-08T12:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0003",
        tanggal_pemesanan: new Date("2026-02-17T00:00:00Z"),
        tanggal_check_in: new Date("2026-03-01T00:00:00Z"),
        tanggal_check_out: new Date("2026-03-03T00:00:00Z"),
        total_harga: Int32(1700000),
        status_pemesanan: "menunggu",
        id_tamu: "TMU-0003",
        id_kamar: "KMR-0009",
        id_admin: ["ADM-0004", "ADM-0005"],
        pembayaran: {
            id_pembayaran: "PBY-0003",
            metode_pembayaran: "kartu_kredit",
            tanggal_pembayaran: new Date("2026-02-17T00:00:00Z"),
            jumlah_bayar: Int32(1700000),
            status_pembayaran: "menunggu",
            detail: { jaringan: "Visa", empat_digit_akhir: "4211" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-02-17T08:30:00Z"), id_admin: ["ADM-0004"] }
        ]
    },
    {
        _id: "PSN-0004",
        tanggal_pemesanan: new Date("2026-02-08T00:00:00Z"),
        tanggal_check_in: new Date("2026-03-15T00:00:00Z"),
        tanggal_check_out: new Date("2026-03-17T00:00:00Z"),
        total_harga: Int32(1440000),
        status_pemesanan: "dibatalkan",
        id_tamu: "TMU-0004",
        id_kamar: "KMR-0001",
        id_admin: ["ADM-0004"],
        pembayaran: null,
        riwayat_status: [
            { jenis: "pemesanan", status: "dibatalkan", waktu: new Date("2026-02-20T10:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0005",
        tanggal_pemesanan: new Date("2025-12-03T00:00:00Z"),
        tanggal_check_in: new Date("2026-01-20T00:00:00Z"),
        tanggal_check_out: new Date("2026-01-22T00:00:00Z"),
        total_harga: Int32(1700000),
        status_pemesanan: "check_out",
        id_tamu: "TMU-0005",
        id_kamar: "KMR-0006",
        id_admin: ["ADM-0003"],
        pembayaran: {
            id_pembayaran: "PBY-0004",
            metode_pembayaran: "transfer_bank",
            tanggal_pembayaran: new Date("2025-12-03T00:00:00Z"),
            jumlah_bayar: Int32(1700000),
            status_pembayaran: "berhasil",
            detail: { bank: "BNI" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2025-12-03T11:00:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2025-12-03T11:35:00Z"), id_admin: ["ADM-0003"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2025-12-03T11:40:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-01-20T14:00:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_out", waktu: new Date("2026-01-22T12:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0006",
        tanggal_pemesanan: new Date("2026-03-25T00:00:00Z"),
        tanggal_check_in: new Date("2026-04-01T00:00:00Z"),
        tanggal_check_out: new Date("2026-04-04T00:00:00Z"),
        total_harga: Int32(3750000),
        status_pemesanan: "dikonfirmasi",
        id_tamu: "TMU-0006",
        id_kamar: "KMR-0012",
        id_admin: ["ADM-0001", "ADM-0002"],
        pembayaran: {
            id_pembayaran: "PBY-0005",
            metode_pembayaran: "e_wallet",
            tanggal_pembayaran: new Date("2026-03-26T00:00:00Z"),
            jumlah_bayar: Int32(3750000),
            status_pembayaran: "berhasil",
            detail: { provider: "DANA" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-03-26T14:00:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2026-03-26T14:25:00Z"), id_admin: ["ADM-0001", "ADM-0002"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2026-03-26T14:30:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0007",
        tanggal_pemesanan: new Date("2026-07-10T00:00:00Z"),
        tanggal_check_in: new Date("2026-09-15T00:00:00Z"),
        tanggal_check_out: new Date("2026-09-18T00:00:00Z"),
        total_harga: Int32(2160000),
        status_pemesanan: "check_in",
        id_tamu: "TMU-0007",
        id_kamar: "KMR-0003",
        id_admin: ["ADM-0004"],
        pembayaran: {
            id_pembayaran: "PBY-0009",
            metode_pembayaran: "transfer_bank",
            tanggal_pembayaran: new Date("2026-07-11T00:00:00Z"),
            jumlah_bayar: Int32(2160000),
            status_pembayaran: "berhasil",
            detail: { bank: "Mandiri" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-07-11T10:00:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2026-07-11T10:25:00Z"), id_admin: ["ADM-0004"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2026-07-11T10:30:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-09-15T14:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0008",
        tanggal_pemesanan: new Date("2026-01-10T00:00:00Z"),
        tanggal_check_in: new Date("2026-02-14T00:00:00Z"),
        tanggal_check_out: new Date("2026-02-16T00:00:00Z"),
        total_harga: Int32(1700000),
        status_pemesanan: "check_out",
        id_tamu: "TMU-0001",
        id_kamar: "KMR-0009",
        id_admin: ["ADM-0003"],
        pembayaran: {
            id_pembayaran: "PBY-0006",
            metode_pembayaran: "kartu_kredit",
            tanggal_pembayaran: new Date("2026-01-10T00:00:00Z"),
            jumlah_bayar: Int32(1700000),
            status_pembayaran: "berhasil",
            detail: { jaringan: "Mastercard" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-01-10T09:00:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2026-01-10T09:30:00Z"), id_admin: ["ADM-0003"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2026-01-10T09:35:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-02-14T14:00:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_out", waktu: new Date("2026-02-16T12:00:00Z"), id_admin: [] }
        ]
    },
    {
        _id: "PSN-0009",
        tanggal_pemesanan: new Date("2026-04-23T00:00:00Z"),
        tanggal_check_in: new Date("2026-05-01T00:00:00Z"),
        tanggal_check_out: new Date("2026-05-03T00:00:00Z"),
        total_harga: Int32(1700000),
        status_pemesanan: "menunggu",
        id_tamu: "TMU-0008",
        id_kamar: "KMR-0004",
        id_admin: ["ADM-0004"],
        pembayaran: {
            id_pembayaran: "PBY-0007",
            metode_pembayaran: "transfer_bank",
            tanggal_pembayaran: new Date("2026-04-23T00:00:00Z"),
            jumlah_bayar: Int32(1700000),
            status_pembayaran: "menunggu",
            detail: { bank: "BRI" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2026-04-23T13:10:00Z"), id_admin: ["ADM-0004"] }
        ]
    },
    {
        _id: "PSN-0010",
        tanggal_pemesanan: new Date("2025-12-27T00:00:00Z"),
        tanggal_check_in: new Date("2026-01-05T00:00:00Z"),
        tanggal_check_out: new Date("2026-01-07T00:00:00Z"),
        total_harga: Int32(1440000),
        status_pemesanan: "check_out",
        id_tamu: "TMU-0002",
        id_kamar: "KMR-0001",
        id_admin: ["ADM-0004"],
        pembayaran: {
            id_pembayaran: "PBY-0008",
            metode_pembayaran: "e_wallet",
            tanggal_pembayaran: new Date("2025-12-27T00:00:00Z"),
            jumlah_bayar: Int32(1440000),
            status_pembayaran: "berhasil",
            detail: { provider: "OVO" }
        },
        riwayat_status: [
            { jenis: "pembayaran", status: "menunggu", waktu: new Date("2025-12-27T15:00:00Z"), id_admin: [] },
            { jenis: "pembayaran", status: "berhasil", waktu: new Date("2025-12-27T15:20:00Z"), id_admin: ["ADM-0004"] },
            { jenis: "pemesanan", status: "dikonfirmasi", waktu: new Date("2025-12-27T15:25:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_in", waktu: new Date("2026-01-05T14:00:00Z"), id_admin: [] },
            { jenis: "pemesanan", status: "check_out", waktu: new Date("2026-01-07T12:00:00Z"), id_admin: [] }
        ]
    }
];

const daftarPemesanan = [...pemesananUTS];
const daftarMetode = ["transfer_bank", "e_wallet", "kartu_kredit"];
const daftarStatusPsn = ["check_out", "check_out", "check_out", "dikonfirmasi", "check_in", "menunggu", "dibatalkan"];

for (let i = 11; i <= 1200; i++) {
    const kamarTerpilih = daftarKamar[acakInt(0, daftarKamar.length - 1)];
    const tamuTerpilih = daftarTamu[acakInt(0, daftarTamu.length - 1)];
    const admin1 = `ADM-${pad4(acakInt(1, 30))}`;
    const admin2 = `ADM-${pad4(acakInt(1, 30))}`;
    const arrAdmin = admin1 === admin2 ? [admin1] : [admin1, admin2];

    const bulanPesan = acakInt(1, 11);
    const hariPesan = acakInt(1, 20);
    const lamaMenginap = acakInt(1, 5);
    const tglPesan = new Date(Date.UTC(2026, bulanPesan - 1, hariPesan, 8, 0, 0));
    const tglIn = new Date(Date.UTC(2026, bulanPesan - 1, hariPesan + 3, 14, 0, 0));
    const tglOut = new Date(Date.UTC(2026, bulanPesan - 1, hariPesan + 3 + lamaMenginap, 12, 0, 0));

    const totalHarga = kamarTerpilih.tipe.harga_per_malam * lamaMenginap;
    const statusPsn = pilihAcak(daftarStatusPsn);
    const metode = pilihAcak(daftarMetode);

    let statusBayar = "berhasil";
    if (statusPsn === "menunggu") statusBayar = "menunggu";
    if (statusPsn === "dibatalkan") statusBayar = acak() > 0.5 ? "gagal" : "menunggu";

    const detailBayar =
        metode === "transfer_bank"
            ? { bank: pilihAcak(["BCA", "BNI", "Mandiri", "BRI"]) }
            : metode === "e_wallet"
                ? { provider: pilihAcak(["GoPay", "DANA", "OVO", "ShopeePay"]) }
                : { jaringan: pilihAcak(["Visa", "Mastercard"]) };

    const riwayat = [
        { jenis: "pembayaran", status: "menunggu", waktu: tglPesan, id_admin: [admin1] }
    ];
    if (statusBayar === "berhasil") {
        riwayat.push({
            jenis: "pembayaran",
            status: "berhasil",
            waktu: new Date(tglPesan.getTime() + 1800000),
            id_admin: arrAdmin
        });
        riwayat.push({
            jenis: "pemesanan",
            status: "dikonfirmasi",
            waktu: new Date(tglPesan.getTime() + 2100000),
            id_admin: [admin1]
        });
    }
    if (statusPsn === "check_in" || statusPsn === "check_out") {
        riwayat.push({ jenis: "pemesanan", status: "check_in", waktu: tglIn, id_admin: [admin1] });
    }
    if (statusPsn === "check_out") {
        riwayat.push({ jenis: "pemesanan", status: "check_out", waktu: tglOut, id_admin: [admin1] });
    }
    if (statusPsn === "dibatalkan") {
        riwayat.push({
            jenis: "pemesanan",
            status: "dibatalkan",
            waktu: new Date(tglPesan.getTime() + 3600000),
            id_admin: [admin1]
        });
    }

    daftarPemesanan.push({
        _id: `PSN-${pad4(i)}`,
        tanggal_pemesanan: tglPesan,
        tanggal_check_in: tglIn,
        tanggal_check_out: tglOut,
        total_harga: Int32(totalHarga),
        status_pemesanan: statusPsn,
        id_tamu: tamuTerpilih._id,
        id_kamar: kamarTerpilih._id,
        id_admin: arrAdmin,
        pembayaran: {
            id_pembayaran: `PBY-${pad4(i)}`,
            metode_pembayaran: metode,
            tanggal_pembayaran: tglPesan,
            jumlah_bayar: Int32(totalHarga),
            status_pembayaran: statusBayar,
            detail: detailBayar
        },
        riwayat_status: riwayat
    });
}
dbHotel.pemesanan.insertMany(daftarPemesanan);

// ==========================================
// 6. SEED KOLEKSI ULASAN (6 Data UTS + 294 Sintetis = 300 Dokumen)
// ==========================================
print("=== 6. MEMBANGKITKAN DATA KOLEKSI ULASAN (300 DOKUMEN) ===");
const ulasanUTS = [
    { _id: "ULS-0001", bintang: Int32(5), komentar: "Kamar bersih dan pelayanan sangat ramah", id_tamu: "TMU-0001", id_kamar: "KMR-0001" },
    { _id: "ULS-0002", bintang: Int32(4), komentar: "Nyaman, cuma AC agak berisik", id_tamu: "TMU-0002", id_kamar: "KMR-0004" },
    { _id: "ULS-0003", bintang: Int32(5), komentar: "Deluxe nya luas dan worth it untuk harga segitu", id_tamu: "TMU-0005", id_kamar: "KMR-0006" },
    { _id: "ULS-0004", bintang: Int32(4), komentar: "View bagus tapi WiFi agak lambat", id_tamu: "TMU-0001", id_kamar: "KMR-0009" },
    { _id: "ULS-0005", bintang: Int32(3), komentar: "Standard biasa saja, cukup untuk transit semalam", id_tamu: "TMU-0002", id_kamar: "KMR-0001" },
    { _id: "ULS-0006", bintang: Int32(5), komentar: "Pelayanan resepsionis cepat tanggap, kamar wangi", id_tamu: "TMU-0005", id_kamar: "KMR-0006" }
];

const daftarUlasan = [...ulasanUTS];
const templateKomentar = [
    "Kamar sangat bersih, wangi, dan staf resepsionis ramah.",
    "Lokasi strategis dekat pantai dan fasilitas berfungsi baik.",
    "Sarapan enak, tempat tidur empuk, WiFi cepat dan stabil.",
    "Harga sebanding dengan fasilitas kamar yang didapatkan.",
    "Kamar mandi bersih dan air hangat berfungsi dengan lancar.",
    "Cukup nyaman untuk menginap bersama keluarga saat liburan."
];

for (let i = 7; i <= 300; i++) {
    daftarUlasan.push({
        _id: `ULS-${pad4(i)}`,
        bintang: Int32(acakInt(3, 5)),
        komentar: pilihAcak(templateKomentar),
        id_tamu: `TMU-${pad4(acakInt(1, 100))}`,
        id_kamar: `KMR-${pad4(acakInt(1, 50))}`
    });
}
dbHotel.ulasan.insertMany(daftarUlasan);

print("\n=== 7. REKAPITULASI JUMLAH DOKUMEN (countDocuments) ===");
print("Koleksi tamu      :", dbHotel.tamu.countDocuments());
print("Koleksi admin     :", dbHotel.admin.countDocuments());
print("Koleksi kamar     :", dbHotel.kamar.countDocuments());
print("Koleksi pemesanan :", dbHotel.pemesanan.countDocuments());
print("Koleksi ulasan    :", dbHotel.ulasan.countDocuments());