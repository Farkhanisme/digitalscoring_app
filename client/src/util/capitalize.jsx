export const hurufKapital = (str) => {
  // 💡 PERBAIKAN: Pengecekan keamanan (Null/Undefined/Type Check)
  // Memastikan str ada (bukan null/undefined) DAN bertipe string.
  if (typeof str !== "string" || str === null || str === undefined) {
    return ""; // Kembalikan string kosong agar aplikasi tidak crash
  }

  // Jika str adalah string kosong, langsung kembalikan string kosong
  if (str.length === 0) {
    return "";
  }

  // Logika kapitalisasi yang asli
  return str
    .split(" ")
    .map((word) => {
      // Pastikan word memiliki panjang sebelum memanggil charAt(0)
      if (word.length === 0) {
        return "";
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
};
