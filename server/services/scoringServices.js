import db from "../db/db.js";

const BASE_QUERY = `
    SELECT
        T.*,
        -- Atribut dari tabel PARTAI (Definisi Jadwal)
        T.k_usia AS usia_partai,
        T.kelas AS kelas_partai,
        T.jenkel AS jenkel_partai,

        -- ID pemenang partai lawan
        P_L1.pemenang AS pemenang_lawan_merah,
        P_L2.pemenang AS pemenang_lawan_biru,

        -- Data Lengkap Atlet Sudut MERAH (Dari Tabel Peserta)
        P_M.nama_atlet AS nama_merah, 
        P_M.kontingen AS kontingen_merah, 
        P_M.sekolah AS sekolah_merah,
        P_M.jenkel AS jenkel_merah,
        P_M.kelas AS kelas_merah,
        P_M.k_usia AS usia_merah,
        
        -- Data Lengkap Atlet Sudut BIRU (Dari Tabel Peserta)
        P_B.nama_atlet AS nama_biru, 
        P_B.kontingen AS kontingen_biru, 
        P_B.sekolah AS sekolah_biru,
        P_B.jenkel AS jenkel_biru,
        P_B.kelas AS kelas_biru,
        P_B.k_usia AS usia_biru,

        -- Data Pemenang dari Partai Lawan (Progressive Bracket)
        A_L1.nama_atlet AS nama_pemenang_lawan_merah,
        A_L1.kontingen AS kontingen_pemenang_lawan_merah,
        A_L1.k_usia AS usia_pemenang_lawan_merah,
        A_L2.nama_atlet AS nama_pemenang_lawan_biru,
        A_L2.kontingen AS kontingen_pemenang_lawan_biru,
        A_L2.k_usia AS usia_pemenang_lawan_biru
    FROM partai T
    LEFT JOIN peserta_tanding P_M ON T.sudut_merah = P_M.id
    LEFT JOIN peserta_tanding P_B ON T.sudut_biru = P_B.id
    -- Join ke partai sebelumnya untuk mencari siapa pemenangnya
    LEFT JOIN partai P_L1 ON T.partai_lawan_1 = P_L1.no_partai
    LEFT JOIN partai P_L2 ON T.partai_lawan_2 = P_L2.no_partai
    -- Join ke tabel peserta untuk mengambil detail identitas atlet pemenang tersebut
    LEFT JOIN peserta_tanding A_L1 ON P_L1.pemenang = A_L1.id
    LEFT JOIN peserta_tanding A_L2 ON P_L2.pemenang = A_L2.id
`;

const scoringServices = {
  findAktifPartai: async (gelanggangId) => {
    const stmt = db.prepare(
      `${BASE_QUERY} WHERE T.status = 'aktif' AND T.gelanggang = ? LIMIT 1`,
    );
    try {
      const row = stmt.get(gelanggangId);
      console.log(
        `[Database] Mencari partai aktif GLG: ${gelanggangId} ->`,
        row ? "Ditemukan" : "Tidak Ada",
      );
      return row || null;
    } catch (error) {
      throw error;
    }
  },
};

export default scoringServices;
