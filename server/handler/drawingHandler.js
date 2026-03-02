import drawingService from "../services/drawingServices.js";

// Fungsi ini akan dipanggil untuk mengatur semua listener CRUD
export const setupDrawingHandlers = (io, socket) => {
  // --- READ: Kirim data awal ---
  socket.on("initialRequest", () => {
    // Event baru yang dipanggil client untuk meminta data awal
    drawingService
      .findAll()
      .then((items) => socket.emit("initialData", items)) // Kirim hanya ke socket yang meminta
      .catch((err) => console.error("Error fetching initial data:", err));
  });

  // socket.on("category", () => {
  //   drawingService
  //     .category()
  //     .then((items) => socket.emit("categories", items))
  //     .catch((err) => console.error("Error fetching categories"));
  // });

  socket.on("reqAtlet", (data) => {
    drawingService
      .getAtlet(data.kusia, data.jenkel, data.kelas)
      .then((items) => socket.emit("getAtlet", items))
      .catch((err) => console.error("Error fetching atlets"));
  });

  socket.on("findCategory", (data) => {
    drawingService
      .findCategory(data.kusia, data.jenkel)
      .then((items) => socket.emit("categories", items))
      .catch((err) => console.error("Error fetching categories"));
  });

  // --- UPDATE ---
  socket.on("updateStatus", (data) => {
    drawingService
      .updateStatus(data.id, data.status)
      .then(() => io.emit("itemUpdated", data))
      .catch((err) => console.error("Error updating item:", err));
  });

  // --- UPDATE URUTAN ---
  socket.on("updateUrutanBagan", (updateData) => {
    if (!Array.isArray(updateData) || updateData.length === 0) {
      return socket.emit("urutanBaganRes", {
        success: false,
        message: "Data update kosong atau tidak valid.",
      });
    }

    drawingService
      .updateUrutanBagan(updateData)
      .then((count) => {
        const message = `${count} baris berhasil diupdate.`;
        socket.emit("urutanBaganRes", { success: true, count, message });

        // Opsional: Kirim event broadcast ke semua client untuk refresh data
        io.emit("dataUpdated", { type: "batch_score" });
      })
      .catch((error) => {
        socket.emit("urutanBaganRes", {
          success: false,
          message: error.message,
        });
        console.error("Batch update error:", error.message);
      });
  });

  // --- DELETE ---
  socket.on("deleteItem", (id) => {
    drawingService
      .delete(id)
      .then(() => io.emit("itemDeleted", id))
      .catch((err) => console.error("Error deleting item:", err));
  });
};
