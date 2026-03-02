import atletServices from "../services/atletServices.js";

export const setupAtletHandlers = (io, socket) => {
  socket.on("initialRequestTanding", () => {
    // Event baru yang dipanggil client untuk meminta data awal
    atletServices
      .getAtletTanding()
      .then((items) => socket.emit("initialDataTanding", items)) // Kirim hanya ke socket yang meminta
      .catch((err) => console.error("Error fetching initial data:", err));
  });

  socket.on("initialRequestSeni", () => {
    atletServices
      .getAtletSeni()
      .then((items) => socket.emit("initialDataSeni", items))
      .catch((err) => console.error("Error fetching initial data:", err));
  });

  socket.on("getKontingen", async () => {
    try {
      const data = await atletServices.getAllKontingen();

      // Kirim data kembali ke client
      socket.emit("resKontingen", { success: true, data });
      // console.log(`[Socket] Data kontingen unik dikirim: ${data.length} item.`);
    } catch (error) {
      console.error(
        "[Socket Error] Gagal mengambil kontingen unik:",
        error.message
      );
      socket.emit("resKontingen", {
        success: false,
        message: error.message,
      });
    }
  });

  socket.on("getAllAtlets", async ({ kontingenSearch = "" }) => {
    try {
      // Memanggil fungsi baru yang sudah menggabungkan data
      const data = await atletServices.getAllAtlets(kontingenSearch);

      // Mengirim data HANYA KEMBALI ke socket yang meminta
      socket.emit("resAllAtlet", { data });
    } catch (error) {
      console.error("Error fetching combined atlets:", error);
      socket.emit("error", "Gagal mengambil data atlet gabungan.");
    }
  });

  // --- CREATE ---
  socket.on("addAtletTanding", (data) => {
    atletServices
      .inputTanding(data)
      .then((newItem) => io.emit("newAtletTanding", newItem)) // Broadcast ke SEMUA client
      .catch((err) => console.error("Error creating item:", err));
  });

  // --- CREATE ---
  socket.on("addAtletSeni", (data) => {
    atletServices
      .inputSeni(data)
      .then((newItem) => io.emit("newAtletSeni", newItem)) // Broadcast ke SEMUA client
      .catch((err) => console.error("Error creating item:", err));
  });

  socket.on("editAtletTanding", (id, dataField, newValue) => {
    atletServices
      .editAtletTanding(id, dataField, newValue)
      .then((updatedItem) => {
        io.emit("newAtletTanding", updatedItem);
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });

  socket.on("editAtletSeni", (id, dataField, newValue) => {
    atletServices
      .editAtletSeni(id, dataField, newValue)
      .then((updatedItem) => {
        io.emit("newAtletSeni", updatedItem);
      })
      .catch((err) => {
        console.error("Error updating item:", err);
        socket.emit("updateError", { message: "Gagal memperbarui data." });
      });
  });

  socket.on("deleteAtletTanding", (id) => {
    atletServices
      .deleteAtletTanding(id)
      .then(() => {
        // Broadcast ID atlet yang dihapus ke SEMUA client
        io.emit("deletedAtletTanding", id);
      })
      .catch((err) => {
        console.error("Error deleting item:", err);
        socket.emit("deleteError", {
          message: "Gagal menghapus data tanding.",
        });
      });
  });

  // --- DELETE SENI ---
  socket.on("deleteAtletSeni", (id) => {
    atletServices
      .deleteAtletSeni(id)
      .then(() => {
        // Broadcast ID atlet yang dihapus ke SEMUA client
        io.emit("deletedAtletSeni", id);
      })
      .catch((err) => {
        console.error("Error deleting item:", err);
        socket.emit("deleteError", { message: "Gagal menghapus data seni." });
      });
  });
};
