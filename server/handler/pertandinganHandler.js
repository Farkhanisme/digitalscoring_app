import jadwalServices from "../services/jadwalServices.js";
import pertandinganServices from "../services/pertandinganServices.js";
import scoringServices from "../services/scoringServices.js";

export const setupPertandinganHandlers = (io, socket) => {
  socket.on("joinGelanggang", (gelanggangId) => {
    const roomName = `gelanggang_${gelanggangId}`;

    if (socket.rooms.has(roomName)) {
      return; // Keluar, tidak perlu join lagi dan tidak perlu log
    }

    socket.rooms.forEach((room) => {
      if (room.startsWith("gelanggang_")) socket.leave(room);
    });

    socket.join(roomName);
    console.log(`[Socket] ${socket.id} masuk ke ${roomName}`);
  });

  const broadcastUpdate = async () => {
    // Gunakan setImmediate agar proses pengambilan data tidak menghambat aliran socket
    setImmediate(async () => {
      try {
        const dataTerbaru = await jadwalServices.findAll();
        io.to("gelanggang_0").emit("resJadwal", dataTerbaru);

        const rekap = await pertandinganServices.getRekapJuara();
        io.to("gelanggang_0").emit("resRekapJuara", rekap);

        // Kirim sinyal ke rekap detail (Daftar Pemenang)
        const detail = await pertandinganServices.getRekapJuaraDetail();
        io.to("gelanggang_0").emit("resRekapJuaraDetail", detail);
      } catch (err) {
        console.error("Broadcast Error:", err);
      }
    });
  };

  socket.on("aktivasiPertandingan", async (idPartai, gelanggangId) => {
    try {
      await pertandinganServices.aktivasiPertandingan(idPartai);

      const roomName = `gelanggang_${gelanggangId}`;
      console.log(`[Server] Partai ${idPartai} aktif. Mengirim ke ${roomName}`);

      // --- CEK PENGHUNI ROOM ---
      const socketsInRoom = await io.in(roomName).fetchSockets();
      console.log(`Jumlah device di ${roomName}: ${socketsInRoom.length}`);

      if (socketsInRoom.length === 0) {
        console.warn(
          `⚠️ Peringatan: Tidak ada user yang join di ${roomName}. Emit mungkin sia-sia.`,
        );
      }

      console.log(
        `[Socket] Mengirim update status AKTIF ke ${roomName} untuk partai ID: ${idPartai}`,
      );

      const partaiAktif = await scoringServices.findAktifPartai(gelanggangId);
      io.to(roomName).emit("res_aktif_partai", partaiAktif);

      io.to(roomName).emit("partaiStatusUpdated", {
        id: idPartai,
        status: "aktif",
      });

      const dataTerbaru = await jadwalServices.findAll();
      io.to("gelanggang_0").emit("resJadwal", dataTerbaru);
    } catch (err) {
      socket.emit("updateError", { message: "Gagal aktivasi" });
    }
  });

  socket.on("tentuPemenang", async (idPartai, pemenang, gelanggangId) => {
    try {
      // 1. Jalankan fungsi database
      await pertandinganServices.tentuPemenang(idPartai, pemenang);

      // 2. Definisikan Room dengan benar
      const roomName = `gelanggang_${gelanggangId}`;
      // console.log(
      //   `[Server] Partai ${idPartai} selesai. Pemenang: ${pemenang}. Mengirim ke ${roomName}`,
      // );

      // 3. Emit ke Juri di Gelanggang tersebut (WAJIB)
      const partaiAktif = await scoringServices.findAktifPartai(gelanggangId);
      io.to(roomName).emit("res_aktif_partai", partaiAktif);

      io.to(roomName).emit("partaiStatusUpdated", {
        id: idPartai,
        status: "selesai",
        pemenang: pemenang,
      });

      // 4. Update data global (untuk Admin/Monitor)
      const dataTerbaru = await jadwalServices.findAll();
      io.to("gelanggang_0").emit("resJadwal", dataTerbaru);
    } catch (err) {
      console.error("Error di tentuPemenang:", err);
      socket.emit("updateError", { message: "Gagal menentukan pemenang" });
    }
  });

  socket.on("getRekapJuara", () => {
    pertandinganServices
      .getRekapJuara()
      .then((items) => socket.emit("resRekapJuara", items))
      .catch((err) => console.error("Error fetching Juara"));
  });

  socket.on("getRekapJuaraDetail", async () => {
    try {
      const data = await pertandinganServices.getRekapJuaraDetail();
      socket.emit("resRekapJuaraDetail", data);
    } catch (err) {
      console.error(err);
    }
  });
};
