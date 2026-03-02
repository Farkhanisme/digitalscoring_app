import db from "../db/db.js";

const ALLOWED_UPDATE_FIELDS_PARTAI = new Set([
  "no_partai",
  "babak",
  "sudut_merah",
  "sudut_biru",
  "partai_lawan_1",
  "partai_lawan_2",
  "k_usia",
  "kelas",
  "jenkel",
  "gelanggang",
  "status",
  "pemenang",
]);

// Ekstrak Query Utama (Base Query) untuk efisiensi pemeliharaan dan parsing DB
// const BASE_PARTAI_QUERY = `
//     SELECT
//         T.*,
//         T.k_usia AS usia_partai,
//         T.kelas AS kelas_partai,
//         P_M.nama_atlet AS nama_merah, P_M.kontingen AS kontingen_merah, P_M.sekolah AS sekolah_merah,
//         P_M.kelas AS kelas_merah, P_M.k_usia AS usia_merah, P_M.jenkel AS jenkel_merah,
//         P_B.nama_atlet AS nama_biru, P_B.kontingen AS kontingen_biru, P_B.sekolah AS sekolah_biru,
//         P_B.kelas AS kelas_biru, P_B.k_usia AS usia_biru, P_B.jenkel AS jenkel_biru,
//         P_L1.pemenang AS id_pemenang_lawan_merah,
//         P_L2.pemenang AS id_pemenang_lawan_biru,
//         A_L1.nama_atlet AS nama_pemenang_lawan_merah, A_L1.kontingen AS kontingen_pemenang_lawan_merah,
//         A_L1.sekolah AS sekolah_pemenang_lawan_merah, A_L1.kelas AS kelas_pemenang_lawan_merah,
//         A_L1.k_usia AS usia_pemenang_lawan_merah, A_L1.jenkel AS jenkel_pemenang_lawan_merah,
//         A_L2.nama_atlet AS nama_pemenang_lawan_biru, A_L2.kontingen AS kontingen_pemenang_lawan_biru,
//         A_L2.sekolah AS sekolah_pemenang_lawan_biru, A_L2.kelas AS kelas_pemenang_lawan_biru,
//         A_L2.k_usia AS usia_pemenang_lawan_biru, A_L2.jenkel AS jenkel_pemenang_lawan_biru
//     FROM partai T
//     LEFT JOIN peserta_tanding P_M ON T.sudut_merah = P_M.id
//     LEFT JOIN peserta_tanding P_B ON T.sudut_biru = P_B.id
//     LEFT JOIN partai P_L1 ON T.partai_lawan_1 = P_L1.no_partai
//     LEFT JOIN partai P_L2 ON T.partai_lawan_2 = P_L2.no_partai
//     LEFT JOIN peserta_tanding A_L1 ON P_L1.pemenang = A_L1.id
//     LEFT JOIN peserta_tanding A_L2 ON P_L2.pemenang = A_L2.id
// `;

const BASE_PARTAI_QUERY = `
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

const jadwalServices = {
  // Gunakan template query yang sama untuk findAll dan findJadwal
  findAll: async () => {
    const stmt = db.prepare(
      `${BASE_PARTAI_QUERY} ORDER BY T.no_partai`
    );
    const rows = stmt.all();
    return rows;
  },

  findJadwal: async () => {
    const stmt = db.prepare(
      `${BASE_PARTAI_QUERY} WHERE T.gelanggang IS NOT NULL ORDER BY T.no_partai`
    );
    const rows = stmt.all();
    return rows;
  },

  findJadwalSeni: async () => {
    // Optimasi ORDER BY dengan angka statis (lebih cepat dari parsing string berulang)
    const stmt = db.prepare(
      `SELECT * FROM peserta_seni 
         ORDER BY 
            CASE UPPER(k_usia) 
              WHEN 'USIA DINI' THEN 1 
              WHEN 'PRA REMAJA' THEN 2 
              WHEN 'REMAJA' THEN 3 
              ELSE 4 
            END, jenkel, urut`,
    );
    const rows = stmt.all();
    return rows;
  },

  partaiSaatini: async () => {
    const stmt = db.prepare(`SELECT * FROM partai`);
    const rows = stmt.all();
    return rows;
  },

  totalPartaiSaatIni: async () => {
    // MAX(no_partai) biasanya cepat, tapi COUNT(*) atau ID terakhir juga bisa digunakan
    const stmt = db.prepare(
      "SELECT MAX(no_partai) AS no_partai FROM partai"
    );
    const row = stmt.get();
    return row?.no_partai || 0;
  },

  inputJadwal: async (data) => {
    const insertStmt = db.prepare(
      "INSERT INTO partai (no_partai, babak, sudut_merah, sudut_biru, partai_lawan_1, partai_lawan_2) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const info = insertStmt.run(
      data.noPartai,
      data.babak,
      data.sudutMerah,
      data.sudutBiru,
      data.partaiLawan1,
      data.partaiLawan2
    );

    const selectStmt = db.prepare(
      `${BASE_PARTAI_QUERY} WHERE T.id = ?`
    );
    const row = selectStmt.get(info.lastInsertRowid);
    return row;
  },

  editJadwal: async (id, dataField, newValue) => {
    // Pencegahan SQL Injection sederhana dengan whitelist kolom (Opsional tapi disarankan)
    if (!ALLOWED_UPDATE_FIELDS_PARTAI.has(dataField)) {
      throw new Error("Field update tidak diizinkan");
    }
    const updateSql = `UPDATE partai SET ${dataField} = ? WHERE id = ?`;
    const updateStmt = db.prepare(updateSql);
    updateStmt.run(newValue, id);

    const selectStmt = db.prepare(
      `${BASE_PARTAI_QUERY} WHERE T.id = ?`
    );
    const row = selectStmt.get(id);
    return row;
  },

  editGelanggang: async (k_usia, gelanggang) => {
    // Menggunakan EXISTS atau JOIN sering lebih cepat daripada IN (Subquery)
    const stmt = db.prepare(
      `UPDATE partai SET gelanggang = ? 
         WHERE k_usia = ? 
         OR sudut_merah IN (SELECT id FROM peserta_tanding WHERE k_usia = ?)`
    );
    const info = stmt.run(gelanggang, k_usia, k_usia);
    return { changes: info.changes, message: "Batch update berhasil" };
  },

  editGelanggangByPartai: async (p_satu, p_dua, gelanggang) => {
    const p_min = Math.min(p_satu, p_dua);
    const p_max = Math.max(p_satu, p_dua);
    // CAST di SQLite bisa mahal, jika no_partai sudah integer, hilangkan CAST
    const stmt = db.prepare(
      `UPDATE partai SET gelanggang = ? 
         WHERE no_partai BETWEEN ? AND ?`
    );
    const info = stmt.run(gelanggang, p_min, p_max);
    return { changes: info.changes };
  },

  editGelanggangSeni: async (k_usia, gelanggang) => {
    const stmt = db.prepare(
      "UPDATE peserta_seni SET gelanggang = ? WHERE k_usia = ?"
    );
    const info = stmt.run(gelanggang, k_usia);
    return { changes: info.changes, message: "Batch update berhasil" };
  },
};

export default jadwalServices;
