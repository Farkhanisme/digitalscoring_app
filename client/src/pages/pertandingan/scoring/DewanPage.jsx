/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pertandinganHooks } from "../../../hooks/pertandinganHooks";
import { scoringHooks } from "../../../hooks/scoringHooks";
import {
  Sun,
  Moon,
  Play,
  Pause,
  Square,
  ShieldCheck,
  History,
} from "lucide-react";
import { useMemo } from "react";
import { formatMatchData } from "../../../util/formatMatchData";

const COLUMN_MERGE_MS = 2000;

const DewanPage = () => {
  const location = useLocation();
  const { joinGelanggang } = pertandinganHooks();
  const {
    activeMatch,
    juriSignal,
    validatedScore,
    matchState,
    getActiveMatch,
    controlTimer,
  } = scoringHooks();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const match = useMemo(() => formatMatchData(activeMatch), [activeMatch]);

  const gelanggangId =
    location.state?.gelanggang || localStorage.getItem("selectedGelanggang");

  useEffect(() => {
    if (matchState?.timer) {
      setTimer(matchState.timer.currentTime);
      setIsActive(matchState.timer.isRunning);
    }
  }, [matchState]);

  const handleTimerToggle = () => {
    const matchId = match?.id || "test-match";
    const action = isActive ? "pause" : "start";

    // Kirim perintah ke server
    controlTimer(matchId, gelanggangId, action);
  };

  const handleTimerReset = () => {
    const matchId = match?.id || "test-match";
    // Reset ke 0 agar saat mulai lagi jadi 1
    controlTimer(matchId, gelanggangId, "update", 0);
    controlTimer(matchId, gelanggangId, "pause");
  };

  const [auditData, setAuditData] = useState({
    merah: [],
    biru: [],
  });

  const [juriMonitor, setJuriMonitor] = useState({
    merah: [null, null, null],
    biru: [null, null, null],
  });

  useEffect(() => {
    if (gelanggangId) {
      joinGelanggang(gelanggangId);
      getActiveMatch(gelanggangId);
    }
  }, [gelanggangId, getActiveMatch, joinGelanggang]);

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  useEffect(() => {
    if (juriSignal) {
      const isBlue = juriSignal.scoreValue > 10;
      const sudut = isBlue ? "biru" : "merah";
      const nilai = isBlue ? juriSignal.scoreValue - 10 : juriSignal.scoreValue;
      const jId = parseInt(juriSignal.judgeId);

      setJuriMonitor((prev) => {
        const update = { ...prev };
        update[sudut][jId - 1] = nilai;
        return { ...update };
      });
      setTimeout(() => {
        setJuriMonitor((prev) => {
          const reset = { ...prev };
          reset[sudut][jId - 1] = null;
          return { ...reset };
        });
      }, 1000);

      setAuditData((prev) => {
        const currentSudutData = [...prev[sudut]];
        const now = Date.now();
        const lastIndex = currentSudutData.length - 1;
        const lastEntry = lastIndex >= 0 ? currentSudutData[lastIndex] : null;

        if (
          lastEntry &&
          lastEntry[`j${jId}`] === null &&
          now - lastEntry.timestamp < COLUMN_MERGE_MS
        ) {
          const updatedEntries = [...currentSudutData];
          updatedEntries[lastIndex] = { ...lastEntry, [`j${jId}`]: nilai };
          return { ...prev, [sudut]: updatedEntries };
        } else {
          const newEntry = {
            id: now,
            timestamp: now,
            j1: jId === 1 ? nilai : null,
            j2: jId === 2 ? nilai : null,
            j3: jId === 3 ? nilai : null,
            sah: null,
          };
          return { ...prev, [sudut]: [...currentSudutData, newEntry] };
        }
      });
    }
  }, [juriSignal]);

  useEffect(() => {
    if (validatedScore) {
      const sudut = validatedScore.side.toLowerCase();
      setAuditData((prev) => {
        const updateSudut = [...prev[sudut]];
        for (let i = updateSudut.length - 1; i >= 0; i--) {
          if (!updateSudut[i].sah) {
            updateSudut[i].sah = validatedScore.points;
            break;
          }
        }
        return { ...prev, [sudut]: updateSudut };
      });
    }
  }, [validatedScore]);

  return (
    <div
      className={`h-screen flex flex-col transition-colors duration-500 ${isDarkMode ? "bg-[#0a0c10] text-white" : "bg-[#F1F5F9] text-slate-700"}`}
    >
      <header className="px-4 py-3 md:px-8 md:py-4 flex justify-between items-center bg-transparent shrink-0">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-xl ${isDarkMode ? "bg-green-500/10" : "bg-green-500/5"}`}
          >
            <ShieldCheck className="text-green-500" size={24} />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black uppercase tracking-tighter leading-none">
              Panel Dewan
            </h1>
            <p className="text-[9px] font-bold tracking-[0.2em] uppercase opacity-50">
              Gelanggang {gelanggangId}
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

      <main className="flex-1 overflow-y-auto px-4 md:px-8 pb-32">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* GRID UNTUK TABEL DAN MONITOR (Kiri: Merah, Kanan: Biru) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* KOLOM SUDUT MERAH */}
            <div className="space-y-4">
              <AthleteInfoCard
                sudut="merah"
                atletData={match?.merah}
                isDarkMode={isDarkMode}
              />
              <StaticAuditTable
                sudut="merah"
                data={auditData.merah}
                isDarkMode={isDarkMode}
              />
              <JudgeLiveIndicator
                sudut="merah"
                monitorData={juriMonitor.merah}
                isDarkMode={isDarkMode}
              />
            </div>

            {/* KOLOM SUDUT BIRU */}
            <div className="space-y-4">
              <AthleteInfoCard
                sudut="biru"
                atletData={match?.biru}
                isDarkMode={isDarkMode}
              />
              <StaticAuditTable
                sudut="biru"
                data={auditData.biru}
                isDarkMode={isDarkMode}
              />
              <JudgeLiveIndicator
                sudut="biru"
                monitorData={juriMonitor.biru}
                isDarkMode={isDarkMode}
              />
            </div>
          </div>
        </div>
      </main>

      <footer
        className={`fixed bottom-0 left-0 right-0 p-4 md:p-6 border-t backdrop-blur-md z-50 ${isDarkMode ? "bg-[#0a0c10]/80 border-white/5" : "bg-white/80 border-slate-200"}`}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center gap-5">
          <div
            className={`px-8 py-2.5 rounded-2xl border-2 font-mono text-4xl font-black text-yellow-500 border-yellow-500/30`}
          >
            {formatTime(timer)}
          </div>
          <div className="flex-1 flex gap-3 w-full">
            <button
              onClick={handleTimerToggle}
              className={`flex-2 py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 ${isActive ? "bg-amber-500" : "bg-green-600"} text-white`}
            >
              {isActive ? (
                <>
                  <Pause size={18} /> Pause
                </>
              ) : (
                <>
                  <Play size={18} /> Mulai
                </>
              )}
            </button>
            <button
              onClick={handleTimerReset}
              className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 font-black uppercase text-xs flex items-center justify-center gap-2"
            >
              <Square size={14} /> Reset
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- SUB COMPONENTS ---

const AthleteInfoCard = ({ sudut, atletData, isDarkMode }) => {
  const isPlaceholder = atletData?.isPlaceholder;
  const nama = atletData?.nama || "---";
  const kontingen = atletData?.kontingen || "KONTINGEN";

  return (
    <div
      className={`p-4 rounded-3xl border-l-[6px] ${sudut === "merah" ? "border-red-600" : "border-blue-600"} ${isDarkMode ? "bg-[#161920]" : "bg-white border shadow-sm"}`}
    >
      <span
        className={`text-[10px] font-black text-white px-2 py-0.5 rounded-full uppercase ${sudut === "merah" ? "bg-red-600" : "bg-blue-600"}`}
      >
        Sudut {sudut}
      </span>
      <h2
        className={`text-xl font-black mt-2 truncate ${isPlaceholder ? "italic opacity-70" : ""}`}
      >
        {isPlaceholder ? <i>{nama}</i> : nama}
      </h2>
      <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
        {atletData?.sekolah ? `${atletData.sekolah} - ` : ""} {kontingen}
      </p>
    </div>
  );
};

const JudgeLiveIndicator = ({ sudut, monitorData, isDarkMode }) => (
  <div
    className={`p-5 rounded-3xl ${isDarkMode ? "bg-[#161920]" : "bg-white border shadow-sm"}`}
  >
    <div className="flex justify-between mb-4 uppercase font-black text-[9px] opacity-40 tracking-widest">
      <span>Monitor Juri {sudut}</span>
      <span className="flex items-center gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />{" "}
        Live
      </span>
    </div>
    <div className="flex justify-around items-center">
      {monitorData.map((val, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <IndicatorBox
            val={val}
            color={sudut === "merah" ? "bg-red-600" : "bg-blue-600"}
            isDarkMode={isDarkMode}
          />
          <span className="text-[9px] font-bold opacity-30 uppercase">
            Juri {i + 1}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const IndicatorBox = ({ val, color, isDarkMode }) => (
  <div
    className={`h-12 w-12 rounded-xl border-[3px] flex items-center justify-center transition-all duration-300 ${val ? `${color} border-white scale-110 shadow-lg` : isDarkMode ? "border-white/5 bg-black/40" : "border-slate-100 bg-slate-50"}`}
  >
    <span
      className={`text-xl font-black ${val ? "text-white" : "text-transparent"}`}
    >
      {val}
    </span>
  </div>
);

const StaticAuditTable = ({ sudut, data, isDarkMode }) => {
  const isMerah = sudut === "merah";
  const scrollRef = React.useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      requestAnimationFrame(() => {
        // Jika dibalik, scroll awal harus berada di paling kiri (data terbaru)
        // Jika normal, scroll ke paling kanan (data terbaru)
        scrollRef.current.scrollLeft = isMerah
          ? scrollRef.current.scrollWidth
          : 0;
      });
    }
  }, [data, isMerah]);

  const stickyBg = isDarkMode ? "bg-[#161920]" : "bg-white";

  return (
    <div
      className={`rounded-3xl border overflow-hidden shadow-xl ${isDarkMode ? "bg-[#161920] border-white/5" : "bg-white border-slate-200"}`}
    >
      <div
        className={`px-6 py-3 flex justify-between items-center ${
          isMerah ? "bg-red-600 flex-row" : "bg-blue-600 flex-row-reverse"
        }`}
      >
        <h3 className="text-white font-black uppercase text-[12px] tracking-widest">
          Score Audit - {sudut}
        </h3>
        <History
          size={16}
          className={`text-white/40 ${!isMerah ? "scale-x-[-1]" : ""}`}
        />
      </div>

      <div
        ref={scrollRef}
        className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-500"
      >
        <table className="w-full border-collapse">
          <thead>
            <tr
              className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? "bg-white/5" : "bg-slate-50"}`}
            >
              {/* JURI POOL - KIRI (Hanya Merah) */}
              {isMerah && (
                <th
                  className={`min-w-20 w-20 p-4 text-left border-b border-white/10 sticky left-0 z-20 ${stickyBg}`}
                >
                  Juri
                </th>
              )}

              {/* LOG DATA ATAU EMPTY STATE */}
              {data.length > 0 ? (
                (isMerah ? data : [...data].reverse()).map((_, idx) => (
                  <th
                    key={idx}
                    className="p-4 text-center border-b border-white/5 min-w-14"
                  >
                    #{isMerah ? idx + 1 : data.length - idx}
                  </th>
                ))
              ) : (
                <th className="p-4 text-center border-b border-white/5 opacity-20 italic font-normal lowercase tracking-normal">
                  no data
                </th>
              )}

              {/* JURI POOL - KANAN (Hanya Biru) */}
              {!isMerah && (
                <th
                  className={`min-w-20 w-20 p-4 text-right border-b border-white/10 sticky right-0 z-20 ${stickyBg}`}
                >
                  Juri
                </th>
              )}
            </tr>
          </thead>

          <tbody className="font-mono font-bold text-center">
            {[1, 2, 3].map((jNum) => (
              <tr
                key={jNum}
                className="border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                {/* HEADER JURI KIRI (Merah) */}
                {isMerah && (
                  <td
                    className={`p-4 text-[10px] text-left uppercase font-sans sticky left-0 z-20 border-r border-white/5 ${stickyBg} ${isDarkMode ? "text-white/50" : "text-slate-500"}`}
                  >
                    Juri {jNum}
                  </td>
                )}

                {/* NILAI JURI / EMPTY PLACEHOLDER */}
                {data.length > 0 ? (
                  (isMerah ? data : [...data].reverse()).map((item, i) => {
                    const nilaiJuri = item[`j${jNum}`];
                    const nilaiSah = item.sah;
                    let textColor = isDarkMode
                      ? "text-white"
                      : "text-slate-800";

                    if (nilaiSah !== null && nilaiJuri !== null) {
                      textColor =
                        nilaiJuri === nilaiSah
                          ? "text-green-500"
                          : "text-red-500 line-through opacity-50";
                    }

                    return (
                      <td
                        key={i}
                        className={`p-4 text-lg min-w-14 border-white/5 ${isMerah ? "border-r" : "border-l"} ${textColor}`}
                      >
                        {nilaiJuri !== null ? nilaiJuri : "—"}
                      </td>
                    );
                  })
                ) : (
                  <td className="p-4 opacity-5 text-xs">—</td>
                )}

                {/* HEADER JURI KANAN (Biru) */}
                {!isMerah && (
                  <td
                    className={`p-4 text-[10px] text-right uppercase font-sans sticky right-0 z-20 border-l border-white/5 ${stickyBg} ${isDarkMode ? "text-white/50" : "text-slate-500"}`}
                  >
                    Juri {jNum}
                  </td>
                )}
              </tr>
            ))}

            {/* BARIS NILAI SAH */}
            <tr className={`${isDarkMode ? "bg-green-500/5" : "bg-green-50"}`}>
              {isMerah && (
                <td
                  className={`p-4 text-[10px] text-left font-black text-green-500 uppercase font-sans sticky left-0 z-20 border-r border-white/5 ${stickyBg}`}
                >
                  Sah
                </td>
              )}

              {data.length > 0 ? (
                (isMerah ? data : [...data].reverse()).map((item, i) => (
                  <td
                    key={i}
                    className={`p-4 text-xl font-black text-green-500 ${isMerah ? "border-r border-white/5" : "border-l border-white/5"}`}
                  >
                    {item.sah !== null ? (
                      item.sah
                    ) : (
                      <span className="opacity-20">—</span>
                    )}
                  </td>
                ))
              ) : (
                <td className="p-4 opacity-10">—</td>
              )}

              {!isMerah && (
                <td
                  className={`p-4 text-[10px] text-right font-black text-green-500 uppercase font-sans sticky right-0 z-20 border-l border-white/5 ${stickyBg}`}
                >
                  Sah
                </td>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DewanPage;
