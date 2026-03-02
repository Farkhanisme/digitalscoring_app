/* eslint-disable react-hooks/rules-of-hooks */
import { useState, useEffect, useCallback } from "react";
import { useSocket } from "./useContext";

export const pertandinganHooks = () => {
  const socket = useSocket();
  const [dataJuara, setDataJuara] = useState([]);
  const [detailPemenang, setDetailPemenang] = useState([]);

  const joinGelanggang = useCallback(
    (gelanggangId) => {
      if (socket) socket.emit("joinGelanggang", gelanggangId);
    },
    [socket],
  );

  // Fungsi untuk mengambil data (bisa dipanggil manual atau via listener)
  const fetchJuara = useCallback(() => {
    if (socket) socket.emit("getRekapJuara");
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    // Pasang listener sekali saja saat mount
    socket.on("resRekapJuara", (data) => setDataJuara(data));
    socket.on("resRekapJuaraDetail", (data) => setDetailPemenang(data));

    socket.emit("getRekapJuara");
    socket.emit("getRekapJuaraDetail");

    // Ambil data awal
    fetchJuara();

    // Trigger refresh jika ada perubahan global dari klien lain
    socket.on("jadwalGelanggangUpdated", fetchJuara);

    return () => {
      socket.off("resRekapJuara");
      socket.off("resRekapJuaraDetail");
      socket.off("jadwalGelanggangUpdated", fetchJuara);
    };
  }, [socket, fetchJuara]);

  const aktivasiPertandingan = useCallback(
    (
      idPartai,
      namaMerah,
      kontingenMerah,
      namaBiru,
      kontingenBiru,
      gelanggangId,
    ) => {
      console.log("Fungsi aktivasiPertandingan DIPANGGIL"); // Tambah log ini
      if (socket) {
        console.log("🚀 MENGIRIM KE SERVER:", { idPartai, gelanggangId });
        socket.emit(
          "aktivasiPertandingan",
          idPartai,
          namaMerah,
          kontingenMerah,
          namaBiru,
          kontingenBiru,
          gelanggangId,
        );
      } else {
        console.error("❌ Socket tidak tersedia!");
      }
    },
    [socket],
  );

  const tentuPemenang = useCallback(
    (idPartai, pemenang, gelanggangId) => {
      if (socket)
        socket.emit("tentuPemenang", idPartai, pemenang, gelanggangId);
    },
    [socket],
  );

  return {
    joinGelanggang,
    dataJuara,
    detailPemenang,
    aktivasiPertandingan,
    tentuPemenang,
    fetchJuara, // diekspos jika ingin refresh manual
  };
};
