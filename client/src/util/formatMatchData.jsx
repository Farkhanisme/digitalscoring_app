/**
 * Utility untuk memformat data partai dari hasil BASE_PARTAI_QUERY
 * Menangani fallback pemenang partai sebelumnya, penulisan kapital, dan singkatan jenkel.
 */

export const formatMatchData = (jadwal) => {
  if (!jadwal) return null;

  // Helper internal untuk kapitalisasi
  const toUpper = (str) => (str ? str.toString().toUpperCase() : "");

  // Helper untuk format nama (Menangani atlet langsung, pemenang bracket, atau placeholder)
  const formatNama = (nama, pemenangLawan, noPartaiLawan) => {
    if (nama) return toUpper(nama);
    if (pemenangLawan) return toUpper(pemenangLawan);
    if (noPartaiLawan) return `PEMENANG PARTAI ${noPartaiLawan}`;
    return "BYE";
  };

  // Logika Penentuan ID Akhir
  const idMerahFinal = jadwal.sudut_merah || jadwal.pemenang_lawan_merah || "";
  const idBiruFinal = jadwal.sudut_biru || jadwal.pemenang_lawan_biru || "";

  // Logika Jenis Kelamin (PA/PI)
  const jenkelMentah = (
    jadwal.jenkel ||
    jadwal.jenkel_merah ||
    jadwal.jenkel_biru ||
    jadwal.jenkel_partai ||
    jadwal.jenkel_pemenang_lawan_merah ||
    jadwal.jenkel_pemenang_kelas_pemenang_lawan_biru ||
    ""
  ).toUpperCase();

  let jenkelFinal = jenkelMentah;
  if (jenkelMentah === "PUTRA") jenkelFinal = "PA";
  else if (jenkelMentah === "PUTRI") jenkelFinal = "PI";

  return {
    // Identitas Partai
    id: jadwal.id,
    noPartai: jadwal.no_partai,
    babak: jadwal.babak,
    gelanggang: jadwal.gelanggang,

    // Hasil Pertandingan
    pemenangId: jadwal.pemenang,
    isMerahWinner: !!(idMerahFinal && idMerahFinal === jadwal.pemenang),
    isBiruWinner: !!(idBiruFinal && idBiruFinal === jadwal.pemenang),

    // Data Sudut Merah
    merah: {
      id: idMerahFinal,
      nama: formatNama(
        jadwal.nama_merah,
        jadwal.nama_pemenang_lawan_merah,
        jadwal.partai_lawan_1,
      ),
      isPlaceholder: !jadwal.nama_merah && !!jadwal.partai_lawan_1, // Untuk styling italic di UI
      kontingen:
        jadwal.kontingen_merah || jadwal.kontingen_pemenang_lawan_merah || "",
      sekolah:
        jadwal.sekolah_merah || jadwal.sekolah_pemenang_lawan_merah || "",
    },

    // Data Sudut Biru
    biru: {
      id: idBiruFinal,
      nama: formatNama(
        jadwal.nama_biru,
        jadwal.nama_pemenang_lawan_biru,
        jadwal.partai_lawan_2,
      ),
      isPlaceholder: !jadwal.nama_biru && !!jadwal.partai_lawan_2,
      kontingen:
        jadwal.kontingen_biru || jadwal.kontingen_pemenang_lawan_biru || "",
      sekolah: jadwal.sekolah_biru || jadwal.sekolah_pemenang_lawan_biru || "",
    },

    // Info Kategori
    kelas:
      jadwal.kelas_merah ||
      jadwal.kelas_pemenang_lawan_merah ||
      jadwal.kelas_lawan_1_sudut_merah ||
      jadwal.kelas_biru ||
      jadwal.kelas_partai ||
      "",
    usia:
      jadwal.usia_merah ||
      jadwal.usia_pemenang_lawan_merah ||
      jadwal.usia_lawan_1_sudut_merah ||
      jadwal.usia_biru ||
      jadwal.usia_partai ||
      "",
    jenkel: jenkelFinal,
  };
};
