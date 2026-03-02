import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  optimizeDeps: {
    // 💡 SOLUSI TERAKHIR: JANGAN PRE-BUNDLE PAKET INI.
    // Ini memaksa browser untuk memuatnya sebagai modul yang tidak dioptimalkan.
    // exclude: ["jspdf", "jspdf-autotable"],
  },

  build: {
    commonjsOptions: {
      include: [/node_modules/],
    },
  },

  server: {
    host: "0.0.0.0",
    allowedHosts: ["all", "probook.local"],
    proxy: {
      "/socket.io": {
        // eslint-disable-next-line no-undef
        target: process.env.TARGET_URL,
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
});
