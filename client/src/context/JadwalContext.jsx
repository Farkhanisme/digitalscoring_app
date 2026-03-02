import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSocket } from "../hooks/useContext";

const JadwalContext = createContext(null);

// eslint-disable-next-line react/prop-types
export function JadwalProvider({ children }) {
  const socket = useSocket();

  const [jadwal, setJadwal] = useState([]);
  const [jadwalPertandingan, setJadwalPertandingan] = useState([]);
  const [jadwalSeni, setJadwalSeni] = useState([]);
  const [totalPartaiSaatIni, setTotalPartaiSaatIni] = useState(0);
  const [partaiSaatIni, setPartaiSaatIni] = useState([]);
  const [shouldRefetchAllItems, setShouldRefetchAllItems] = useState(false);
  const [activePartai, setActivePartai] = useState({
    matchId: "",
    namaAtletMerah: "",
    kontingenAtletMerah: "",
    namaAtletBiru: "",
    kontingenAtletBiru: "",
  });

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

    const handleResJadwal = (items) => setJadwal([...items]);
    const handleResJadwalPert = (items) => setJadwalPertandingan(items);
    const handleResJadwalSeni = (items) => setJadwalSeni(items);
    const handleTotalPartaiSaatIniRes = (count) => setTotalPartaiSaatIni(count);
    const handlePartaiSaatIniRes = (items) => setPartaiSaatIni(items);

    const handleGlobalUpdate = () => {
      fetchAllData();
    };

    const handleJadwalUpdated = (updatedJadwal) => {
      setJadwal((prev) =>
        prev.map((j) => (j.id === updatedJadwal.id ? updatedJadwal : j)),
      );
      setJadwalPertandingan((prev) =>
        prev.map((j) => (j.id === updatedJadwal.id ? updatedJadwal : j)),
      );
      socket.emit("totalPartaiSaatIni");
      socket.emit("partaiSaatIni");
    };

    const handleJadwalCreated = () => {
      setShouldRefetchAllItems(true);
      fetchAllData();
    };

    const handlePartaiStatusUpdated = ({
      id,
      status,
      namaMerah,
      kontingenMerah,
      namaBiru,
      kontingenBiru,
      pemenang = null,
    }) => {
      console.log("Status Update Diterima:", status);
      // UPDATE activePartai di sini
      if (status === "selesai" || status === "finish") {
        setActivePartai({
          matchId: "",
          namaAtletMerah: "",
          kontingenAtletMerah: "",
          namaAtletBiru: "",
          kontingenAtletBiru: "",
        });
      } else {
        setActivePartai({
          matchId: id || "",
          namaAtletMerah: namaMerah || "",
          kontingenAtletMerah: kontingenMerah || "",
          namaAtletBiru: namaBiru || "",
          kontingenAtletBiru: kontingenBiru || "",
        });
      }

      // Update state untuk jadwal (seperti yang sudah Anda buat)
      setJadwal((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: status, pemenang: pemenang || item.pemenang }
            : item,
        ),
      );

      console.log(status);
    };

    socket.on("resJadwal", handleResJadwal);
    socket.on("resJadwalPert", handleResJadwalPert);
    socket.on("resJadwalSeni", handleResJadwalSeni);
    socket.on("totalPartaiSaatIniRes", handleTotalPartaiSaatIniRes);
    socket.on("partaiSaatIniRes", handlePartaiSaatIniRes);

    socket.on("jadwalUpdated", handleJadwalUpdated);
    socket.on("jadwalCreated", handleJadwalCreated);
    socket.on("jadwalGelanggangUpdated", handleGlobalUpdate);
    socket.on("partaiStatusUpdated", handlePartaiStatusUpdated);

    fetchAllData();

    return () => {
      socket.off("resJadwal", handleResJadwal);
      socket.off("resJadwalPert", handleResJadwalPert);
      socket.off("resJadwalSeni", handleResJadwalSeni);
      socket.off("totalPartaiSaatIniRes", handleTotalPartaiSaatIniRes);
      socket.off("partaiSaatIniRes", handlePartaiSaatIniRes);
      socket.off("jadwalUpdated", handleJadwalUpdated);
      socket.off("jadwalCreated", handleJadwalCreated);
      socket.off("jadwalGelanggangUpdated", handleGlobalUpdate);
      socket.off("partaiStatusUpdated", handlePartaiStatusUpdated);
    };
  }, [socket, fetchAllData]);

  const sendJadwal = useCallback(
    (data) => {
      if (socket && data) socket.emit("inputJadwal", data);
    },
    [socket],
  );

  const editJadwal = useCallback(
    (id, dataField, newValue) => {
      if (socket) socket.emit("editJadwal", id, dataField, newValue);
    },
    [socket],
  );

  const editGelanggang = useCallback(
    (k_usia, gelanggang) => {
      if (socket) socket.emit("editGelanggang", k_usia, gelanggang);
    },
    [socket],
  );

  const editGelanggangByPartai = useCallback(
    (p_satu, p_dua, gelanggang) => {
      if (socket)
        socket.emit("editGelanggangByPartai", p_satu, p_dua, gelanggang);
    },
    [socket],
  );

  const editGelanggangSeni = useCallback(
    (k_usia, gelanggang) => {
      if (socket) socket.emit("editGelanggangSeni", k_usia, gelanggang);
    },
    [socket],
  );

  const value = useMemo(
    () => ({
      activePartai,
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
      refreshAll: fetchAllData,
    }),
    [
      activePartai,
      jadwal,
      jadwalPertandingan,
      jadwalSeni,
      totalPartaiSaatIni,
      partaiSaatIni,
      shouldRefetchAllItems,
      sendJadwal,
      editJadwal,
      editGelanggang,
      editGelanggangByPartai,
      editGelanggangSeni,
      fetchAllData,
    ],
  );

  return (
    <JadwalContext.Provider value={value}>{children}</JadwalContext.Provider>
  );
}

/* eslint-disable react-refresh/only-export-components */
export function useJadwal() {
  const ctx = useContext(JadwalContext);
  if (!ctx)
    throw new Error("useJadwal harus dipakai di dalam <JadwalProvider />");
  return ctx;
}
