import db from "../db/db.js";

const drawingService = {
  // 1. OPTIMASI READ ALL: Gunakan Query yang lebih ringkas dan hindari beban CASE yang berlebihan
  findAll: async () => {
    // Menggunakan konstanta untuk pengurutan usia agar lebih cepat diproses DB
    const query = `
        SELECT P.*, T.no_partai
        FROM peserta_tanding P 
        LEFT JOIN partai T ON P.id = T.sudut_merah OR P.id = T.sudut_biru 
        WHERE P.urut IS NOT NULL 
        ORDER BY
          CASE UPPER(P.k_usia)
            WHEN 'USIA DINI' THEN 1
            WHEN 'PRA REMAJA' THEN 2
            WHEN 'REMAJA' THEN 3
            ELSE 4
          END,
          P.urut,
          (P.kelas = 'Under A') DESC, -- Trik Boolean: True (1) akan di atas False (0)
          P.kelas ASC,
          P.jenkel ASC,
          T.no_partai ASC`;
    const stmt = db.prepare(query);
    const rows = stmt.all();
    return rows;
  },

  category: async () => {
    const stmt = db.prepare(
      "SELECT DISTINCT kelas FROM peserta_tanding ORDER BY kelas ASC"
    );
    const rows = stmt.all();
    return rows;
  },

  // 2. OPTIMASI getAtlet: Mengurangi manipulasi array di JavaScript
  getAtlet: async (kusia, jenkel, kelas) => {
    const query =
      "SELECT * FROM peserta_tanding WHERE LOWER(k_usia) = ? AND LOWER(jenkel) = ? AND LOWER(kelas) = ? ORDER BY nama_atlet ASC";

    const stmt = db.prepare(query);
    const rows = stmt.all(
      kusia.toLowerCase(),
      jenkel.toLowerCase(),
      kelas.toLowerCase()
    );

    // Langsung push tanpa logika IF-Else yang berbelit jika hanya butuh BYE untuk single player
    if (rows.length === 1) {
      rows.push({
        id: "BYE",
        nama_atlet: "BYE",
        k_usia: kusia,
        jenkel: jenkel,
        kelas: kelas,
      });
    }
    return rows;
  },

  findCategory: async (kusia, jenkel) => {
    const stmt = db.prepare(
      "SELECT DISTINCT kelas FROM peserta_tanding WHERE LOWER(k_usia) = ? AND LOWER(jenkel) = ? ORDER BY kelas ASC"
    );
    const rows = stmt.all(kusia.toLowerCase(), jenkel.toLowerCase());
    return rows;
  },

  updateStatus: async (id, status) => {
    const stmt = db.prepare(
      "UPDATE peserta_tanding SET status = ? WHERE id = ?"
    );
    stmt.run(status, id);
    return { id, status };
  },

  // 3. OPTIMASI updateUrutanBagan: Menggunakan Transaction yang lebih cepat dan aman
  updateUrutanBagan: async (updates) => {
    if (!updates || updates.length === 0) return 0;

    const stmt = db.prepare(
      "UPDATE peserta_tanding SET urut = ? WHERE id = ?"
    );
    const transaction = db.transaction((rows) => {
      for (const item of rows) {
        stmt.run(item.urutan, item.id);
      }
    });

    transaction(updates);
    return updates.length;
  },

  delete: async (id) => {
    const stmt = db.prepare(
      "DELETE FROM peserta_tanding WHERE id = ?"
    );
    stmt.run(id);
    return id;
  },
};

export default drawingService;
