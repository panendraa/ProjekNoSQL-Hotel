const dbHotel = db.getSiblingDB("booking_hotel");

// Helper untuk membaca urutan tahap eksekusi (misal: SORT -> COLLSCAN atau FETCH -> IXSCAN)
function ambilTahap(plan) {
    if (!plan) return "-";
    const tahap = [plan.stage];
    if (plan.inputStage) {
        tahap.push(ambilTahap(plan.inputStage));
    } else if (plan.inputStages && plan.inputStages.length > 0) {
        tahap.push(plan.inputStages.map(ambilTahap).join(" + "));
    }
    return tahap.join(" -> ");
}

// Helper untuk mencetak ringkasan explain("executionStats")
function ringkasExplain(label, exp) {
    const stats = exp.executionStats;
    const plan = exp.queryPlanner.winningPlan;
    print("  [" + label + "]");
    print("    Tahap Eksekusi     : " + ambilTahap(plan));
    print("    nReturned          : " + stats.nReturned);
    print("    totalKeysExamined  : " + stats.totalKeysExamined);
    print("    totalDocsExamined  : " + stats.totalDocsExamined);
    print("    executionTimeMillis: " + stats.executionTimeMillis + " ms");
}

// Helper agar skrip idempoten (hapus indeks uji jika sudah pernah dibuat sebelumnya)
function hapusIndeksJikaAda(koleksi, namaIndeks) {
    try {
        dbHotel.getCollection(koleksi).dropIndex(namaIndeks);
    } catch (e) {
        // Abaikan jika indeks belum ada
    }
}

print("====================================================");
print("PERSIAPAN: Menghapus indeks uji lama (jika ada)");
print("====================================================");
hapusIndeksJikaAda("pemesanan", "idx_pemesanan_bayar_harga");
hapusIndeksJikaAda("pemesanan", "idx_pemesanan_status_tgl");
hapusIndeksJikaAda("ulasan", "idx_ulasan_kamar_bintang");
hapusIndeksJikaAda("kamar", "idx_kamar_fasilitas");
print("Siap menjalankan perbandingan BEFORE vs AFTER indeks.\n");

// ====================================================
// UJI 1: Compound Index pada pemesanan (status pembayaran + total_harga)
// ====================================================
print("====================================================");
print("[UJI 1] pemesanan: Filter pembayaran berhasil & rentang harga + sort");
print("Indeks: { 'pembayaran.status_pembayaran': 1, total_harga: -1 }");
print("====================================================");

const q1Before = dbHotel.pemesanan
    .find({
        "pembayaran.status_pembayaran": "berhasil",
        total_harga: { $gte: 2500000, $lte: 4000000 }
    })
    .sort({ total_harga: -1 })
    .explain("executionStats");
ringkasExplain("SEBELUM INDEKS", q1Before);

dbHotel.pemesanan.createIndex(
    { "pembayaran.status_pembayaran": 1, total_harga: -1 },
    { name: "idx_pemesanan_bayar_harga" }
);

const q1After = dbHotel.pemesanan
    .find({
        "pembayaran.status_pembayaran": "berhasil",
        total_harga: { $gte: 2500000, $lte: 4000000 }
    })
    .sort({ total_harga: -1 })
    .explain("executionStats");
ringkasExplain("SESUDAH INDEKS", q1After);

// ====================================================
// UJI 2: Compound Index pada pemesanan (status_pemesanan + tanggal_pemesanan)
// ====================================================
print("\n====================================================");
print("[UJI 2] pemesanan: Filter pemesanan dibatalkan pada kuartal 1 2026");
print("Indeks: { status_pemesanan: 1, tanggal_pemesanan: 1 }");
print("====================================================");

const q2Before = dbHotel.pemesanan
    .find({
        status_pemesanan: "dibatalkan",
        tanggal_pemesanan: {
            $gte: new Date("2026-01-01T00:00:00Z"),
            $lt: new Date("2026-04-01T00:00:00Z")
        }
    })
    .explain("executionStats");
ringkasExplain("SEBELUM INDEKS", q2Before);

dbHotel.pemesanan.createIndex(
    { status_pemesanan: 1, tanggal_pemesanan: 1 },
    { name: "idx_pemesanan_status_tgl" }
);

const q2After = dbHotel.pemesanan
    .find({
        status_pemesanan: "dibatalkan",
        tanggal_pemesanan: {
            $gte: new Date("2026-01-01T00:00:00Z"),
            $lt: new Date("2026-04-01T00:00:00Z")
        }
    })
    .explain("executionStats");
ringkasExplain("SESUDAH INDEKS", q2After);

// ====================================================
// UJI 3: Compound Index pada ulasan (id_kamar + bintang)
// ====================================================
print("\n====================================================");
print("[UJI 3] ulasan: Cari ulasan bintang >= 4 untuk kamar KMR-0001 + sort");
print("Indeks: { id_kamar: 1, bintang: -1 }");
print("====================================================");

const q3Before = dbHotel.ulasan
    .find({ id_kamar: "KMR-0001", bintang: { $gte: 4 } })
    .sort({ bintang: -1 })
    .explain("executionStats");
ringkasExplain("SEBELUM INDEKS", q3Before);

dbHotel.ulasan.createIndex(
    { id_kamar: 1, bintang: -1 },
    { name: "idx_ulasan_kamar_bintang" }
);

const q3After = dbHotel.ulasan
    .find({ id_kamar: "KMR-0001", bintang: { $gte: 4 } })
    .sort({ bintang: -1 })
    .explain("executionStats");
ringkasExplain("SESUDAH INDEKS", q3After);

// ====================================================
// UJI 4: Multikey Index pada array fasilitas di koleksi kamar
// ====================================================
print("\n====================================================");
print("[UJI 4] kamar: Multikey Index pada array tipe.fasilitas");
print("Indeks: { 'tipe.fasilitas': 1 }");
print("====================================================");

const q4Before = dbHotel.kamar
    .find({ "tipe.fasilitas": { $all: ["AC", "Minibar", "Bathtub"] } })
    .explain("executionStats");
ringkasExplain("SEBELUM INDEKS", q4Before);

dbHotel.kamar.createIndex(
    { "tipe.fasilitas": 1 },
    { name: "idx_kamar_fasilitas" }
);

const q4After = dbHotel.kamar
    .find({ "tipe.fasilitas": { $all: ["AC", "Minibar", "Bathtub"] } })
    .explain("executionStats");
ringkasExplain("SESUDAH INDEKS", q4After);

// ====================================================
// REKAP DAFTAR INDEKS AKTIF
// ====================================================
print("\n====================================================");
print("DAFTAR INDEKS AKTIF SETELAH EKSEKUSI");
print("====================================================");
print("pemesanan:", dbHotel.pemesanan.getIndexes().map((i) => i.name));
print("ulasan   :", dbHotel.ulasan.getIndexes().map((i) => i.name));
print("kamar    :", dbHotel.kamar.getIndexes().map((i) => i.name));