/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react";
import io from "socket.io-client";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);

  const updateIdentity = (newData) => {
    if (socket) {
      socket.emit("set_identity", {
        role: newData.role || localStorage.getItem("activeRole"),
        gelanggang:
          newData.gelanggang || localStorage.getItem("selectedGelanggang"),
        judgeId: newData.judgeId || localStorage.getItem("judgeId") || "-",
      });
    }
  };

  useEffect(() => {
    const host = window.location.hostname;

    // 1. Ambil data dari localStorage untuk Handshake awal
    const role = localStorage.getItem("activeRole");
    const gelanggang = localStorage.getItem("selectedGelanggang");
    const judgeId = localStorage.getItem("judgeId");

    const newSocket = io(`http://${host}:3001`, {
      transports: ["websocket"],
      reconnectionAttempts: 10, // Ditingkatkan agar lebih stabil di jaringan lokal
      // 2. Gunakan auth untuk mengirim identitas saat koneksi pertama/refresh
      auth: {
        role: role || "-",
        gelanggang: gelanggang || "-",
        judgeId: judgeId || "-",
      },
    });

    // 3. Fungsi untuk mengirim ulang identitas (jika data localStorage berubah tanpa refresh)
    const syncIdentity = () => {
      const currentRole = localStorage.getItem("activeRole");
      const currentGlg = localStorage.getItem("selectedGelanggang");
      const currentJudge = localStorage.getItem("judgeId");

      if (currentRole && currentGlg) {
        newSocket.emit("set_identity", {
          role: currentRole,
          gelanggang: currentGlg,
          judgeId: currentJudge || "-",
        });

        // Pastikan join room gelanggang lagi setelah reconnect/refresh
        newSocket.emit("joinGelanggang", currentGlg);
      }
    };

    newSocket.on("connect", () => {
      // console.log(`[Socket] Terhubung dengan ID: ${newSocket.id}`);
      syncIdentity(); // Panggil setiap kali connect atau reconnect
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, updateIdentity }}>
      {children}
    </SocketContext.Provider>
  );
};
