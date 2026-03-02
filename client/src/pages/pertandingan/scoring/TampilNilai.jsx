/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { scoringHooks } from "../../../hooks/scoringHooks";
import { pertandinganHooks } from "../../../hooks/pertandinganHooks";
import { useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { formatMatchData } from "../../../util/formatMatchData";

const TampilNilai = () => {
  const navigate = useNavigate();
  const { activeMatch, juriSignal, matchState, requestSync, getActiveMatch } =
    scoringHooks();
  const { joinGelanggang } = pertandinganHooks();

  const match = useMemo(() => {
    return (
      formatMatchData(activeMatch) || {
        merah: { nama: "---", kontingen: "---", isPlaceholder: false },
        biru: { nama: "---", kontingen: "---", isPlaceholder: false },
        noPartai: "-",
        kelas: "-",
        babak: "-",
      }
    );
  }, [activeMatch]);

  const gelanggangId =
    location.state?.selectedGelanggang ||
    localStorage.getItem("selectedGelanggang");

  useEffect(() => {
    if (gelanggangId) {
      joinGelanggang(gelanggangId);
      getActiveMatch(gelanggangId);
    } else navigate("/gelanggang-selector");
  }, [gelanggangId, getActiveMatch, joinGelanggang, navigate]);

  const [scoreData, setScoreData] = useState({
    merah: {
      total: 0,
      binaan: [false, false],
      teguran: [false, false],
      peringatan: [false, false, false],
      juri: [null, null, null],
    },
    biru: {
      total: 0,
      binaan: [false, false],
      teguran: [false, false],
      peringatan: [false, false, false],
      juri: [null, null, null],
    },
  });

  // Efek 1: Nyalakan Lampu saat ada sinyal juri masuk
  useEffect(() => {
    const currentMatchId = match?.id || "test-match";

    if (gelanggangId && currentMatchId) {
      requestSync(currentMatchId, gelanggangId);
    }

    if (juriSignal && juriSignal.matchId === currentMatchId) {
      const isBlue = juriSignal.scoreValue > 10;
      const sudut = isBlue ? "biru" : "merah";
      const nilaiAsli = isBlue
        ? juriSignal.scoreValue - 10
        : juriSignal.scoreValue;
      const indexJuri = juriSignal.judgeId - 1;

      // Nyalakan
      setScoreData((prev) => {
        const newScore = { ...prev };
        newScore[sudut].juri[indexJuri] = nilaiAsli;
        return { ...newScore };
      });

      // Matikan otomatis setelah 1.5 detik
      const timer = setTimeout(() => {
        setScoreData((prev) => {
          const resetScore = { ...prev };
          resetScore[sudut].juri[indexJuri] = null;
          return { ...resetScore };
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [gelanggangId, juriSignal, match?.id, requestSync]);

  const [seconds, setSeconds] = useState(120);

  useEffect(() => {
    if (matchState) {
      setScoreData((prev) => ({
        merah: {
          ...prev.merah,
          total: matchState.skor.MERAH,
          // Mapping data hukuman dari array server ke array boolean lokal
          binaan: prev.merah.binaan.map((_, i) =>
            matchState.hukuman.MERAH.binaan.some((h) => h.index === i),
          ),
          teguran: prev.merah.teguran.map((_, i) =>
            matchState.hukuman.MERAH.teguran.some((h) => h.index === i),
          ),
          peringatan: prev.merah.peringatan.map((_, i) =>
            matchState.hukuman.MERAH.peringatan.some((h) => h.index === i),
          ),
        },
        biru: {
          ...prev.biru,
          total: matchState.skor.BIRU,
          binaan: prev.biru.binaan.map((_, i) =>
            matchState.hukuman.BIRU.binaan.some((h) => h.index === i),
          ),
          teguran: prev.biru.teguran.map((_, i) =>
            matchState.hukuman.BIRU.teguran.some((h) => h.index === i),
          ),
          peringatan: prev.biru.peringatan.map((_, i) =>
            matchState.hukuman.BIRU.peringatan.some((h) => h.index === i),
          ),
        },
      }));

      // Update Timer dari server
      setSeconds(matchState.timer.currentTime);
    }
  }, [matchState]);

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const JuriIndicator = ({ nilai, activeColor }) => (
    <div className="flex-1 flex flex-col gap-[0.5vh] h-full">
      <div
        className={`flex-1 border-2 rounded-xl flex items-center justify-center transition-all duration-300 ${
          nilai === 1
            ? `${activeColor} border-white shadow-lg scale-105`
            : "border-white/5 bg-black/20"
        }`}
      >
        <span
          className={`text-[2.5vh] font-black ${nilai === 1 ? "text-white" : "text-white/5"}`}
        >
          1
        </span>
      </div>
      <div
        className={`flex-1 border-2 rounded-xl flex items-center justify-center transition-all duration-300 ${
          nilai === 2
            ? `${activeColor} border-white shadow-lg scale-105`
            : "border-white/5 bg-black/20"
        }`}
      >
        <span
          className={`text-[2.5vh] font-black ${nilai === 2 ? "text-white" : "text-white/5"}`}
        >
          2
        </span>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full bg-[#0a0c10] text-white p-[4vh] flex flex-col font-sans overflow-hidden">
      {matchState.isVerifying && (
        <div className="fixed inset-0 z-50 bg-[#0a0c10]/95 backdrop-blur-xl flex items-center justify-center">
          <div className="text-center w-full max-w-2xl p-10">
            <h2 className="text-amber-500 font-black text-4xl mb-12 uppercase italic tracking-tighter">
              Proses Verifikasi Juri
            </h2>

            <div className="flex justify-around items-end gap-6 h-64">
              {/* Bar Merah */}
              <div className="flex flex-col items-center flex-1">
                <span className="text-4xl font-black mb-4">
                  {matchState.verifikasiResult?.merah}
                </span>
                <div
                  className="w-full bg-red-600 rounded-t-2xl transition-all duration-500"
                  style={{
                    height: `${(matchState.verifikasiResult?.merah / 3) * 100}%`,
                    minHeight: "10px",
                  }}
                />
                <span className="mt-4 font-bold text-red-500 uppercase">
                  Merah
                </span>
              </div>

              {/* Bar Kuning */}
              <div className="flex flex-col items-center flex-1">
                <span className="text-4xl font-black mb-4">
                  {matchState.verifikasiResult?.kuning}
                </span>
                <div
                  className="w-full bg-yellow-500 rounded-t-2xl transition-all duration-500"
                  style={{
                    height: `${(matchState.verifikasiResult?.kuning / 3) * 100}%`,
                    minHeight: "10px",
                  }}
                />
                <span className="mt-4 font-bold text-yellow-500 uppercase">
                  Batal
                </span>
              </div>

              {/* Bar Biru */}
              <div className="flex flex-col items-center flex-1">
                <span className="text-4xl font-black mb-4">
                  {matchState.verifikasiResult?.biru}
                </span>
                <div
                  className="w-full bg-blue-600 rounded-t-2xl transition-all duration-500"
                  style={{
                    height: `${(matchState.verifikasiResult?.biru / 3) * 100}%`,
                    minHeight: "10px",
                  }}
                />
                <span className="mt-4 font-bold text-blue-500 uppercase">
                  Biru
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. HEADER INFORMASI (MODERN ROUNDED STYLE) */}
      <div className="h-[10vh] shrink-0 flex items-center justify-center mb-[2vh] px-[2vw]">
        {/* Grid-cols-3 memastikan Babak tepat di as tengah halaman */}
        <div className="w-3xl grid grid-cols-3 items-center px-5 bg-[#1c1f26]/50 rounded-full border border-white/5 py-3">
          {/* SISI KIRI: PARTAI (Pill Shape) */}
          <div className="flex justify-start">
            <div className="flex flex-col items-center">
              <span className="text-[1.1vh] text-gray-500 font-black uppercase tracking-[0.3em] mb-0.5">
                Partai / Babak
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[2.5vh] font-black text-white leading-none uppercase italic">
                  {match.noPartai || "00"}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/50" />
                <span className="text-[1.8vh] font-bold text-gray-400 uppercase tracking-tighter">
                  {match.babak}
                </span>
              </div>
            </div>
          </div>

          {/* SISI TENGAH: BABAK (Pill Shape Highlight) */}
          <div className="flex justify-center border border-y-0 border-x-white/10">
            <div className="flex flex-col items-center">
              <span className="text-[1.1vh] text-white font-black uppercase tracking-[0.5em] mb-0.5">
                Ronde
              </span>
              <span className="text-[3.8vh] font-black text-white leading-none">
                {matchState?.ronde || "1"}
              </span>
            </div>
          </div>

          {/* SISI KANAN: KATEGORI (Pill Shape) */}
          <div className="flex justify-end">
            <div className="flex flex-col items-center">
              <span className="text-[1.1vh] text-gray-500 font-black uppercase tracking-[0.2em] mb-0.5">
                Kelas / Kategori
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[2.2vh] font-black text-white leading-none uppercase italic">
                  {match.kelas} {match.jenkel}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/50" />
                <span className="text-[1.8vh] font-bold text-gray-400 uppercase tracking-tighter">
                  {match.usia}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1. HEADER (Fixed Height berdasarkan Viewport) */}
      <div className="h-[15vh] shrink-0 flex justify-between items-center gap-6 mb-[2vh]">
        {/* Sudut Merah */}
        <AthleteInfoCard sudut="merah" atletData={match?.merah} />
        {/* TIMER TENGAH */}
        <div className="shrink-0 flex flex-col items-center">
          <div className="bg-[#1c1f26] border-[0.4vh] border-yellow-500 px-[3vw] py-[1vh] rounded-[2vh] shadow-[0_0_30px_rgba(234,179,8,0.3)]">
            <span className="text-5xl font-mono font-black text-yellow-500">
              {formatTime(seconds)}
            </span>
          </div>
        </div>

        {/* Sudut Biru */}
        <AthleteInfoCard sudut="biru" atletData={match?.biru} />
      </div>

      {/* 2. MAIN AREA (Flexible Height) */}
      <div className="flex-1 min-h-0 flex gap-[2vw]">
        {/* KONTEN KIRI (MERAH) */}
        <div className="flex-1 flex flex-col gap-[2vh]">
          {/* Skor & Pelanggaran */}
          <div className="flex-1 flex gap-[1vw] min-h-0">
            <div className="flex-3 bg-[#1c1f26] border-[0.5vh] border-red-600 rounded-[3vh] flex items-center justify-center shadow-inner relative overflow-hidden">
              <span className="text-[25vh] font-black leading-none text-red-500 select-none">
                {scoreData.merah.total}
              </span>
            </div>
            {/* Pelanggaran */}
            <div className="flex-1 flex flex-col gap-[1vh]">
              <div className="flex-1 grid grid-cols-2 gap-[0.5vh]">
                {scoreData.merah.binaan.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-yellow-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-yellow-500 text-black shadow-lg" : "text-yellow-500/20"}`}
                  >
                    B{i + 1}
                  </div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-2 gap-[0.5vh]">
                {scoreData.merah.teguran.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-orange-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-orange-500 text-white shadow-lg" : "text-orange-500/20"}`}
                  >
                    T{i + 1}
                  </div>
                ))}
              </div>
              <div className="flex-2 grid grid-cols-1 gap-[0.5vh]">
                {scoreData.merah.peringatan.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-red-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-red-500 text-white shadow-lg" : "text-red-500/20"}`}
                  >
                    P{i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Indikator Juri */}
          <div className="h-[20vh] shrink-0 flex flex-col gap-[1vh]">
            <div className="flex gap-[1vw] h-full">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex-1 flex flex-col gap-[0.5vh]">
                  <span className="text-center text-sm font-black text-gray-600 uppercase tracking-tighter">
                    Juri {i + 1}
                  </span>
                  <JuriIndicator
                    nilai={scoreData.merah.juri[i]}
                    activeColor="bg-red-600"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* KONTEN KANAN (BIRU) */}
        <div className="flex-1 flex flex-col gap-[2vh]">
          {/* Skor & Pelanggaran */}
          <div className="flex-1 flex gap-[1vw] min-h-0">
            {/* Pelanggaran */}
            <div className="flex-1 flex flex-col gap-[1vh]">
              <div className="flex-1 grid grid-cols-2 gap-[0.5vh]">
                {scoreData.biru.binaan.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-yellow-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-yellow-500 text-black shadow-lg" : "text-yellow-500/20"}`}
                  >
                    B{i + 1}
                  </div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-2 gap-[0.5vh]">
                {scoreData.biru.teguran.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-orange-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-orange-500 text-white shadow-lg" : "text-orange-500/20"}`}
                  >
                    T{i + 1}
                  </div>
                ))}
              </div>
              <div className="flex-2 grid grid-cols-1 gap-[0.5vh]">
                {scoreData.biru.peringatan.map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-2 border-red-500/20 flex items-center justify-center text-md font-bold ${v ? "bg-blue-600 text-white shadow-lg" : "text-red-500/20"}`}
                  >
                    P{i + 1}
                  </div>
                ))}
              </div>
            </div>
            {/* Kotak Skor Utama */}
            <div className="flex-3 bg-[#1c1f26] border-[0.5vh] border-blue-600 rounded-[3vh] flex items-center justify-center shadow-inner relative overflow-hidden">
              <span className="text-[25vh] font-black leading-none text-blue-500 select-none">
                {scoreData.biru.total}
              </span>
            </div>
          </div>
          {/* Indikator Juri */}
          <div className="h-[20vh] shrink-0 flex flex-col gap-[1vh]">
            <div className="flex gap-[1vw] h-full">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex-1 flex flex-col gap-[0.5vh]">
                  <span className="text-center text-sm font-black text-gray-600 uppercase tracking-tighter">
                    Juri {i + 1}
                  </span>
                  <JuriIndicator
                    nilai={scoreData.biru.juri[i]}
                    activeColor="bg-blue-600"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AthleteInfoCard = ({ sudut, atletData }) => {
  const isPlaceholder = atletData?.isPlaceholder;
  const nama = atletData?.nama || "---";
  const kontingen = atletData?.kontingen || "KONTINGEN";

  return (
    <div
      className={`w-full p-4 rounded-3xl ${sudut === "merah" ? "border-red-600 border-l-[6px]" : "border-blue-600 border-r-[6px] text-right"} bg-[#161920]`}
    >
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

export default TampilNilai;
