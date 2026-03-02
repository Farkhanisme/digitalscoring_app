import jadwalServices from "../services/jadwalServices.js";

export const setupJadwalHandlers = (io, socket) => {
  socket.on("getJadwal", async () => {
    jadwalServices
      .findAll()
      .then((items) => socket.emit("resJadwal", items))
      .catch((err) => console.error("Error fetching Jadwal"));
  });

  socket.on("getJadwalPert", () => {
    jadwalServices
      .findJadwal()
      .then((items) => socket.emit("resJadwalPert", items))
      .catch((err) => console.error("Error fetching Jadwal"));
  });

  socket.on("getJadwalSeni", () => {
    jadwalServices
      .findJadwalSeni()
      .then((items) => socket.emit("resJadwalSeni", items))
      .catch((err) => console.error("Error fetching Jadwal Seni:", err));
  });

  socket.on("partaiSaatIni", () => {
    jadwalServices
      .partaiSaatini()
      .then((items) => socket.emit("partaiSaatIniRes", items))
      .catch((err) => console.error("Error fetching Partai Saat Ini"));
  });
  socket.on("totalPartaiSaatIni", () => {
    jadwalServices
      .totalPartaiSaatIni()
      .then((items) => socket.emit("totalPartaiSaatIniRes", items))
      .catch((err) => console.error("Error fetching Partai Saat Ini"));
  });

  // --- CREATE ---
  socket.on("inputJadwal", (data) => {
    jadwalServices
      .inputJadwal(data)
      .then((newItem) => io.emit("jadwalCreated", newItem)) // Broadcast ke SEMUA client
      .catch((err) => console.error("Error creating item:", err));
  });

  // Diharapkan jadwalServices.editJadwal sekarang me-resolve objek yang sudah diupdate
  socket.on("editJadwal", (id, dataField, newValue) => {
    jadwalServices
      .editJadwal(id, dataField, newValue)
      .then((updatedItem) => {
        // 💡 GANTI EVENT: Kirim event yang didedikasikan untuk pembaruan satu item
        // updatedItem sekarang adalah seluruh objek partai (setelah perbaikan di Service)
        io.emit("jadwalUpdated", updatedItem);

        // PENTING: Panggil getJadwalPert/getJadwal jika Anda mengubah kriteria filter (mis. k_usia, kelas)
        // Jika hanya status, 'jadwalUpdated' sudah cukup.
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        // Kirim feedback error hanya ke klien yang membuat permintaan (opsional)
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });

  socket.on("editGelanggang", (k_usia, gelanggang) => {
    jadwalServices
      .editGelanggang(k_usia, gelanggang)
      .then(() => {
        // Hanya kirim satu item yang berubah ke semua klien
        // Klien akan mencari item ini di state mereka dan menggantikannya
        io.emit("jadwalGelanggangUpdated");
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        // Kirim feedback error hanya ke klien yang membuat permintaan (opsional)
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });

  socket.on("editGelanggangByPartai", (p_satu, p_dua, gelanggang) => {
    jadwalServices
      .editGelanggangByPartai(p_satu, p_dua, gelanggang)
      .then(() => {
        // Hanya kirim satu item yang berubah ke semua klien
        // Klien akan mencari item ini di state mereka dan menggantikannya
        io.emit("jadwalGelanggangUpdated");
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        // Kirim feedback error hanya ke klien yang membuat permintaan (opsional)
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });

  socket.on("editGelanggangSeni", (k_usia, gelanggang) => {
    jadwalServices
      .editGelanggangSeni(k_usia, gelanggang)
      .then(() => {
        // Hanya kirim satu item yang berubah ke semua klien
        // Klien akan mencari item ini di state mereka dan menggantikannya
        io.emit("jadwalGelanggangUpdated");
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        // Kirim feedback error hanya ke klien yang membuat permintaan (opsional)
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });
};
