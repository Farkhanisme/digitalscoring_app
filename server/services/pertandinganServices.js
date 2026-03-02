import db from "../db/db.js";

const pertandinganServices = {
  // 1. UPDATE STATUS AKTIF (Optimasi: Pastikan index pada kolom id)
  aktivasiPertandingan: async (idPartai) => {
    const stmt = db.prepare(
      `UPDATE partai SET status = 'aktif' WHERE id = ?`
    );
    stmt.run(idPartai);
    return { id: idPartai, status: "aktif" };
  },

  // 2. TENTUKAN PEMENANG
  tentuPemenang: async (idPartai, pemenang) => {
    const stmt = db.prepare(
      `UPDATE partai SET pemenang = ?, status = 'selesai' WHERE id = ?`
    );
    const info = stmt.run(pemenang, idPartai);
    return { id: idPartai, changes: info.changes };
  },

  // 3. REKAP KLASEMEN (Optimasi Query: Gunakan Index & Kurangi Sub-query kompleks)
  getRekapJuara: async () => {
    const query = `
      SELECT 
        tipe, babak, pemenang, sudut_merah, sudut_biru,
        UPPER(TRIM(kontingen_pemenang)) as kontingen_pemenang,
        UPPER(TRIM(kont_merah)) as kont_merah,
        UPPER(TRIM(kont_biru)) as kont_biru,
        juara_num
      FROM (
        SELECT 'TANDING' as tipe, T.babak, T.pemenang, T.sudut_merah, T.sudut_biru,
               W.kontingen as kontingen_pemenang,
               COALESCE(P_M.kontingen, A_L1.kontingen) AS kont_merah,
               COALESCE(P_B.kontingen, A_L2.kontingen) AS kont_biru,
               NULL as juara_num
        FROM partai T
        LEFT JOIN peserta_tanding P_M ON T.sudut_merah = P_M.id
        LEFT JOIN peserta_tanding P_B ON T.sudut_biru = P_B.id
        LEFT JOIN partai P_L1 ON T.partai_lawan_1 = P_L1.no_partai
        LEFT JOIN partai P_L2 ON T.partai_lawan_2 = P_L2.no_partai
        LEFT JOIN peserta_tanding A_L1 ON P_L1.pemenang = A_L1.id
        LEFT JOIN peserta_tanding A_L2 ON P_L2.pemenang = A_L2.id
        LEFT JOIN peserta_tanding W ON T.pemenang = W.id
        WHERE T.status = 'selesai' AND T.babak IN ('Final', 'Semi Final')
        
        UNION ALL
        
        SELECT 'SENI', NULL, NULL, NULL, NULL, kontingen, NULL, NULL, CAST(Juara AS INTEGER)
        FROM peserta_seni WHERE Juara IN (1, 2, 3)
      )`;
    const stmt = db.prepare(query);
    const rows = stmt.all();
    const rekap = {};

    // Helper untuk inisialisasi objek kontingen
    const getInit = (k) =>
      rekap[k] ||
      (rekap[k] = { kontingen: k, emas: 0, perak: 0, perunggu: 0, total: 0 });

    for (const row of rows) {
      if (row.tipe === "SENI") {
        if (!row.kontingen_pemenang) continue;
        const k = getInit(row.kontingen_pemenang);
        if (row.juara_num === 1) k.emas++;
        else if (row.juara_num === 2) k.perak++;
        else if (row.juara_num === 3) k.perunggu++;
        k.total++;
      } else {
        const kWin = row.kontingen_pemenang;
        const kMerah = row.kont_merah;
        const kBiru = row.kont_biru;

        if (kWin) getInit(kWin);
        if (kMerah) getInit(kMerah);
        if (kBiru) getInit(kBiru);

        if (row.babak === "Final") {
          if (kWin) {
            rekap[kWin].emas++;
            rekap[kWin].total++;
          }
          const kLose = row.pemenang == row.sudut_merah ? kBiru : kMerah;
          if (kLose) {
            rekap[kLose].perak++;
            rekap[kLose].total++;
          }
        } else {
          const kLose = row.pemenang == row.sudut_merah ? kBiru : kMerah;
          if (kLose) {
            rekap[kLose].perunggu++;
            rekap[kLose].total++;
          }
        }
      }
    }

    return Object.values(rekap).sort(
      (a, b) => b.emas - a.emas || b.perak - a.perak || b.perunggu - a.perunggu
    );
  },

  // 4. DETAIL JUARA PER KELAS
  getRekapJuaraDetail: async () => {
    const query = `
      SELECT 'TANDING' as tipe, T.babak, T.pemenang, T.sudut_merah,
             COALESCE(T.k_usia, P_M.k_usia, A_L1.k_usia) AS k_usia,
             COALESCE(T.kelas, P_M.kelas, A_L1.kelas) AS kelas,
             COALESCE(T.jenkel, P_M.jenkel, A_L1.jenkel) AS jenkel,
             COALESCE(P_M.nama_atlet, A_L1.nama_atlet) AS nama_merah,
             COALESCE(P_M.kontingen, A_L1.kontingen) AS kont_merah,
             COALESCE(P_M.sekolah, A_L1.sekolah) AS sekolah_merah,
             COALESCE(P_B.nama_atlet, A_L2.nama_atlet) AS nama_biru,
             COALESCE(P_B.kontingen, A_L2.kontingen) AS kont_biru,
             COALESCE(P_B.sekolah, A_L2.sekolah) AS sekolah_biru,
             W.nama_atlet AS nama_pemenang, W.kontingen AS kont_pemenang, W.sekolah AS sek_pemenang,
             NULL as Juara
      FROM partai T
      LEFT JOIN peserta_tanding P_M ON T.sudut_merah = P_M.id
      LEFT JOIN peserta_tanding P_B ON T.sudut_biru = P_B.id
      LEFT JOIN partai P_L1 ON T.partai_lawan_1 = P_L1.no_partai
      LEFT JOIN partai P_L2 ON T.partai_lawan_2 = P_L2.no_partai
      LEFT JOIN peserta_tanding A_L1 ON P_L1.pemenang = A_L1.id
      LEFT JOIN peserta_tanding A_L2 ON P_L2.pemenang = A_L2.id
      LEFT JOIN peserta_tanding W ON T.pemenang = W.id
      WHERE T.status = 'selesai' AND T.babak IN ('Final', 'Semi Final')

      UNION ALL

      SELECT 'SENI', NULL, NULL, NULL, k_usia, 'SENI', jenkel, 
             NULL, NULL, NULL, NULL, NULL, NULL, nama_atlet, kontingen, sekolah, Juara
      FROM peserta_seni WHERE Juara IN (1,2,3)
    `;
    const stmt = db.prepare(query);
    const rows = stmt.all();
    const rekapTanding = {};
    const rekapSeni = {};
    const urutanUsia = { "USIA DINI": 1, "PRA REMAJA": 2, REMAJA: 3 };

    rows.forEach((row) => {
      const jenkelClean =
        (row.jenkel || "").toUpperCase().startsWith("L") ||
        (row.jenkel || "").toUpperCase().startsWith("PUTRA")
          ? "Putra"
          : "Putri";
      const key =
        `${row.tipe}-${row.k_usia}-${row.kelas}-${jenkelClean}`.toUpperCase();
      const targetMap = row.tipe === "TANDING" ? rekapTanding : rekapSeni;

      if (!targetMap[key]) {
        targetMap[key] = {
          k_usia: row.k_usia,
          kelas: row.kelas,
          jenkel: jenkelClean,
          juara1: null,
          juara2: null,
          juara3: [],
        };
      }

      const ref = targetMap[key];
      const atletInfo = {
        nama: row.nama_pemenang,
        kontingen: row.kont_pemenang,
        sekolah: row.sek_pemenang,
      };

      if (row.tipe === "SENI") {
        if (row.Juara == 1) ref.juara1 = atletInfo;
        else if (row.Juara == 2) ref.juara2 = atletInfo;
        else ref.juara3.push(atletInfo);
      } else {
        const merah = {
          nama: row.nama_merah,
          kontingen: row.kont_merah,
          sekolah: row.sekolah_merah,
        };
        const biru = {
          nama: row.nama_biru,
          kontingen: row.kont_biru,
          sekolah: row.sekolah_biru,
        };

        if (row.babak === "Final") {
          ref.juara1 = atletInfo;
          ref.juara2 = row.nama_pemenang === row.nama_merah ? biru : merah;
        } else {
          const kalah = row.nama_pemenang === row.nama_merah ? biru : merah;
          if (kalah.nama && !ref.juara3.some((x) => x.nama === kalah.nama))
            ref.juara3.push(kalah);
        }
      }
    });

    const sortFn = (a, b) =>
      (urutanUsia[a.k_usia] || 9) - (urutanUsia[b.k_usia] || 9) ||
      a.jenkel.localeCompare(b.jenkel);

    return {
      tanding: Object.values(rekapTanding).sort(sortFn),
      seni: Object.values(rekapSeni).sort(sortFn),
    };
  },
};

export default pertandinganServices;
