import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { initializeSocket } from "./socketManager.js";
import "dotenv/config";

const app = express();
const server = http.createServer(app);
const PORT = 3001;

// --- 1. Konfigurasi CORS yang Fleksibel ---
// Agar HP (IP) dan Laptop (.local) tidak diblokir, izinkan semua origin di lokal
app.use(cors({ origin: "*" }));
app.use(express.json());

// --- 2. Inisialisasi Socket.IO Server ---
const io = new Server(server, {
  cors: {
    origin: "*", // Mengizinkan akses dari alamat IP manapun dalam jaringan wifi
    methods: ["GET", "POST"],
  },
  transports: ["websocket"],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000,
});

// --- 3. Panggil Socket Manager ---
initializeSocket(io);

// --- 4. Jalankan Server ---
// Menggunakan 0.0.0.0 agar server mau menerima koneksi dari IP internal jaringan
server.listen(PORT, "0.0.0.0", () => {
  console.log(`-----------------------------------------`);
  console.log(`Backend Server aktif di port: ${PORT}`);
  console.log(`Akses via Local: http://localhost:${PORT}`);
  console.log(`Akses via Network: http://probook.local:${PORT}`);
  console.log(`-----------------------------------------`);
});
