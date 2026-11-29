const dbHotel = db.getSiblingDB("booking_hotel");

let totalUji = 0;
let lulus = 0;
let gagal = 0;

function catatHasil(kode, jenis, namaUji, kondisi, detail) {
    totalUji++;
    const status = kondisi ? "PASS" : "FAIL";
    if (kondisi) lulus++;
    else gagal++;
    print(`[${status}] ${kode} [${jenis}] - ${namaUji}`);
    print(`       Detail: ${detail}`);
}

// Bersihkan sisa dokumen uji jika pernah dijalankan sebelumnya (idempoten)
dbHotel.tamu.deleteMany({ _id: /^TMU-999/ });
dbHotel.kamar.deleteMany({ _id: /^KMR-999/ });
dbHotel.pemesanan.deleteMany({ _id: /^PSN-999/ });
dbHotel.ulasan.deleteMany({ _id: /^ULS-999/ });

print("============================================================");
print("SUITE PENGUJIAN OTOMATIS: 15 KASUS UJI (11 POSITIF, 4 NEGATIF)");
print("============================================================\n");

// --- 11 KASUS UJI POSITIF ---

// T01: Kelengkapan 5 koleksi & populasi minimum dokumen
const cTamu = dbHotel.tamu.countDocuments();
const cAdmin = dbHotel.admin.countDocuments();
const cKamar = dbHotel.kamar.countDocuments();
const cPemesanan = dbHotel.pemesanan.countDocuments();
const cUlasan = dbHotel.ulasan.countDocuments();
catatHasil(
    "T01",
    "POSITIF",
    "Kelengkapan 5 koleksi & populasi dokumen",
    cTamu >= 100 && cAdmin >= 30 && cKamar >= 50 && cPemesanan >= 1200 && cUlasan >= 300,
    `tamu=${cTamu}, admin=${cAdmin}, kamar=${cKamar}, pemesanan=${cPemesanan}, ulasan=${cUlasan}`
);

// T02: Struktur embedding subdokumen tipe & array fasilitas pada kamar
const kamarValidEmbed = dbHotel.kamar.countDocuments({
    "tipe.nama_tipe": { $type: "string" },
    "tipe.harga_per_malam": { $gt: 0 },
    "tipe.fasilitas": { $type: "array", $ne: [] }
});
catatHasil(
    "T02",
    "POSITIF",
    "Struktur embedding subdokumen tipe & fasilitas pada kamar",
    kamarValidEmbed === cKamar,
    `${kamarValidEmbed}/${cKamar} dokumen kamar memiliki subdokumen tipe & array fasilitas valid`
);

// T03: Struktur embedding pembayaran & array riwayat_status pada pemesanan
const psnValidEmbed = dbHotel.pemesanan.countDocuments({
    riwayat_status: { $type: "array", $ne: [] }
});
const psnBayarBerhasil = dbHotel.pemesanan.countDocuments({
    "pembayaran.status_pembayaran": "berhasil",
    "pembayaran.jumlah_bayar": { $gt: 0 }
});
catatHasil(
    "T03",
    "POSITIF",
    "Struktur embedding pembayaran & riwayat_status pada pemesanan",
    psnValidEmbed === cPemesanan && psnBayarBerhasil > 0,
    `riwayat_status valid=${psnValidEmbed}/${cPemesanan}, pembayaran berhasil=${psnBayarBerhasil}`
);

// T04: Integritas referensial pemesanan -> tamu & kamar (0 orphan)
const orphanPsnTamu = dbHotel.pemesanan.aggregate([
    { $lookup: { from: "tamu", localField: "id_tamu", foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "total" }
]).toArray();
const orphanPsnKamar = dbHotel.pemesanan.aggregate([
    { $lookup: { from: "kamar", localField: "id_kamar", foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "total" }
]).toArray();
const jmlOrphanPsnTamu = orphanPsnTamu.length ? orphanPsnTamu[0].total : 0;
const jmlOrphanPsnKamar = orphanPsnKamar.length ? orphanPsnKamar[0].total : 0;
catatHasil(
    "T04",
    "POSITIF",
    "Integritas referensial pemesanan -> tamu & kamar",
    jmlOrphanPsnTamu === 0 && jmlOrphanPsnKamar === 0,
    `orphan id_tamu=${jmlOrphanPsnTamu}, orphan id_kamar=${jmlOrphanPsnKamar}`
);

// T05: Integritas referensial ulasan -> tamu & kamar (0 orphan)
const orphanUlsTamu = dbHotel.ulasan.aggregate([
    { $lookup: { from: "tamu", localField: "id_tamu", foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "total" }
]).toArray();
const orphanUlsKamar = dbHotel.ulasan.aggregate([
    { $lookup: { from: "kamar", localField: "id_kamar", foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "total" }
]).toArray();
const jmlOrphanUlsTamu = orphanUlsTamu.length ? orphanUlsTamu[0].total : 0;
const jmlOrphanUlsKamar = orphanUlsKamar.length ? orphanUlsKamar[0].total : 0;
catatHasil(
    "T05",
    "POSITIF",
    "Integritas referensial ulasan -> tamu & kamar",
    jmlOrphanUlsTamu === 0 && jmlOrphanUlsKamar === 0,
    `orphan id_tamu=${jmlOrphanUlsTamu}, orphan id_kamar=${jmlOrphanUlsKamar}`
);

// T06: Integritas referensial array id_admin pada pemesanan -> admin
const orphanPsnAdmin = dbHotel.pemesanan.aggregate([
    { $unwind: "$id_admin" },
    { $lookup: { from: "admin", localField: "id_admin", foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "total" }
]).toArray();
const jmlOrphanPsnAdmin = orphanPsnAdmin.length ? orphanPsnAdmin[0].total : 0;
catatHasil(
    "T06",
    "POSITIF",
    "Integritas referensial array id_admin pada pemesanan -> admin",
    jmlOrphanPsnAdmin === 0,
    `orphan id_admin=${jmlOrphanPsnAdmin}`
);

// T07: Verifikasi keberadaan 4 indeks optimasi
const idxPemesanan = dbHotel.pemesanan.getIndexes().map((i) => i.name);
const idxUlasan = dbHotel.ulasan.getIndexes().map((i) => i.name);
const idxKamar = dbHotel.kamar.getIndexes().map((i) => i.name);
const t07Ok =
    idxPemesanan.includes("idx_pemesanan_bayar_harga") &&
    idxPemesanan.includes("idx_pemesanan_status_tgl") &&
    idxUlasan.includes("idx_ulasan_kamar_bintang") &&
    idxKamar.includes("idx_kamar_fasilitas");
catatHasil(
    "T07",
    "POSITIF",
    "Verifikasi keberadaan 4 indeks optimasi (compound & multikey)",
    t07Ok,
    "Seluruh indeks dari 05_indeks_explain.js terverifikasi aktif"
);

// T08: Verifikasi query menggunakan IXSCAN (bukan COLLSCAN)
const expCheck = dbHotel.pemesanan
    .find({
        status_pemesanan: "dibatalkan",
        tanggal_pemesanan: { $gte: new Date("2026-01-01T00:00:00Z") }
    })
    .explain("queryPlanner");
const planStr = JSON.stringify(expCheck.queryPlanner.winningPlan);
const pakaiIxscan = planStr.includes("IXSCAN") && !planStr.includes("COLLSCAN");
catatHasil(
    "T08",
    "POSITIF",
    "Verifikasi rencana eksekusi query menggunakan IXSCAN",
    pakaiIxscan,
    pakaiIxscan ? "winningPlan menggunakan IXSCAN tanpa COLLSCAN" : "Masih menggunakan COLLSCAN"
);

// T09: Siklus penuh CRUD (Create-Read-Update-Delete) pada ulasan
let t09Ok = false;
let t09Detail = "";
try {
    const sampleUls = dbHotel.ulasan.findOne();
    const testDoc = Object.assign({}, sampleUls, {
        _id: "ULS-9999",
        bintang: 4,
        komentar: "Pengujian otomatis CRUD"
    });
    const ins = dbHotel.ulasan.insertOne(testDoc);
    const read1 = dbHotel.ulasan.findOne({ _id: "ULS-9999" });
    const upd = dbHotel.ulasan.updateOne(
        { _id: "ULS-9999" },
        { $set: { bintang: 5, komentar: "Pengujian CRUD diperbarui" } }
    );
    const read2 = dbHotel.ulasan.findOne({ _id: "ULS-9999" });
    const del = dbHotel.ulasan.deleteOne({ _id: "ULS-9999" });
    const read3 = dbHotel.ulasan.findOne({ _id: "ULS-9999" });

    t09Ok =
        ins.acknowledged &&
        read1 !== null &&
        upd.modifiedCount === 1 &&
        read2.bintang === 5 &&
        del.deletedCount === 1 &&
        read3 === null;
    t09Detail = "Insert=OK, Read=OK, Update(bintang 4->5)=OK, Delete & cleanup=OK";
} catch (err) {
    t09Detail = "Error CRUD: " + err.message;
}
catatHasil("T09", "POSITIF", "Siklus penuh CRUD (Create-Read-Update-Delete) pada ulasan", t09Ok, t09Detail);

// T10: Konsistensi lintas-pipeline A1 vs A5 (total transaksi pembayaran berhasil)
const sumA1 = dbHotel.pemesanan.aggregate([
    { $match: { "pembayaran.status_pembayaran": "berhasil" } },
    { $group: { _id: null, total: { $sum: 1 } } }
]).toArray();
const sumA5 = dbHotel.pemesanan.aggregate([
    { $match: { "pembayaran.metode_pembayaran": { $ne: null } } },
    {
        $group: {
            _id: null,
            berhasil: {
                $sum: { $cond: [{ $eq: ["$pembayaran.status_pembayaran", "berhasil"] }, 1, 0] }
            }
        }
    }
]).toArray();
const totalA1 = sumA1.length ? sumA1[0].total : 0;
const totalA5 = sumA5.length ? sumA5[0].berhasil : 0;
catatHasil(
    "T10",
    "POSITIF",
    "Konsistensi jumlah transaksi berhasil antara pipeline A1 & A5",
    totalA1 === totalA5 && totalA1 > 0,
    `total_A1=${totalA1}, total_A5=${totalA5}`
);

// T11: Konsistensi analitik pipeline A3 (rating 1-5) & A4 (top-5 terurut menurun)
const aggA3 = dbHotel.ulasan.aggregate([
    { $match: { bintang: { $gte: 1, $lte: 5 } } },
    { $lookup: { from: "kamar", localField: "id_kamar", foreignField: "_id", as: "kamar" } },
    { $unwind: "$kamar" },
    { $group: { _id: "$kamar.tipe.nama_tipe", rata: { $avg: "$bintang" }, jml: { $sum: 1 } } }
]).toArray();
const totalUlasanAgg = aggA3.reduce((acc, r) => acc + r.jml, 0);
const semuaRatingValid = aggA3.every((r) => r.rata >= 1 && r.rata <= 5);

const aggA4 = dbHotel.pemesanan.aggregate([
    { $match: { "pembayaran.status_pembayaran": "berhasil" } },
    { $group: { _id: "$id_tamu", total: { $sum: "$total_harga" } } },
    { $sort: { total: -1 } },
    { $limit: 5 }
]).toArray();
const a4Terurut =
    aggA4.length === 5 &&
    aggA4.every((v, i, arr) => i === 0 || arr[i - 1].total >= v.total);
catatHasil(
    "T11",
    "POSITIF",
    "Konsistensi analitik pipeline A3 (total & rentang) & A4 (top-5)",
    totalUlasanAgg === cUlasan && semuaRatingValid && a4Terurut,
    `totalUlasanAgg=${totalUlasanAgg}/${cUlasan}, top5Count=${aggA4.length}, urutMenurun=${a4Terurut}`
);

// --- 4 KASUS UJI NEGATIF ---

// T12 [NEGATIF]: Penolakan $jsonSchema pada ulasan (bintang = 9)
let t12Ok = false;
let t12Detail = "Dokumen tidak valid lolos tersimpan (seharusnya ditolak)";
try {
    const sampleUlasan = dbHotel.ulasan.findOne();
    const badUlasan = Object.assign({}, sampleUlasan, { _id: "ULS-9998", bintang: 9 });
    dbHotel.ulasan.insertOne(badUlasan);
    dbHotel.ulasan.deleteOne({ _id: "ULS-9998" });
} catch (err) {
    t12Ok = err.code === 121 || /validation/i.test(err.message);
    t12Detail = `Ditolak validator (code=${err.code || "N/A"}): bintang=9 di luar rentang 1-5`;
}
catatHasil("T12", "NEGATIF", "Penolakan $jsonSchema pada ulasan (bintang = 9)", t12Ok, t12Detail);

// T13 [NEGATIF]: Penolakan $jsonSchema pada pemesanan (status enum ilegal & harga negatif)
let t13Ok = false;
let t13Detail = "Dokumen tidak valid lolos tersimpan (seharusnya ditolak)";
try {
    const samplePsn = dbHotel.pemesanan.findOne();
    const badPsn = Object.assign({}, samplePsn, {
        _id: "PSN-9998",
        status_pemesanan: "status_ilegal",
        total_harga: -100000
    });
    dbHotel.pemesanan.insertOne(badPsn);
    dbHotel.pemesanan.deleteOne({ _id: "PSN-9998" });
} catch (err) {
    t13Ok = err.code === 121 || /validation/i.test(err.message);
    t13Detail = `Ditolak validator (code=${err.code || "N/A"}): enum status/total_harga ilegal`;
}
catatHasil("T13", "NEGATIF", "Penolakan $jsonSchema pada pemesanan (status/harga ilegal)", t13Ok, t13Detail);

// T14 [NEGATIF]: Penolakan unique index pada tamu (duplikasi email)
let t14Ok = false;
let t14Detail = "Email duplikat lolos tersimpan (seharusnya ditolak)";
try {
    const sampleTamu = dbHotel.tamu.findOne();
    const dupTamu = Object.assign({}, sampleTamu, { _id: "TMU-9999" });
    dbHotel.tamu.insertOne(dupTamu);
    dbHotel.tamu.deleteOne({ _id: "TMU-9999" });
} catch (err) {
    t14Ok = err.code === 11000 || /duplicate key/i.test(err.message);
    t14Detail = `Ditolak unique index (code=${err.code || "N/A"}): duplikasi email`;
}
catatHasil("T14", "NEGATIF", "Penolakan duplikasi email pada tamu (unique index)", t14Ok, t14Detail);

// T15 [NEGATIF]: Penolakan unique index pada kamar (duplikasi nomor_kamar)
let t15Ok = false;
let t15Detail = "Nomor kamar duplikat lolos tersimpan (seharusnya ditolak)";
try {
    const sampleKamar = dbHotel.kamar.findOne();
    const dupKamar = Object.assign({}, sampleKamar, { _id: "KMR-9999" });
    dbHotel.kamar.insertOne(dupKamar);
    dbHotel.kamar.deleteOne({ _id: "KMR-9999" });
} catch (err) {
    t15Ok = err.code === 11000 || /duplicate key/i.test(err.message);
    t15Detail = `Ditolak unique index (code=${err.code || "N/A"}): duplikasi nomor_kamar`;
}
catatHasil("T15", "NEGATIF", "Penolakan duplikasi nomor_kamar pada kamar (unique index)", t15Ok, t15Detail);

print("\n============================================================");
print(`RINGKASAN PENGUJIAN: ${lulus}/${totalUji} LULUS (PASS), ${gagal} GAGAL (FAIL)`);
print("============================================================");