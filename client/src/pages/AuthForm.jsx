import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/authHook";

const AuthForm = () => {
  // Menggunakan hook otentikasi
  const { user, isLoggedIn, login, logout, isLoading, error } = useAuth();

  // 💡 Inisialisasi hook navigasi
  const navigate = useNavigate();

  // State lokal untuk input form
  const [eventname, setEventname] = useState("");
  const [authentication, setAuthentication] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    // Panggil fungsi login dari hook
    const success = await login(eventname, authentication);

    if (success) {
      // Clear form setelah sukses (opsional)
      setAuthentication("");

      // 💡 NAVIGASI: Arahkan ke root path ('/') setelah login sukses
      navigate("/gelanggang-selector", { replace: true });
    }
  };

  // --- Tampilan setelah login (Protected View) ---
  // 💡 CATATAN: Karena kita menggunakan `Maps` setelah sukses,
  // blok kode ini seharusnya jarang terlihat, karena pengguna akan langsung dialihkan.
  if (isLoggedIn && user) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-2xl border-l-4 border-green-500">
        <h2 className="text-2xl font-bold text-green-700 mb-4">
          Selamat Datang, {user.name}!
        </h2>
        <p className="text-gray-700 mb-4">
          Anda berhasil login sebagai{" "}
          <span className="font-semibold text-indigo-600">{user.role}</span>.
          Status otentikasi disimpan di LocalStorage.
        </p>
        <button
          onClick={logout}
          className="w-full bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition duration-200"
        >
          Logout
        </button>
      </div>
    );
  }

  // --- Tampilan Form Login (Tidak Berubah) ---
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="max-w-sm mx-auto mt-10 p-6 bg-white rounded-xl shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Login Page
        </h2>
        <form onSubmit={handleSubmit}>
          {/* Pesan Error */}
          {error && (
            <div
              className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4"
              role="alert"
            >
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {/* Input Username */}
          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700"
            >
              Match ID
            </label>
            <input
              type="text"
              id="username"
              value={eventname}
              onChange={(e) => setEventname(e.target.value)}
              autoComplete="off"
              required
              disabled={isLoading}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          {/* Input Password */}
          <div className="mb-6">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Match Auth
            </label>
            <input
              type="password"
              id="password"
              value={authentication}
              onChange={(e) => setAuthentication(e.target.value)}
              required
              disabled={isLoading}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          {/* Tombol Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center bg-indigo-600 text-white py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Memproses...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthForm;
