/* eslint-disable react-hooks/rules-of-hooks */
import { useState, useEffect, useCallback } from "react";
import { useSocket } from "./useContext";

export const jadwalHooks = () => {
  const socket = useSocket();
  const [jadwal, setJadwal] = useState([]);
  const [jadwalPertandingan, setJadwalPertandingan] = useState([]);
  const [jadwalSeni, setJadwalSeni] = useState([]);
  const [totalPartaiSaatIni, setTotalPartaiSaatIni] = useState(0);
  const [partaiSaatIni, setPartaiSaatIni] = useState([]);
  const [shouldRefetchAllItems, setShouldRefetchAllItems] = useState(false);

  // 1. Fungsi Sentral untuk mengambil semua data terbaru dari server
  const fetchAllData = useCallback(() => {
    if (!socket) return;
    socket.emit("getJadwal");
    socket.emit("getJadwalPert");
    socket.emit("getJadwalSeni");
    socket.emit("totalPartaiSaatIni");
    socket.emit("partaiSaatIni");
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    // --- Handler Respons Data ---
    const handleResJadwal = (items) => setJadwal([...items]);
    const handleResJadwalPert = (items) => setJadwalPertandingan(items);
    const handleResJadwalSeni = (items) => setJadwalSeni(items);
    const handleTotalPartaiSaatIniRes = (count) => setTotalPartaiSaatIni(count);
    const handlePartaiSaatIniRes = (items) => setPartaiSaatIni(items);

    // --- Handler Update Global ---
    // Dipanggil saat ada aktivasi, penentuan pemenang, atau perubahan gelanggang
    const handleGlobalUpdate = () => {
      fetchAllData();
    };

    // Handler khusus untuk update satu item (Optimistic Update/Single Update)
    const handleJadwalUpdated = (updatedJadwal) => {
      // Update state jadwal mentah
      setJadwal((prev) =>
        prev.map((j) => (j.id === updatedJadwal.id ? updatedJadwal : j))
      );
      // Update state jadwal pertandingan
      setJadwalPertandingan((prev) =>
        prev.map((j) => (j.id === updatedJadwal.id ? updatedJadwal : j))
      );
      // Tetap sinkronkan data penunjang
      socket.emit("totalPartaiSaatIni");
      socket.emit("partaiSaatIni");
    };

    const handleJadwalCreated = () => {
      setShouldRefetchAllItems(true);
      fetchAllData();
    };

    socket.on("partaiStatusUpdated", ({ id, status, pemenang }) => {
      // Logika untuk mengupdate state lokal hanya pada ID tersebut
      setJadwal((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: status, pemenang: pemenang || item.pemenang }
            : item
        )
      );
    });

    // --- Registrasi Listener ---
    socket.on("resJadwal", handleResJadwal);
    socket.on("resJadwalPert", handleResJadwalPert);
    socket.on("resJadwalSeni", handleResJadwalSeni);
    socket.on("totalPartaiSaatIniRes", handleTotalPartaiSaatIniRes);
    socket.on("partaiSaatIniRes", handlePartaiSaatIniRes);

    // Listener trigger refresh
    socket.on("jadwalUpdated", handleJadwalUpdated);
    socket.on("jadwalCreated", handleJadwalCreated);
    socket.on("jadwalGelanggangUpdated", handleGlobalUpdate);

    // Initial Load saat pertama kali aplikasi dijalankan
    fetchAllData();

    // --- Cleanup ---
    return () => {
      socket.off("partaiStatusUpdated");

      socket.off("resJadwal", handleResJadwal);
      socket.off("resJadwalPert", handleResJadwalPert);
      socket.off("resJadwalSeni", handleResJadwalSeni);
      socket.off("totalPartaiSaatIniRes", handleTotalPartaiSaatIniRes);
      socket.off("partaiSaatIniRes", handlePartaiSaatIniRes);
      socket.off("jadwalUpdated", handleJadwalUpdated);
      socket.off("jadwalCreated", handleJadwalCreated);
      socket.off("jadwalGelanggangUpdated", handleGlobalUpdate);
    };
  }, [socket, fetchAllData]);

  // --- Fungsi Action (Emit ke Server) ---

  const sendJadwal = (data) => {
    if (socket && data) socket.emit("inputJadwal", data);
  };

  const editJadwal = (id, dataField, newValue) => {
    if (socket) socket.emit("editJadwal", id, dataField, newValue);
  };

  const editGelanggang = (k_usia, gelanggang) => {
    if (socket) socket.emit("editGelanggang", k_usia, gelanggang);
  };

  const editGelanggangByPartai = (p_satu, p_dua, gelanggang) => {
    if (socket)
      socket.emit("editGelanggangByPartai", p_satu, p_dua, gelanggang);
  };

  const editGelanggangSeni = (k_usia, gelanggang) => {
    if (socket) socket.emit("editGelanggangSeni", k_usia, gelanggang);
  };

  return {
    jadwal,
    jadwalPertandingan,
    jadwalSeni,
    totalPartaiSaatIni,
    partaiSaatIni,
    shouldRefetchAllItems,
    setShouldRefetchAllItems,
    sendJadwal,
    editJadwal,
    editGelanggang,
    editGelanggangByPartai,
    editGelanggangSeni,
    refreshAll: fetchAllData, // Opsional: Berikan akses manual refresh ke UI
  };
};
