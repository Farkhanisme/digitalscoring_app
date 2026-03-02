import authServices from "../services/authServices.js";

export const setupAuthHandlers = (io, socket) => {
  socket.on("loginRequest", async ({ eventname, authentication }) => {
    try {
      const user = await authServices.findUserAndVerify(
        eventname,
        authentication,
      );

      if (user) {
        // Login sukses. User adalah objek user tanpa password.
        // Tambahkan token simulasi untuk frontend
        const userDataWithToken = {
          ...user,
          token: `jwt-${user.id}-${Date.now()}`,
        };

        // Kirim data user yang sukses login
        socket.emit("loginResponse", {
          success: true,
          data: userDataWithToken,
        });
        // console.log(`[Socket] Login Sukses untuk user: ${user.username}`);
      } else {
        // Login gagal
        socket.emit("loginResponse", {
          success: false,
          message: "Username atau password salah.",
        });
        // console.log(`[Socket] Login Gagal untuk user: ${username}`);
      }
    } catch (error) {
      console.error("[Socket Error] Gagal memproses login:", error.message);
      socket.emit("loginResponse", {
        success: false,
        message: "Terjadi kesalahan server saat login.",
      });
    }
  });
};
