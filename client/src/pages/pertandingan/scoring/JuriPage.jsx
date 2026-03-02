import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { pertandinganHooks } from "../../../hooks/pertandinganHooks";
import { Sun, Moon, ShieldAlert } from "lucide-react";
import { scoringHooks } from "../../../hooks/scoringHooks";
import { formatMatchData } from "../../../util/formatMatchData";
import { useMemo } from "react";

const JuriPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { joinGelanggang } = pertandinganHooks();
  const {
    activeMatch,
    matchState,
    requestSync,
    getActiveMatch,
    sendScore,
    sendVoteVerifikasi,
  } = scoringHooks();
  const [isDarkMode, setIsDarkMode] = useState(true);

  const match = useMemo(() => formatMatchData(activeMatch), [activeMatch]);

  const judgeId = location.state?.judgeId || localStorage.getItem("judgeId");
  const gelanggangId =
    location.state?.selectedGelanggang ||
    localStorage.getItem("selectedGelanggang");

  useEffect(() => {
    if (gelanggangId) {
      joinGelanggang(gelanggangId);
      getActiveMatch(gelanggangId);
      const matchId = match?.id || "test-match";
      requestSync(matchId, gelanggangId);
    } else navigate("/gelanggang-selector");
  }, [
    gelanggangId,
    getActiveMatch,
    joinGelanggang,
    match?.id,
    navigate,
    requestSync,
  ]);

  const sendingScore = async (score, sudut) => {
    if (window.navigator.vibrate) window.navigator.vibrate(50);
    const matchId = match?.id || "test-match";
    const uniqueScore = sudut === "biru" ? score + 10 : score;

    console.log("match id juri:", matchId);
    sendScore(matchId, uniqueScore, judgeId, gelanggangId);
  };

  const isVerifying = matchState.isVerifying || false;

  // Handler untuk tombol di dalam modal verifikasi
  const handleVote = (pilihan) => {
    const matchId = activeMatch?.id;
    const gelanggangId = localStorage.getItem("selectedGelanggang");
    const judgeId = localStorage.getItem("judgeId");

    sendVoteVerifikasi(matchId, gelanggangId, judgeId, pilihan);
  };

  return (
    <div
      className={`h-screen w-full flex flex-col transition-colors duration-300 ${isDarkMode ? "bg-[#0f1115]" : "bg-[#e5e7eb]"} overflow-hidden select-none font-sans`}
    >
      {isVerifying && (
        <div className="fixed inset-0 z-100 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="text-center mb-12">
            <div className="bg-amber-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(245,158,11,0.5)]">
              <ShieldAlert size={40} className="text-black" />
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
              Verifikasi Juri
            </h2>
            <p className="text-amber-500 font-bold uppercase tracking-[0.2em] text-sm mt-2">
              Pilih hasil tinjauan video
            </p>
          </div>

          <div className="grid grid-cols-3 w-full gap-4">
            {/* Tombol Merah */}
            <button
              onClick={() => handleVote("merah")}
              className="py-8 bg-red-600 hover:bg-red-500 text-white rounded-3xl border-4 border-white/20 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-4"
            >
              <div className="w-6 h-6 bg-white rounded-full shadow-inner" />
              <span className="text-2xl font-black uppercase italic">
                MERAH
              </span>
            </button>

            {/* Tombol Kuning (Tidak Ada Poin/Pelanggaran) */}
            <button
              onClick={() => handleVote("kuning")}
              className="py-8 bg-amber-400 hover:bg-amber-300 text-black rounded-3xl border-4 border-black/10 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-4"
            >
              <div className="w-6 h-6 bg-black/20 rounded-full" />
              <span className="text-2xl font-black uppercase italic">
                TIDAK SAH
              </span>
            </button>

            {/* Tombol Biru */}
            <button
              onClick={() => handleVote("biru")}
              className="py-8 bg-blue-600 hover:bg-blue-500 text-white rounded-3xl border-4 border-white/20 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-4"
            >
              <div className="w-6 h-6 bg-white rounded-full shadow-inner" />
              <span className="text-2xl font-black uppercase italic">BIRU</span>
            </button>
          </div>

          <p className="mt-12 text-white/30 text-[10px] font-bold uppercase tracking-widest animate-pulse">
            Menunggu keputusan semua juri...
          </p>
        </div>
      )}
      {/* MAIN INTERFACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* BADGE GELANGGANG */}
        <div className="absolute left-1/2 top-4.5 -translate-x-1/2 z-20 pointer-events-none">
          <div
            className={`px-4 py-1.5 border rounded-full shadow-lg transition-all ${isDarkMode ? "bg-[#1c1f26] border-white/10" : "bg-white border-gray-400"}`}
          >
            <span
              className={`flex text-[13px] font-black tracking-widest item-center justify-center text-center ${isDarkMode ? "text-gray-400" : "text-gray-700"}`}
            >
              GLG {gelanggangId} / JUR {judgeId}
            </span>
          </div>
        </div>

        {/* SUDUT MERAH (KIRI) */}
        <div
          className={`flex-1 flex flex-col border-r ${isDarkMode ? "border-white/5" : "border-gray-300"}`}
        >
          <div
            className={`h-18.5 p-4 text-start border-b transition-all flex flex-col justify-center ${isDarkMode ? "bg-red-500/10 border-red-500/20" : "bg-red-600 border-red-700 shadow-md"}`}
          >
            {!match?.merah.nama || match.merah.nama === "BYE" ? (
              /* Tampilan saat Kosong */
              <p
                className={`text-[14px] font-bold uppercase tracking-widest ${isDarkMode ? "text-red-500" : "text-gray-200"}`}
              >
                Menunggu Partai...
              </p>
            ) : (
              /* Tampilan saat Ada Atlet */
              <>
                <p
                  className={`text-[14px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? "text-red-400" : "text-white"}`}
                >
                  {match.merah.isPlaceholder ? (
                    <i>{match.merah.nama}</i>
                  ) : (
                    match.merah.nama
                  )}
                </p>
                <h2
                  className={`text-xs font-medium italic ${isDarkMode ? "text-gray-400" : "text-red-100"}`}
                >
                  {match.merah.kontingen}
                </h2>
              </>
            )}
          </div>

          <div className="flex-1 flex flex-col p-4 gap-4">
            <button
              onClick={() => sendingScore(1, "merah")}
              className={`flex-1 rounded-4xl transition-all flex flex-col items-center justify-center group active:bg-red-600 active:scale-95 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] ${isDarkMode ? "bg-[#1c1f26] hover:bg-[#252a33]" : "bg-white border-2 border-gray-300 hover:bg-gray-50"}`}
            >
              <span>1</span>
              <span
                className={`text-[10px] font-black uppercase mt-4 tracking-widest group-active:text-white ${isDarkMode ? "text-gray-500" : "text-gray-600"}`}
              >
                Pukulan
              </span>
            </button>

            <button
              onClick={() => sendingScore(2, "merah")}
              className={`flex-1 rounded-4xl transition-all flex flex-col items-center justify-center group active:bg-red-600 active:scale-95 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] ${isDarkMode ? "bg-[#1c1f26] hover:bg-[#252a33]" : "bg-white border-2 border-gray-300 hover:bg-gray-50"}`}
            >
              <span>2</span>
              <span
                className={`text-[10px] font-black uppercase mt-4 tracking-widest group-active:text-white ${isDarkMode ? "text-gray-500" : "text-gray-600"}`}
              >
                Tendangan
              </span>
            </button>
          </div>
        </div>

        {/* SUDUT BIRU (KANAN) */}
        <div className="flex-1 flex flex-col">
          <div
            className={`h-18.5 p-4 text-end border-b transition-all flex flex-col justify-center ${isDarkMode ? "bg-blue-500/10 border-blue-500/20" : "bg-blue-600 border-blue-700 shadow-md"}`}
          >
            {!match?.biru.nama || match.biru.nama === "BYE" ? (
              /* Tampilan saat Kosong */
              <p
                className={`text-[14px] font-bold uppercase tracking-widest ${isDarkMode ? "text-blue-500" : "text-gray-200"}`}
              >
                Menunggu Partai...
              </p>
            ) : (
              /* Tampilan saat Ada Atlet */
              <>
                <p
                  className={`text-[14px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? "text-blue-500" : "text-white"}`}
                >
                  {match.biru.isPlaceholder ? (
                    <i>{match.biru.nama}</i>
                  ) : (
                    match.biru.nama
                  )}
                </p>
                <h2
                  className={`text-xs font-medium italic ${isDarkMode ? "text-gray-400" : "text-blue-100"}`}
                >
                  {match.biru.kontingen}
                </h2>
              </>
            )}
          </div>

          <div className="flex-1 flex flex-col p-4 gap-4">
            <button
              onClick={() => sendingScore(1, "biru")}
              className={`flex-1 rounded-4xl transition-all flex flex-col items-center justify-center group active:bg-blue-600 active:scale-95 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] ${isDarkMode ? "bg-[#1c1f26] hover:bg-[#252a33]" : "bg-white border-2 border-gray-300 hover:bg-gray-50"}`}
            >
              <span>1</span>
              <span
                className={`text-[10px] font-black uppercase mt-4 tracking-widest group-active:text-white ${isDarkMode ? "text-gray-500" : "text-gray-600"}`}
              >
                Pukulan
              </span>
            </button>

            <button
              onClick={() => sendingScore(2, "biru")}
              className={`flex-1 rounded-4xl transition-all flex flex-col items-center justify-center group active:bg-blue-600 active:scale-95 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] ${isDarkMode ? "bg-[#1c1f26] hover:bg-[#252a33]" : "bg-white border-2 border-gray-300 hover:bg-gray-50"}`}
            >
              <span>2</span>
              <span
                className={`text-[10px] font-black uppercase mt-4 tracking-widest group-active:text-white ${isDarkMode ? "text-gray-500" : "text-gray-600"}`}
              >
                Tendangan
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER & TOGGLE */}
      <div
        className={`h-14 px-6 flex items-center justify-between border-t transition-all ${isDarkMode ? "bg-[#161920] border-white/5" : "bg-gray-200 border-gray-300 shadow-inner"}`}
      >
        <span
          className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? "text-gray-600" : "text-gray-500"}`}
        >
          Pagar Nusa Digital Scoring APP
        </span>
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2 rounded-xl transition-all active:rotate-12 ${isDarkMode ? "bg-white/5 text-yellow-500" : "bg-white text-indigo-600 shadow-md border border-gray-300"}`}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </div>
  );
};

export default JuriPage;
