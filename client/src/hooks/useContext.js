// src/hooks/useSocket.js
import { useContext } from "react";
import { SocketContext } from "../context/SocketContext";

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }

  // Kembalikan hanya instance socket-nya agar hook lain tidak error
  return context.socket;
};

// Jika Anda butuh updateIdentity di tempat lain, buat hook baru:
export const useSocketActions = () => {
  const context = useContext(SocketContext);
  if (!context)
    throw new Error("useSocketActions must be used within a SocketProvider");
  return { updateIdentity: context.updateIdentity };
};
