/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pertandinganHooks } from "../../../hooks/pertandinganHooks";
import { scoringHooks } from "../../../hooks/scoringHooks";
import {
  Sun,
  Moon,
  AlertTriangle,
  Gavel,
  CheckCircle,
  HelpCircle,
  Trophy,
} from "lucide-react";
import { useRef } from "react";
import { useMemo } from "react";
import { formatMatchData } from "../../../util/formatMatchData";

const KetuaPertandinganPage = () => {
  const location = useLocation();
  const { joinGelanggang } = pertandinganHooks();
  const {
    sendHukuman,
    sendBantingan,
    getActiveMatch,
    requestSync,
    activeMatch,
    matchState,
    requestVerifikasi,
    tentukanPemenang,
  } = scoringHooks();

  const match = useMemo(() => formatMatchData(activeMatch), [activeMatch]);

  const [activeHukuman, setActiveHukuman] = useState({
    merah: {
      binaan: [false, false],
      teguran: [false, false],
      peringatan: [false, false, false],
    },
    biru: {
      binaan: [false, false],
      teguran: [false, false],
      peringatan: [false, false, false],
    },
  });

  const [activeBantingan, setActiveBantingan] = useState({
    merah: false,
    biru: false,
  });

  const [isDarkMode, setIsDarkMode] = useState(true);
  const gelanggangId =
    location.state?.gelanggang || localStorage.getItem("selectedGelanggang");

  useEffect(() => {
    if (gelanggangId) {
      joinGelanggang(gelanggangId);
      getActiveMatch(gelanggangId);
    }
  }, [gelanggangId, getActiveMatch, joinGelanggang]);

  useEffect(() => {
    const matchId = match?.id;
    if (matchId && gelanggangId) {
      requestSync(matchId, gelanggangId);
    }
  }, [match?.id, gelanggangId, requestSync]);

  useEffect(() => {
    if (matchState?.hukuman) {
      setActiveHukuman({
        merah: {
          binaan: [0, 1].map(
            (i) => !!matchState.hukuman.MERAH.binaan.find((h) => h.index === i),
          ),
          teguran: [0, 1].map(
            (i) =>
              !!matchState.hukuman.MERAH.teguran.find((h) => h.index === i),
          ),
          peringatan: [0, 1, 2].map(
            (i) =>
              !!matchState.hukuman.MERAH.peringatan.find((h) => h.index === i),
          ),
        },
        biru: {
          binaan: [0, 1].map(
            (i) => !!matchState.hukuman.BIRU.binaan.find((h) => h.index === i),
          ),
          teguran: [0, 1].map(
            (i) => !!matchState.hukuman.BIRU.teguran.find((h) => h.index === i),
          ),
          peringatan: [0, 1, 2].map(
            (i) =>
              !!matchState.hukuman.BIRU.peringatan.find((h) => h.index === i),
          ),
        },
      });
    }
  }, [matchState]);

  // Handler Actions
  const handleHukumanClick = (sudut, jenis, poin, index) => {
    const matchId = match?.id || "test-match";
    const jenisValid = jenis === "pelanggaran" ? "peringatan" : jenis;

    // Cek apakah tombol sedang aktif berdasarkan state saat ini
    const isCurrentlyActive = activeHukuman[sudut][jenisValid][index];

    // Kirim perintah ke server
    sendHukuman(
      matchId,
      gelanggangId,
      sudut,
      jenisValid,
      poin,
      index,
      isCurrentlyActive, // Server akan tahu apakah ini menambah atau menghapus (reset)
    );

    // CATATAN: Jangan panggil setActiveHukuman secara manual di sini.
    // Biarkan useEffect di atas yang melakukan update setelah data diterima dari socket.
  };

  const bantinganTimerMerah = useRef(null);
  const bantinganTimerBiru = useRef(null);

  const handleBantingan = (sudut) => {
    const matchId = match?.id || "test-match";
    const isCurrentlyActive = activeBantingan[sudut];
    const timerRef =
      sudut === "merah" ? bantinganTimerMerah : bantinganTimerBiru;

    // 1. Jika sedang aktif dan diklik lagi, berarti user melakukan KOREKSI MANUAL
    if (isCurrentlyActive) {
      if (timerRef.current) clearTimeout(timerRef.current); // Batalkan auto-reset

      sendBantingan(matchId, gelanggangId, sudut, 3, true); // Kirim isReset: true
      setActiveBantingan((prev) => ({ ...prev, [sudut]: false }));
      return; // Keluar dari fungsi, tidak perlu pasang timer lagi
    }

    // 2. Jika tidak aktif, berarti user menambah POIN BARU
    sendBantingan(matchId, gelanggangId, sudut, 3, false); // Kirim isReset: false
    setActiveBantingan((prev) => ({ ...prev, [sudut]: true }));

    // 3. Pasang auto-reset agar tombol kembali ke "Poin Teknik" setelah 2 detik
    if (timerRef.current) clearTimeout(timerRef.current); // Bersihkan timer lama jika ada
    timerRef.current = setTimeout(() => {
      setActiveBantingan((prev) => ({ ...prev, [sudut]: false }));
      timerRef.current = null;
    }, 2000);
  };

  const mintaVerifikasi = () => {
    const matchId = match?.id || "test-match";
    requestVerifikasi(matchId, gelanggangId);
  };

  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [winnerData, setWinnerData] = useState({ sudut: null, alasan: "" });

  // Opsi alasan kemenangan standar pencak silat
  const alasanKemenangan = [
    "Menang Angka",
    "Menang Teknik",
    "Menang Mutlak",
    "Menang RSC",
    "Menang Diskualifikasi",
    "Menang Undur Diri",
  ];

  return (
    <div
      className={`h-screen flex flex-col transition-colors duration-500 overflow-hidden
      ${isDarkMode ? "bg-[#0a0c10] text-gray-100" : "bg-[#F1F5F9] text-slate-700"}`}
    >
      {/* HEADER */}
      <header
        className={`px-4 py-3 md:px-8 md:py-4 flex justify-between items-center bg-transparent
        ${isDarkMode ? "border-white/5 bg-[#0a0c10]" : "border-slate-200 bg-white/80 backdrop-blur-md"}`}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
            <Gavel className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-tight">
              Ketua Pertandingan
            </h1>
            <p className="text-[9px] font-bold tracking-[0.2em] opacity-50 uppercase font-mono">
              Gelanggang {gelanggangId}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-3 rounded-2xl transition-all shadow-sm flex items-center gap-2
            ${isDarkMode ? "bg-white/5 text-yellow-500 hover:bg-white/10" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* MAIN CONTENT - SCROLLABLE */}
      <main className="flex-1 overflow-y-auto p-3">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* 1. NAMA ATLET (IDENTITAS UTAMA) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AthleteCard
              sudut="merah"
              atletData={match?.merah}
              isDarkMode={isDarkMode}
            />
            <AthleteCard
              sudut="biru"
              atletData={match?.biru}
              isDarkMode={isDarkMode}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 2. PANEL HUKUMAN & BANTINGAN (MERAH) */}
            <ControlPanel
              sudut="merah"
              activeData={{
                ...activeHukuman.merah,
                bantingan: activeBantingan.merah,
              }}
              onHukuman={handleHukumanClick}
              onBantingan={handleBantingan}
              isDarkMode={isDarkMode}
            />

            {/* 2. PANEL HUKUMAN & BANTINGAN (BIRU) */}
            <ControlPanel
              sudut="biru"
              activeData={{
                ...activeHukuman.biru,
                bantingan: activeBantingan.biru,
              }}
              onHukuman={handleHukumanClick}
              onBantingan={handleBantingan}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* 3. GLOBAL ACTION BUTTONS */}
          <div
            className={`p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between
            ${isDarkMode ? "bg-[#161920] border-white/5" : "bg-white border-slate-200"}`}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-2xl">
                <HelpCircle className="text-amber-500" size={24} />
              </div>
              <div>
                <h4 className="font-black text-sm uppercase">
                  Verifikasi Video / VAR
                </h4>
                <p className="text-[10px] opacity-50 font-bold uppercase tracking-tight">
                  Minta Juri meninjau kembali kejadian
                </p>
              </div>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <button
                onClick={() => mintaVerifikasi()}
                className="flex-1 md:flex-none px-8 py-4 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-2xl shadow-lg shadow-amber-500/20 transition-all active:scale-95 uppercase text-xs tracking-widest"
              >
                Minta Verifikasi
              </button>

              <button
                onClick={() => setShowWinnerModal(true)}
                className="flex-1 md:flex-none px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 uppercase text-xs tracking-widest"
              >
                <Trophy size={16} /> Tentukan Pemenang
              </button>
            </div>
          </div>
        </div>
      </main>
      {/* MODAL TENTUKAN PEMENANG */}
      {showWinnerModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg rounded-[2.5rem] p-8 border shadow-2xl transition-all scale-up-center
      ${isDarkMode ? "bg-[#161920] border-white/10" : "bg-white border-slate-200"}`}
          >
            <div className="text-center mb-8">
              <Trophy className="mx-auto mb-4 text-amber-500" size={48} />
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Tentukan Pemenang
              </h2>
              <p className="text-xs opacity-50 font-bold uppercase tracking-widest">
                Verifikasi Hasil Akhir Pertandingan
              </p>
            </div>

            <div className="space-y-6">
              {/* PILIH SUDUT */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() =>
                    setWinnerData({ ...winnerData, sudut: "merah" })
                  }
                  className={`py-6 rounded-3xl border-4 transition-all font-black uppercase tracking-widest
            ${winnerData.sudut === "merah" ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/20" : "border-red-600/20 text-red-600 hover:bg-red-600/5"}`}
                >
                  Sudut Merah
                </button>
                <button
                  onClick={() =>
                    setWinnerData({ ...winnerData, sudut: "biru" })
                  }
                  className={`py-6 rounded-3xl border-4 transition-all font-black uppercase tracking-widest
            ${winnerData.sudut === "biru" ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "border-blue-600/20 text-blue-600 hover:bg-blue-600/5"}`}
                >
                  Sudut Biru
                </button>
              </div>

              {/* PILIH ALASAN */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase opacity-40 ml-2 tracking-widest">
                  Alasan Kemenangan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {alasanKemenangan.map((alasan) => (
                    <button
                      key={alasan}
                      onClick={() => setWinnerData({ ...winnerData, alasan })}
                      className={`py-3 px-2 rounded-xl text-[10px] font-black uppercase transition-all border
                ${
                  winnerData.alasan === alasan
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : isDarkMode
                      ? "bg-white/5 border-white/5 text-gray-400"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
                    >
                      {alasan}
                    </button>
                  ))}
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowWinnerModal(false);
                    setWinnerData({ sudut: null, alasan: "" });
                  }}
                  className={`flex-1 py-4 rounded-2xl font-black uppercase text-xs tracking-widest ${isDarkMode ? "bg-white/5" : "bg-slate-100"}`}
                >
                  Batal
                </button>
                <button
                  disabled={!winnerData.sudut || !winnerData.alasan}
                  onClick={() => {
                    console.log("Submit Pemenang:", winnerData);
                    tentukanPemenang(winnerData.sudut, winnerData.alasan);
                    setShowWinnerModal(false);
                  }}
                  className="flex-1 py-4 rounded-2xl bg-indigo-600 text-white font-black uppercase text-xs tracking-widest shadow-lg shadow-indigo-600/30 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Konfirmasi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-komponen Kartu Atlet
const AthleteCard = ({ sudut, atletData, isDarkMode }) => {
  const isPlaceholder = atletData?.isPlaceholder;
  const nama = atletData?.nama || "---";
  const kontingen = atletData?.kontingen || "KONTINGEN";
  const colorClass = sudut === "merah" ? "border-red-600" : "border-blue-600";
  const bgBadge = sudut === "merah" ? "bg-red-600" : "bg-blue-600";

  return (
    <div
      className={`p-6 rounded-3xl border-l-[6px] shadow-sm transition-all ${colorClass}
      ${isDarkMode ? "bg-[#161920]" : "bg-white border-y border-r border-slate-100"}`}
    >
      <span
        className={`text-[12px] font-black text-white px-2 py-0.5 rounded-full uppercase ${bgBadge}`}
      >
        Sudut {sudut}
      </span>
      <h2
        className={`text-xl font-black mt-2 truncate ${!isDarkMode && "text-slate-800"}`}
      >
        {isPlaceholder ? <i>{nama}</i> : nama}
      </h2>
      <p className="text-[10px] font-bold opacity-40 uppercase tracking-wider">
        {atletData?.sekolah ? `${atletData.sekolah} - ` : ""} {kontingen}
      </p>
    </div>
  );
};

// Sub-komponen Panel Kontrol (Hukuman & Bantingan)
const ControlPanel = ({
  sudut,
  activeData,
  onHukuman,
  onBantingan,
  isDarkMode,
}) => {
  const isMerah = sudut === "merah";

  return (
    <div
      className={`p-6 rounded-3xl shadow-sm border flex flex-col gap-4
      ${isDarkMode ? "bg-[#161920] border-white/5" : "bg-white border-slate-200"}`}
    >
      <div className="flex items-center justify-between">
        <h3
          className={`text-xs font-black uppercase tracking-widest ${isMerah ? "text-red-500" : "text-blue-500"}`}
        >
          Control Sudut {sudut}
        </h3>
        <CheckCircle className="opacity-10" size={20} />
      </div>

      {/* TOMBOL BANTINGAN */}
      <button
        onClick={() => onBantingan(sudut)}
        className={`w-full py-4 rounded-3xl border-2 font-black text-lg transition-all active:scale-95 flex flex-col items-center justify-center gap-1
  ${
    activeData.bantingan // Anda bisa lewatkan state activeBantingan ke sini
      ? "bg-green-600 border-white text-white shadow-lg"
      : isDarkMode
        ? "bg-green-500/5 border-green-500/20 text-green-500 hover:bg-green-500/10"
        : "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
  }`}
      >
        <span className="text-[10px] uppercase tracking-[0.3em] opacity-60">
          {activeData.bantingan ? "KOREKSI POIN" : "Poin Teknik"}
        </span>
        BANTINGAN (+3)
      </button>

      {/* PANEL PELANGGARAN */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 opacity-40">
          <AlertTriangle size={14} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Hukuman & Pelanggaran
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <HukumanBtn
            label="Binaan 1"
            sub="0"
            isActive={activeData.binaan[0]}
            onClick={() => onHukuman(sudut, "binaan", 0, 0)}
            isDarkMode={isDarkMode}
          />
          <HukumanBtn
            label="Binaan 2"
            sub="0"
            isActive={activeData.binaan[1]}
            onClick={() => onHukuman(sudut, "binaan", 0, 1)}
            isDarkMode={isDarkMode}
          />
          <HukumanBtn
            label="Teguran 1"
            sub="-1"
            isActive={activeData.teguran[0]}
            onClick={() => onHukuman(sudut, "teguran", -1, 0)}
            isDarkMode={isDarkMode}
          />
          <HukumanBtn
            label="Teguran 2"
            sub="-2"
            isActive={activeData.teguran[1]}
            onClick={() => onHukuman(sudut, "teguran", -2, 1)}
            isDarkMode={isDarkMode}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <HukumanBtn
            label="P. 1"
            sub="-5"
            isActive={activeData.peringatan[0]}
            onClick={() => onHukuman(sudut, "pelanggaran", -5, 0)}
            isDarkMode={isDarkMode}
            danger
          />
          <HukumanBtn
            label="P. 2"
            sub="-10"
            isActive={activeData.peringatan[1]}
            onClick={() => onHukuman(sudut, "pelanggaran", -10, 1)}
            isDarkMode={isDarkMode}
            danger
          />
          <HukumanBtn
            label="P. 3"
            sub="DISK"
            isActive={activeData.peringatan[2]}
            onClick={() => onHukuman(sudut, "pelanggaran", -20, 2)}
            isDarkMode={isDarkMode}
            danger
          />
        </div>
      </div>
    </div>
  );
};

// Sub-komponen Tombol Hukuman
const HukumanBtn = ({ label, sub, onClick, isDarkMode, danger, isActive }) => (
  <button
    onClick={onClick}
    className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center transition-all border shadow-sm
    ${
      isActive
        ? danger
          ? "bg-red-600 border-white text-white"
          : "bg-amber-500 border-white text-white"
        : danger
          ? "bg-red-600/30 border-red-700/50 text-red-400"
          : isDarkMode
            ? "bg-white/5 border-white/10 text-gray-300"
            : "bg-slate-50 border-slate-200 text-slate-600"
    } ${isActive && "scale-95 shadow-inner"}`}
  >
    <span className="text-[11px] font-black uppercase">{label}</span>
    <span className="text-[9px] font-bold opacity-60">
      {isActive ? "AKTIF" : sub}
    </span>
  </button>
);

export default KetuaPertandinganPage;
