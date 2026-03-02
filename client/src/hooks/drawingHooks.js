/* eslint-disable react-hooks/rules-of-hooks */
import { useState, useEffect } from "react";
import { useSocket } from "./useContext";

export const drawingHooks = (refreshKey = 0) => {
  const socket = useSocket();
  const [items, setItems] = useState([]);
  const [atlets, setAtlets] = useState([]);
  const [categories, setCategories] = useState([]);

  // console.log(refreshKey);

  useEffect(() => {
    // Pastikan socket sudah tersedia dari Context
    if (!socket) {
      return;
    }

    // --- Pasang Listener ---
    socket.emit("initialRequest");

    const handleInitialData = (initialItems) => setItems(initialItems);
    const handleItemCreated = (newItem) =>
      setItems((prevItems) => [...prevItems, newItem]);
    const handleItemDeleted = (deletedId) =>
      setItems((prevItems) =>
        prevItems.filter((item) => item.id !== deletedId)
      );
    const handleItemUpdated = ({ id, status }) => {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === id ? { ...item, status: status } : item
        )
      );
    };
    // Logika alert yang tidak perlu di-off jika socket.once digunakan (tapi socket.on lebih aman)
    const handleUrutanBaganRes = (result) => {
      if (result.success) {
        alert(result.message);
      } else {
        alert("Gagal update data: " + result.message);
      }
    };

    socket.on("initialData", handleInitialData);
    socket.on("itemCreated", handleItemCreated);
    socket.on("itemDeleted", handleItemDeleted);
    socket.on("itemUpdated", handleItemUpdated);
    socket.on("urutanBaganRes", handleUrutanBaganRes);

    // --- CLEANUP (Wajib socket.off) ---
    return () => {
      // Hapus semua listener yang dipasang di atas
      socket.off("initialData", handleInitialData);
      socket.off("itemCreated", handleItemCreated);
      socket.off("itemDeleted", handleItemDeleted);
      socket.off("itemUpdated", handleItemUpdated);
      socket.off("urutanBaganRes", handleUrutanBaganRes);

      // HAPUS INI: if (socket) socket.disconnect(); <-- JANGAN DISCONNECT KONEKSI UTAMA
    };
  }, [socket, refreshKey]); // Dependency array harus mencakup socket (dari Context)

  // Di dalam drawingHooks.js
  const reqAtlet = (kusia, jenkel, kelas) => {
    if (socket && kusia && jenkel && kelas) {
      socket.emit("reqAtlet", {
        kusia: kusia.toLowerCase(),
        jenkel: jenkel.toLowerCase(),
        kelas: kelas.toLowerCase(),
      });
      socket.once("getAtlet", (atlet) => {
        setAtlets(atlet);
      });
    }
  };

  const updateUrutanBagan = (updatesArray) => {
    return new Promise((resolve, reject) => {
      // <-- HARUS MENGEMBALIKAN PROMISE
      if (!socket) return reject(new Error("Socket not connected."));

      socket.emit("updateUrutanBagan", updatesArray); // Event ke backend

      // Listener untuk hasil dari backend (penting!)
      socket.once("urutanBaganRes", (result) => {
        if (result.success) {
          resolve(result); // Resolve jika berhasil
        } else {
          reject(new Error(result.message)); // Reject jika gagal
        }
      });
    });
  };

  const findCategory = (kusia, jenkel) => {
    if (socket && kusia && jenkel) {
      socket.emit("findCategory", {
        kusia: kusia.toLowerCase(),
        jenkel: jenkel.toLowerCase(),
      });
      socket.once("categories", (items) => setCategories(items));
    }
  };

  const sendDelete = (id) => {
    if (socket) {
      socket.emit("deleteItem", id);
    }
  };

  const sendUpdateStatus = (item) => {
    if (socket) {
      const newStatus = item.status === "Pending" ? "Completed" : "Pending";
      socket.emit("updateStatus", { id: item.id, status: newStatus });
    }
  };

  return {
    items,
    categories,
    atlets,
    reqAtlet,
    findCategory,
    updateUrutanBagan,
    sendDelete,
    sendUpdateStatus,
  };
};
