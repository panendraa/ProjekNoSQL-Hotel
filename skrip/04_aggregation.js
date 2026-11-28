const dbHotel = db.getSiblingDB("booking_hotel");

function jalankan(kode, judul, koleksi, pipeline) {
    print("\n====================================================");
    print("[" + kode + "] " + judul);
    print("====================================================");
    const hasil = dbHotel.getCollection(koleksi).aggregate(pipeline).toArray();
    printjson(hasil);
}

// A1: Total pendapatan hotel per bulan dari pembayaran berhasil
jalankan("A1", "Total pendapatan per bulan (pembayaran berhasil)", "pemesanan", [
    { $match: { "pembayaran.status_pembayaran": "berhasil" } },
    {
        $group: {
            _id: {
                tahun: { $year: "$pembayaran.tanggal_pembayaran" },
                bulan: { $month: "$pembayaran.tanggal_pembayaran" }
            },
            total_pendapatan: { $sum: "$pembayaran.jumlah_bayar" },
            jumlah_transaksi: { $sum: 1 }
        }
    },
    { $sort: { "_id.tahun": 1, "_id.bulan": 1 } },
    {
        $project: {
            _id: 0,
            tahun: "$_id.tahun",
            bulan: "$_id.bulan",
            total_pendapatan: 1,
            jumlah_transaksi: 1
        }
    }
]);

// A2: Total malam terpesan pada setiap tipe kamar (tanpa pembatalan)
jalankan("A2", "Total malam terpesan per tipe kamar", "pemesanan", [
    { $match: { status_pemesanan: { $ne: "dibatalkan" } } },
    {
        $lookup: {
            from: "kamar",
            localField: "id_kamar",
            foreignField: "_id",
            as: "kamar"
        }
    },
    { $unwind: "$kamar" },
    {
        $project: {
            tipe: "$kamar.tipe.nama_tipe",
            malam: {
                $dateDiff: {
                    startDate: "$tanggal_check_in",
                    endDate: "$tanggal_check_out",
                    unit: "day"
                }
            }
        }
    },
    {
        $group: {
            _id: "$tipe",
            total_malam: { $sum: "$malam" },
            jumlah_pemesanan: { $sum: 1 }
        }
    },
    { $sort: { total_malam: -1 } }
]);

// A3: Rating rata-rata ulasan pada setiap tipe kamar
jalankan("A3", "Rating rata-rata ulasan per tipe kamar", "ulasan", [
    { $match: { bintang: { $gte: 1, $lte: 5 } } },
    {
        $lookup: {
            from: "kamar",
            localField: "id_kamar",
            foreignField: "_id",
            as: "kamar"
        }
    },
    { $unwind: "$kamar" },
    {
        $group: {
            _id: "$kamar.tipe.nama_tipe",
            rata_rata: { $avg: "$bintang" },
            jumlah_ulasan: { $sum: 1 }
        }
    },
    {
        $project: {
            _id: 0,
            tipe_kamar: "$_id",
            rata_rata_bintang: { $round: ["$rata_rata", 2] },
            jumlah_ulasan: 1
        }
    },
    { $sort: { rata_rata_bintang: -1 } }
]);

// A4: Lima tamu dengan total pengeluaran terbesar
jalankan("A4", "Lima tamu dengan pengeluaran terbesar", "pemesanan", [
    { $match: { "pembayaran.status_pembayaran": "berhasil" } },
    {
        $group: {
            _id: "$id_tamu",
            total_pengeluaran: { $sum: "$total_harga" },
            jumlah_pemesanan: { $sum: 1 }
        }
    },
    { $sort: { total_pengeluaran: -1 } },
    { $limit: 5 },
    {
        $lookup: {
            from: "tamu",
            localField: "_id",
            foreignField: "_id",
            as: "tamu"
        }
    },
    { $unwind: "$tamu" },
    {
        $project: {
            _id: 0,
            id_tamu: "$_id",
            nama_tamu: { $ifNull: ["$tamu.nama", "$tamu.nama_lengkap"] },
            total_pengeluaran: 1,
            jumlah_pemesanan: 1
        }
    }
]);

// A5: Metode pembayaran paling sering dipakai dan tingkat keberhasilannya
jalankan("A5", "Metode pembayaran dan tingkat keberhasilan", "pemesanan", [
    { $match: { "pembayaran.metode_pembayaran": { $ne: null } } },
    {
        $group: {
            _id: "$pembayaran.metode_pembayaran",
            total_transaksi: { $sum: 1 },
            berhasil: {
                $sum: {
                    $cond: [{ $eq: ["$pembayaran.status_pembayaran", "berhasil"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            metode_pembayaran: "$_id",
            total_transaksi: 1,
            berhasil: 1,
            keberhasilan_persen: {
                $round: [
                    { $multiply: [{ $divide: ["$berhasil", "$total_transaksi"] }, 100] },
                    1
                ]
            }
        }
    },
    { $sort: { total_transaksi: -1 } }
]);

// A6: Persentase pemesanan yang dibatalkan setiap bulan
jalankan("A6", "Persentase pembatalan per bulan", "pemesanan", [
    { $match: { tanggal_pemesanan: { $type: "date" } } },
    {
        $group: {
            _id: {
                tahun: { $year: "$tanggal_pemesanan" },
                bulan: { $month: "$tanggal_pemesanan" }
            },
            total_pemesanan: { $sum: 1 },
            dibatalkan: {
                $sum: {
                    $cond: [{ $eq: ["$status_pemesanan", "dibatalkan"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            tahun: "$_id.tahun",
            bulan: "$_id.bulan",
            total_pemesanan: 1,
            dibatalkan: 1,
            persen_batal: {
                $round: [
                    { $multiply: [{ $divide: ["$dibatalkan", "$total_pemesanan"] }, 100] },
                    1
                ]
            }
        }
    },
    { $sort: { tahun: 1, bulan: 1 } }
]);