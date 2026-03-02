import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useJadwal } from "../../../context/JadwalContext";
import { pertandinganHooks } from "../../../hooks/pertandinganHooks";
import { Play, Pause, RotateCcw, Monitor, Sun, Moon } from "lucide-react";
import { scoringHooks } from "../../../hooks/scoringHooks";
import { useMemo } from "react";
import { formatMatchData } from "../../../util/formatMatchData";

const TimerPage = () => {
  const location = useLocation();
  const { activePartai } = useJadwal();
  const { joinGelanggang } = pertandinganHooks();
  const { activeMatch, matchState, controlTimer, getActiveMatch } =
    scoringHooks();

  const [timer, setTimer] = useState(matchState?.timer?.currentTime || 0); // 2 menit standar
  const [isActive, setIsActive] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const gelanggangId =
    location.state?.gelanggang || localStorage.getItem("selectedGelanggang");
  const match = useMemo(() => formatMatchData(activeMatch), [activeMatch]);

  useEffect(() => {
    if (gelanggangId) {
      joinGelanggang(gelanggangId);
      getActiveMatch(gelanggangId);
    }
  }, [gelanggangId, getActiveMatch, joinGelanggang]);

  // Logika Hitung Mundur
  useEffect(() => {
    if (matchState?.timer) {
      setTimer(matchState.timer.currentTime);
      setIsActive(matchState.timer.isRunning);
    }
  }, [matchState]);

  const handleTimerToggle = () => {
    const matchId = match?.id || "test-match";
    const action = isActive ? "pause" : "start";
    controlTimer(matchId, gelanggangId, action);
  };

  const handleReset = () => {
    const matchId = match?.id || "test-match";
    // Reset ke 0 (Count-up mulai dari 0)
    controlTimer(matchId, gelanggangId, "update", 0);
    controlTimer(matchId, gelanggangId, "pause");
  };

  const formatTime = (seconds) => {
    // Pastikan seconds adalah angka
    const totalSeconds = Number(seconds) || 0;
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className={`h-screen flex flex-col transition-colors duration-500 overflow-hidden
      ${isDarkMode ? "bg-[#05070a] text-white" : "bg-[#F8FAFC] text-slate-800"}`}
    >
      {/* HEADER STATUS */}
      <header
        className={`px-4 py-3 md:px-8 md:py-4 flex justify-between items-center bg-transparent
        ${isDarkMode ? "border-white/5 bg-[#0a0c10]" : "border-slate-200 bg-white"}`}
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 rounded-2xl">
            <Monitor className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter">
              Timer Gelanggang {gelanggangId}
            </h1>
            <p className="text-xs font-bold opacity-50 uppercase tracking-widest">
              {activePartai.namaAtletMerah
                ? `${activePartai.namaAtletMerah} vs ${activePartai.namaAtletBiru}`
                : "Menunggu Partai..."}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2.5 rounded-xl transition-all shadow-sm ${isDarkMode ? "bg-white/5 text-yellow-500" : "bg-white text-indigo-600 border"}`}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      {/* MAIN DISPLAY - Fokus Utama pada Waktu */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        {/* Tampilan Timer Jumbo */}
        <div
          className={`relative group transition-all duration-700 rounded-[4rem] w-full max-w-2xl aspect-video flex flex-col items-center justify-center border-8
          ${isDarkMode ? "border-white/5 bg-white/5" : "border-slate-200 bg-white shadow-2xl shadow-slate-200"}`}
        >
          <div className="absolute -top-16 px-8 py-2 bg-blue-600 text-white rounded-full font-black text-sm uppercase tracking-[0.4em]">
            RONDE {activePartai.ronde || "1"}
          </div>

          <span
            className={`font-mono font-black tabular-nums transition-all leading-none text-blue-500 text-[20vw] lg:text-[14rem]`}
          >
            {formatTime(timer)}
          </span>

          {/* <div
            className={`mt-4 px-6 py-2 rounded-xl text-lg font-black uppercase tracking-widest
            ${isActive ? "text-green-500 bg-green-500/10" : "text-amber-500 bg-amber-500/10 animate-bounce"}`}
          >
            {isActive ? "WAKTU BERJALAN" : "BERHENTI"}
          </div> */}
        </div>
      </main>

      {/* CONTROL PANEL - Tetap di Bawah */}
      <footer
        className={`p-4 border-t backdrop-blur-xl shrink-0
        ${isDarkMode ? "bg-[#0a0c10]/90 border-white/5" : "bg-white/90 border-slate-200"}`}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-3 gap-6 items-center">
          <button
            onClick={handleReset}
            className={`py-5 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95
            ${isDarkMode ? "bg-white/5 text-gray-400 hover:bg-white/10" : "bg-slate-100 text-slate-500 border border-slate-200"}`}
          >
            <RotateCcw size={20} /> Reset
          </button>

          <div className="col-span-1 md:col-span-2">
            <button
              onClick={handleTimerToggle}
              className={`w-full py-6 rounded-3xl font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl transition-all active:scale-95 text-white
              ${
                isActive
                  ? "bg-red-600 hover:bg-red-500 shadow-red-600/20"
                  : "bg-green-600 hover:bg-green-500 shadow-green-600/20"
              }`}
            >
              {isActive ? (
                <>
                  <Pause fill="currentColor" size={28} /> Pause
                </>
              ) : (
                <>
                  <Play fill="currentColor" size={28} /> Mulai
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TimerPage;
