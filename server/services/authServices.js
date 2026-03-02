import db from "../db/db.js"; // Sesuaikan path jika perlu, asumsikan db diekspor sebagai default

const authServices = {
  /**
   * Mencari user berdasarkan username dan memverifikasi password (jika di-hash).
   * @param {string} eventname
   * @param {string} authentication
   * @returns {Promise<Object | null>} Mengembalikan data user atau null jika tidak ditemukan/authentication salah.
   */
  findUserAndVerify: async (eventname, authentication) => {
    // Mengambil user berdasarkan eventname
    const sql = `SELECT id, eventname, authentication FROM event WHERE eventname = ?`;
    const stmt = db.prepare(sql);
    const row = stmt.get(eventname);

    if (!row) {
      // User tidak ditemukan
      return null;
    }

    // 💡 Catatan Keamanan: Gunakan bcrypt.compare(password, row.password) di sini
    // Contoh Sederhana (TIDAK AMAN, hanya untuk simulasi):
    if (row.authentication === authentication) {
      // Kredensial valid
      // Destructuring untuk menghapus password dari objek sebelum dikirim
      const { authentication: _, ...userData } = row;
      return userData;
    } else {
      // Password salah
      return null;
    }
  },

  // ... (Fungsi services lainnya)
};

// 💡 Menggunakan sintaks 'export default' untuk ES Module
export default authServices;
