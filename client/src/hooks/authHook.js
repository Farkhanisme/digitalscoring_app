/* eslint-disable no-unused-vars */
import { useState, useCallback, useRef, useEffect } from "react";
import { useSocket } from "./useContext";

// --- Helper LocalStorage (Tidak Berubah) ---
const localStorageHelper = {
  getCurrentUser: () => {
    // ... (kode tidak berubah)
    try {
      const user = localStorage.getItem("currentUser");
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  },
  saveUser: (userData) => {
    localStorage.setItem("currentUser", JSON.stringify(userData));
  },
  clearUser: () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("activeRole");
    localStorage.removeItem("selectedGelanggang");
  },
};

export const useAuth = () => {
  const socket = useSocket();
  const [user, setUser] = useState(localStorageHelper.getCurrentUser());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // 💡 Ref untuk melacak apakah Promise sudah diselesaikan (PENTING!)
  const isResolvedRef = useRef(false);

  // --- FUNGSI LOGIN DENGAN SOCKET.IO (LOGIKA FIX) ---
  const login = useCallback(
    (eventname, authentication) => {
      if (!socket) {
        setError("Koneksi socket tidak tersedia.");
        return Promise.resolve(false);
      }

      setIsLoading(true);
      setError(null);
      isResolvedRef.current = false; // Reset status resolve

      return new Promise((resolve) => {
        let timeoutId;

        const handleLoginResponse = (response) => {
          // Bersihkan listener dan timeout
          socket.off("loginResponse", handleLoginResponse);
          clearTimeout(timeoutId);

          if (isResolvedRef.current) return; // JANGAN RUN JIKA SUDAH DI-RESOLVE OLEH TIMEOUT
          isResolvedRef.current = true;

          setIsLoading(false);

          if (response.success) {
            const userData = response.data;
            localStorageHelper.saveUser(userData);
            setUser(userData);
            resolve(true);
          } else {
            setError(response.message || "Login gagal, coba lagi.");
            setUser(null);
            resolve(false);
          }
        };

        // Pasang listener
        socket.on("loginResponse", handleLoginResponse);

        // Emit request
        socket.emit("loginRequest", { eventname, authentication });

        // Tambahkan timeout
        timeoutId = setTimeout(() => {
          // Hanya jalankan jika belum di-resolve oleh socket
          if (isResolvedRef.current) return;
          isResolvedRef.current = true;

          socket.off("loginResponse", handleLoginResponse); // Hapus listener
          setIsLoading(false);
          setError("Permintaan login kehabisan waktu (timeout).");
          resolve(false);
        }, 10000);
      });
    },
    [socket], // 💡 FIX: isLoading DIHAPUS dari dependency array
  );

  // --- FUNGSI LOGOUT (Tidak Berubah) ---
  const logout = useCallback(() => {
    localStorageHelper.clearUser();
    setUser(null);
  }, []);

  // --- CLEANUP EFFECT (Untuk unmount) ---
  useEffect(() => {
    return () => {
      if (socket) {
        socket.off("loginResponse");
      }
    };
  }, [socket]);

  return {
    user,
    isLoading,
    error,
    isLoggedIn: !!user,
    login,
    logout,
  };
};
