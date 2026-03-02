import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  Outlet,
} from "react-router-dom";

// Komponen Halaman
import Drawing from "./pages/brackets/Drawing";
import BracketGroupView from "./pages/brackets/Brackets";
import BuatJadwal from "./pages/jadwal/BuatJadwal";
import Jadwal from "./pages/jadwal/Jadwal";
import Announcer from "./pages/pertandingan/Announcer";
import TampilJadwal from "./pages/pertandingan/TampilJadwal";
import AtletViews from "./pages/atlet/AtletView";
import KontingenViews from "./pages/atlet/KontingenView"; // Pindahkan ke Protected
import NavbarNoIcons from "./components/Navbar"; // Navbar
import { SocketProvider } from "./context/SocketContext";
import { JadwalProvider } from "./context/JadwalContext";
import { useAuth } from "./hooks/authHook";
import { drawingHooks } from "./hooks/drawingHooks";
import AuthForm from "./pages/AuthForm";
import AtletRegister from "./pages/atlet/AtletRegister";
import { useEffect, useState } from "react";
import JadwalSeni from "./pages/jadwal/JadwalSeni";
import TampilJadwalSeni from "./pages/pertandingan/TampilJadwalSeni";
import Juara from "./pages/pertandingan/Juara";
import DaftarPemenang from "./pages/pertandingan/DaftarPemenang";
import { useJadwal } from "./context/JadwalContext";
import GelanggangSelector from "./pages/GelanggangSelector";
import RoleSelector from "./pages/RoleSelector";
import JuriPage from "./pages/pertandingan/scoring/JuriPage";
import TampilNilai from "./pages/pertandingan/scoring/TampilNilai";
import DewanPage from "./pages/pertandingan/scoring/DewanPage";
import KetuaPertandinganPage from "./pages/pertandingan/scoring/KetuaPertandinganPage";
import TimerPage from "./pages/pertandingan/scoring/TimerPage";

// --- KOMPONEN LAYOUT DAN PROTEKSI ---

// 1. Komponen Layout: Merender Navbar dan Child Content
function MainLayout() {
  return (
    <>
      <NavbarNoIcons />
      {/* Outlet akan merender komponen Route yang sesuai */}
      <div className="grow overflow-y-auto">
        <Outlet />
      </div>
    </>
  );
}

// 2. Komponen Proteksi: Mengecek status login
function ProtectedRoute() {
  const { isLoggedIn, isLoading } = useAuth(); // Gunakan hook useAuth

  // Jika sedang memuat (misal: memeriksa localStorage)
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen text-xl text-indigo-600">
        Memuat sesi...
      </div>
    );
  }

  // Jika user sudah login, tampilkan layout utama (MainLayout)
  if (isLoggedIn) {
    return <MainLayout />;
  }

  // Jika belum login, redirect ke halaman login
  return <Navigate to="/login" replace />;
}

function ProtectedRouteNoNavbar() {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen text-xl text-indigo-600">
        Memuat sesi...
      </div>
    );
  }

  // Jika login, langsung render Outlet (anak rute) tanpa pembungkus Navbar
  if (isLoggedIn) {
    return <Outlet />;
  }

  return <Navigate to="/login" replace />;
}

// --- KOMPONEN UTAMA APLIKASI ---

function App() {
  return (
    <div className="font-poppins flex flex-col h-screen overflow-hidden">
      <SocketProvider>
        <JadwalProvider>
          <Router>
            <Content />
          </Router>
        </JadwalProvider>
      </SocketProvider>
    </div>
  );
}

function Content() {
  // 1. Dapatkan sinyal refresh dari jadwalHooks
  const { shouldRefetchAllItems, setShouldRefetchAllItems } = useJadwal();

  // 2. State counter untuk memaksa drawingHooks re-run
  const [refreshKey, setRefreshKey] = useState(0);

  // 3. Efek untuk menaikkan counter saat sinyal datang
  useEffect(() => {
    // Asumsi: Anda sudah mengimplementasikan shouldRefetchAllItems di jadwalHooks
    if (shouldRefetchAllItems) {
      // console.log("Sinyal jadwal baru diterima, memicu refresh allItems...");
      setRefreshKey((prev) => prev + 1); // Naikkan counter
      // Catatan: jadwalHooks harus mengatur shouldRefetchAllItems kembali ke false
      // setelah pemicu ini aktif (atau handle di App.jsx jika perlu)
      setShouldRefetchAllItems(false);
    }
  }, [setShouldRefetchAllItems, shouldRefetchAllItems]);

  const { items } = drawingHooks(refreshKey);

  // Komponen Wrapper untuk Rute Publik yang membutuhkan Navbar
  // Ini menghindari Navbar di-render berulang di setiap Route
  const PublicLayoutWithNavbar = () => (
    <>
      <NavbarNoIcons />
      <div className="grow overflow-y-auto">
        <Outlet />
      </div>
    </>
  );

  return (
    <Routes>
      {/* 1. Rute Publik Tanpa Navbar */}
      <Route path="/login" element={<AuthForm />} />

      {/* 2. Rute Semi-Publik DENGAN Navbar */}
      <Route element={<PublicLayoutWithNavbar />}>
        <Route path="/" element={<KontingenViews />} />
        <Route path="/kontingen" element={<KontingenViews />} />
        <Route path="/atlet/:kontingenName" element={<AtletViews />} />
      </Route>

      {/* 3. Rute Terproteksi DENGAN Navbar (MainLayout) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/drawing" element={<Drawing />} />
        <Route
          path="/bracket"
          element={<BracketGroupView allItems={items} />}
        />
        <Route path="/buat-jadwal" element={<BuatJadwal allItems={items} />} />
        <Route path="/jadwal" element={<Jadwal />} />
        <Route path="/jadwal-seni" element={<JadwalSeni />} />
        <Route path="/daftar" element={<AtletRegister />} />
        <Route path="/klasemen" element={<Juara />} />
        <Route path="/juara" element={<DaftarPemenang />} />
      </Route>

      {/* 4. BARU: Rute Terproteksi TANPA Navbar */}
      <Route element={<ProtectedRouteNoNavbar />}>
        <Route path="/announcer" element={<Announcer />} />
        <Route path="/tampil-jadwal" element={<TampilJadwal />} />
        <Route path="/tampil-jadwal-seni" element={<TampilJadwalSeni />} />
        <Route path="/gelanggang-selector" element={<GelanggangSelector />} />
        <Route path="/role-selector" element={<RoleSelector />} />
        <Route path="/juri" element={<JuriPage />} />
        <Route path="/tampil-nilai" element={<TampilNilai />} />
        <Route path="/dewan" element={<DewanPage />} />
        <Route path="/ketua-pertandingan" element={<KetuaPertandinganPage />} />
        <Route path="/timer" element={<TimerPage />} />
      </Route>

      {/* 5. Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
