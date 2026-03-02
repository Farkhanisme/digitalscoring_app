import { setupAtletHandlers } from "./handler/atletHandler.js";
import { setupAuthHandlers } from "./handler/authHandler.js";
import { setupDrawingHandlers } from "./handler/drawingHandler.js";
import { setupJadwalHandlers } from "./handler/jadwalHandler.js";
import { setupPertandinganHandlers } from "./handler/pertandinganHandler.js";
import { setupScoringHandlers } from "./handler/scoringHandler.js";

export const initializeSocket = (io) => {
  const connectionLogs = [];
  const MAX_CONNECTION_LOGS = 100;

  // Pastikan fungsi menerima objek socket dengan benar
  const logTable = (status, socketObj) => {
    // Validasi: Jika socketObj tidak ada, gunakan nilai default
    const sId = socketObj?.id ? socketObj.id.substring(0, 5) : "?????";

    connectionLogs.push({
      Waktu: new Date().toLocaleTimeString("id-ID"),
      Status: status,
      SocketID: sId,
      Role: socketObj?.role || "-",
      Glg: socketObj?.gelanggang || "-",
      Judge: socketObj?.judgeId || "-",
    });

    if (connectionLogs.length > MAX_CONNECTION_LOGS) {
      connectionLogs.shift();
    }

    // Gunakan try-catch agar console.table tidak membuat app crash jika data aneh
    try {
      console.clear();
      console.log("=== MONITORING KONEKSI PAGAR NUSA ===");
      console.table(connectionLogs.slice(-10));
    } catch (e) {
      console.log("Gagal merender tabel log");
    }
  };

  io.on("connection", (socket) => {
    // Log saat pertama kali koneksi (Role masih kosong)
    const auth = socket.handshake.auth;
    socket.role = auth.role || "-";
    socket.gelanggang = auth.gelanggang || "-";
    socket.judgeId = auth.judgeId || "-";

    logTable("Terhubung", socket);

    // Menangkap identitas dari Frontend (RoleSelector)
    socket.on("set_identity", (data) => {
      socket.role = data.role;
      socket.gelanggang = data.gelanggang;
      socket.judgeId = data.judgeId;

      logTable("Identified", socket);
    });

    // Panggil handler lainnya
    setupDrawingHandlers(io, socket);
    setupJadwalHandlers(io, socket);
    setupPertandinganHandlers(io, socket);
    setupAtletHandlers(io, socket);
    setupAuthHandlers(io, socket);
    setupScoringHandlers(io, socket);

    socket.on("disconnect", (reason) => {
      logTable(`Putus (${reason})`, socket);
    });
  });
};
