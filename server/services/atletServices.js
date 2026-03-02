import db from "../db/db.js";

const ALLOWED_UPDATE_FIELDS_TANDING = new Set([
  "kontingen",
  "nama_atlet",
  "jenkel",
  "pelatih",
  "no_pelatih",
  "nik",
  "ttl",
  "k_usia",
  "kelas",
  "sekolah",
  "urut",
  "status",
]);

const ALLOWED_UPDATE_FIELDS_SENI = new Set([
  "kontingen",
  "nama_atlet",
  "jenkel",
  "pelatih",
  "no_pelatih",
  "nik",
  "ttl",
  "k_usia",
  "sekolah",
  "urut",
  "status",
  "gelanggang",
  "Juara",
]);

const atletServices = {
  // 1. OPTIMASI: Gunakan SELECT kolom spesifik daripada * jika memungkinkan untuk kecepatan memori
  getAtletTanding: async () => {
    const stmt = db.prepare(`SELECT * FROM peserta_tanding`);
    const rows = stmt.all();
    return rows;
  },

  getAtletSeni: async () => {
    const stmt = db.prepare(`SELECT * FROM peserta_seni`);
    const rows = stmt.all();
    return rows;
  },

  getAllKontingen: async () => {
    const query = `
        SELECT kontingen FROM peserta_tanding
        UNION
        SELECT kontingen FROM peserta_seni
        ORDER BY kontingen ASC
    `;
    const stmt = db.prepare(query);
    const rows = stmt.all();
    return rows.map((row) => row.kontingen);
  },

  // 2. OPTIMASI: Keamanan & Kecepatan Pencarian
  getAllAtlets: async (kontingenName = "") => {
    const hasFilter = kontingenName.trim() !== "";
    const param = hasFilter ? `%${kontingenName.toLowerCase()}%` : null;

    // Query Tanding
    const tandingQuery = `
    SELECT id, kontingen, nama_atlet, jenkel, pelatih, no_pelatih, nik, ttl, k_usia, kelas, sekolah, 'Tanding' AS kategori,
    1 AS kategori_priority, -- Tanding diberi prioritas 1
    CASE 
      WHEN LOWER(k_usia) LIKE '%dini%' THEN 0
      WHEN LOWER(k_usia) LIKE '%pra remaja%' THEN 1
      WHEN LOWER(k_usia) LIKE '%remaja%' THEN 2
      ELSE 3
    END AS usia_priority,
    CASE 
      WHEN LOWER(kelas) = 'under a' THEN 0 
      ELSE 1 
    END AS kelas_priority
    FROM peserta_tanding
    ${hasFilter ? "WHERE LOWER(kontingen) LIKE ?" : ""}
  `;

    // Query Seni
    const seniQuery = `
    SELECT id, kontingen, nama_atlet, jenkel, pelatih, no_pelatih, nik, ttl, k_usia, NULL AS kelas, sekolah, 'Seni' AS kategori,
    0 AS kategori_priority, -- Seni diberi prioritas 0 (tampil lebih dulu)
    CASE 
      WHEN LOWER(k_usia) LIKE '%dini%' THEN 0
      WHEN LOWER(k_usia) LIKE '%pra remaja%' THEN 1
      WHEN LOWER(k_usia) LIKE '%remaja%' THEN 2
      ELSE 3
    END AS usia_priority,
    2 AS kelas_priority
    FROM peserta_seni
    ${hasFilter ? "WHERE LOWER(kontingen) LIKE ?" : ""}
  `;

    /**
     * LOGIKA ORDER BY:
     * 1. kontingen         : Mengelompokkan per tim.
     * 2. kategori_priority  : Seni (0) tampil sebelum Tanding (1).
     * 3. usia_priority      : Dini -> Pra Remaja -> Remaja.
     * 4. kelas_priority     : Under A (0) selalu di atas kelas lain.
     * 5. kelas              : Urutan A, B, C, dst.
     * 6. jenkel             : Putra dulu baru Putri (Asumsi ASC jika data "Putra/Putri").
     * 7. nama_atlet         : Alfabet nama.
     */
    const combinedQuery = `
    ${tandingQuery} 
    UNION ALL 
    ${seniQuery} 
    ORDER BY 
      kontingen ASC, 
      kategori_priority ASC, 
      usia_priority ASC, 
      kelas_priority ASC, 
      kelas ASC, 
      jenkel ASC, 
      nama_atlet ASC
  `;

    const params = hasFilter ? [param, param] : [];

    const stmt = db.prepare(combinedQuery);
    const rows = stmt.all(...params);
    return rows;
  },

  // 3. OPTIMASI: Input & Langsung Return (Efisiensi Kode)
  inputTanding: async (data) => {
    const sql =
      "INSERT INTO peserta_tanding (kontingen, nama_atlet, jenkel, pelatih, no_pelatih, nik, ttl, k_usia, kelas, sekolah) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    const params = [
      data.kontingen,
      data.nama,
      data.jenkel,
      data.namaPelatih,
      data.noPelatih,
      data.nik,
      data.ttl,
      data.kusia,
      data.kelas,
      data.sekolah || "",
    ];

    const stmt = db.prepare(sql);
    const info = stmt.run(...params);

    return {
      id: info.lastInsertRowid,
      ...data,
      nama_atlet: data.nama,
      pelatih: data.namaPelatih,
      no_pelatih: data.noPelatih,
      k_usia: data.kusia,
      sekolah: data.sekolah || "",
    };
  },

  inputSeni: async (data) => {
    const sql =
      "INSERT INTO peserta_seni (kontingen, nama_atlet, jenkel, pelatih, no_pelatih, nik, ttl, k_usia, sekolah) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    const params = [
      data.kontingen,
      data.nama,
      data.jenkel,
      data.namaPelatih,
      data.noPelatih,
      data.nik,
      data.ttl,
      data.kusia,
      data.sekolah || "",
    ];

    const stmt = db.prepare(sql);
    const info = stmt.run(...params);

    return {
      id: info.lastInsertRowid,
      ...data,
      nama_atlet: data.nama,
      pelatih: data.namaPelatih,
      no_pelatih: data.noPelatih,
      k_usia: data.kusia,
      sekolah: data.sekolah || "",
    };
  },

  // 4. OPTIMASI: Edit dengan Whitelisting (Keamanan)
  editAtletTanding: async (id, dataField, newValue) => {
    if (!ALLOWED_UPDATE_FIELDS_TANDING.has(dataField)) {
      throw new Error("Field update tidak diizinkan");
    }
    const updateSql = `UPDATE peserta_tanding SET ${dataField} = ? WHERE id = ?`;
    const updateStmt = db.prepare(updateSql);
    updateStmt.run(newValue, id);

    const selectStmt = db.prepare(
      `SELECT * FROM peserta_tanding WHERE id = ?`
    );
    const row = selectStmt.get(id);
    return row;
  },

  editAtletSeni: async (id, dataField, newValue) => {
    if (!ALLOWED_UPDATE_FIELDS_SENI.has(dataField)) {
      throw new Error("Field update tidak diizinkan");
    }
    const updateSql = `UPDATE peserta_seni SET ${dataField} = ? WHERE id = ?`;
    const updateStmt = db.prepare(updateSql);
    updateStmt.run(newValue, id);

    const selectStmt = db.prepare(`SELECT * FROM peserta_seni WHERE id = ?`);
    const row = selectStmt.get(id);
    return row;
  },

  deleteAtletTanding: async (id) => {
    const stmt = db.prepare(
      `DELETE FROM peserta_tanding WHERE id = ?`
    );
    const info = stmt.run(id);
    return { id, changes: info.changes };
  },

  deleteAtletSeni: async (id) => {
    const stmt = db.prepare(`DELETE FROM peserta_seni WHERE id = ?`);
    const info = stmt.run(id);
    return { id, changes: info.changes };
  },
};

export default atletServices;
