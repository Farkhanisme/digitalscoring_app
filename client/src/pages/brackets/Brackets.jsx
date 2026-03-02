import { useRef, useEffect, useState, useMemo } from "react";
import PropTypes from "prop-types";
// Import pustaka untuk konversi dan ZIP
import * as htmlToImage from "html-to-image";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// Asumsi path import ini benar
import { hurufKapital } from "../../util/capitalize.jsx";
import "../../assets/styles/jquery.bracket-world.css";

const TARGET_HEIGHTS = {
  10: 930,
  9: 940,
  8: 440,
  7: 430,
  6: 450,
  5: 450,
  4: 220,
  3: 225,
  2: 200,
  1: 200,
};

// ------------------------------------
// 🛠️ UTILITY FUNCTION: groupByCombinedKeys
// ------------------------------------
const groupByCombinedKeys = (array) => {
  return array.reduce((acc, obj) => {
    const usia = String(obj.k_usia || "").toLowerCase();
    const jenkel = String(obj.jenkel || "").toLowerCase();
    const kelas = String(obj.kelas || "").toLowerCase();
    const combinedKey = `${usia}_${jenkel}_${kelas}`;
    acc[combinedKey] = acc[combinedKey] || [];
    acc[combinedKey].push(obj);
    return acc;
  }, {});
};

// ------------------------------------
// 🎯 KOMPONEN: BracketDisplay
// ------------------------------------
// Menerima ref dari induk (BracketGroupView)
const BracketDisplay = ({ teams, groupName, bracketRef }) => {
  const localBracketRef = useRef(null);
  const containerRef = bracketRef; // Menggunakan ref yang dikirim dari Induk

  // --- LOGIKA PENANGANAN BYE ---
  let displayTeams = teams;
  let teamsLength = teams.length;
  const initialLength = teams.length; // teams.length yang asli

  if (teams.length === 1) {
    const byeParticipant = {
      id: "BYE",
      nama_atlet: "BYE",
      kontingen: "",
      urut: 2,
    };
    displayTeams = [teams[0], byeParticipant];
    teamsLength = 2;
  }

  const canDisplayBracket = teamsLength >= 2;
  // let bracketHeight = "10px";
  // if (canDisplayBracket) {
  //   const heightPerTeam = 220;
  //   const calculatedHeight = (teamsLength / 2) * heightPerTeam;
  //   bracketHeight = `${Math.max(10, calculatedHeight)}px`;
  // }

  const bracketHeight = useMemo(() => {
    if (!canDisplayBracket) {
      return "10px";
    }

    let calculatedHeight = TARGET_HEIGHTS[initialLength];

    if (!calculatedHeight) {
      const defaultHeightPerTeam = 150;
      calculatedHeight = (teamsLength / 2) * defaultHeightPerTeam;
    }

    return `${Math.max(10, calculatedHeight)}px`;
  }, [initialLength, teamsLength, canDisplayBracket]);

  useEffect(() => {
    if (localBracketRef.current && canDisplayBracket) {
      if (typeof window.$.fn.bracket !== "function") {
        console.error("jQuery Bracket plugin not loaded.");
        return;
      }

      window.$(localBracketRef.current).empty();

      const teamData = displayTeams.map((t) => ({
        name: t.nama_atlet === "BYE" ? "BYE" : `${hurufKapital(t.nama_atlet)}`,
        // seed: t.urut,
      }));

      // Inisialisasi jQuery Bracket
      window.$(localBracketRef.current).bracket({
        teamNames: teamData,
        teams: teamsLength,
        height: bracketHeight,
        teamWidth: 500,
        scale: "0.45",
        rectFill: "#006400",
        bgcolor: "#fff",
        horizontal: 0,
        icons: false,
      });
    }
  }, [teams, teamsLength, canDisplayBracket, displayTeams, bracketHeight]);

  // --- FUNGSI DOWNLOAD SATUAN ---
  // const handleDownloadBracket = async () => {
  //   if (!containerRef.current) return;
  //   const filename = `${groupName.replace(/[^a-zA-Z0-9]/g, "_")}_Bracket.png`;

  //   try {
  //     const dataUrl = await htmlToImage.toPng(containerRef.current, {
  //       pixelRatio: 2,
  //       backgroundColor: "#ffffff",
  //     });

  //     const a = document.createElement("a");
  //     a.href = dataUrl;
  //     a.download = filename;
  //     document.body.appendChild(a);
  //     a.click();
  //     document.body.removeChild(a);
  //   } catch (error) {
  //     console.error("Gagal mengunduh bagan:", error);
  //     alert("Gagal mengunduh bagan. Coba lagi.");
  //   }
  // };
  // --- END DOWNLOAD SATUAN ---

  return (
    <div
      ref={containerRef}
      className="border p-2 rounded-md bg-white shadow-sm print:break-before-right"
    >
      <div className="flex justify-between items-center border-b pb-1">
        <h6 className="font-semibold text-gray-800">{groupName}</h6>
        {/* {canDisplayBracket && (
          <button
            onClick={handleDownloadBracket}
            className="bg-blue-500 hover:bg-blue-600 text-white text-xs py-1 px-3 rounded shadow transition duration-150 ease-in-out print:hidden"
            aria-label={`Unduh bagan untuk ${groupName}`}
          >
            ⬇️ Unduh Gambar
          </button>
        )} */}
      </div>

      {canDisplayBracket ? (
        <div
          ref={localBracketRef}
          className="w-full overflow-x-scroll p-2"
          style={{ minHeight: "10px" }}
        ></div>
      ) : (
        <p className="text-red-500 text-sm mt-2">
          Minimal 1 peserta diperlukan. Saat ini: {teams.length} peserta.
        </p>
      )}
    </div>
  );
};

BracketDisplay.propTypes = {
  teams: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      nama_atlet: PropTypes.string.isRequired,
      kontingen: PropTypes.string,
    })
  ).isRequired,
  groupName: PropTypes.string.isRequired,
  bracketRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
};

// ------------------------------------
// 🎯 KOMPONEN UTAMA HALAMAN: BracketGroupView
// ------------------------------------
const BracketGroupView = ({ allItems }) => {
  // Objek untuk menyimpan semua referensi bagan
  const bracketRefs = useRef({});
  const [isDownloading, setIsDownloading] = useState(false);

  if (!allItems || allItems.length === 0) {
    return (
      <div className="p-10">
        <h2 className="text-2xl font-bold mb-5">Semua Bagan Peserta</h2>
        <p className="mt-5 text-gray-600">
          Tidak ada data peserta untuk ditampilkan.
        </p>
      </div>
    );
  }

  const groupedParticipants = groupByCombinedKeys(allItems);

  // --- FUNGSI DOWNLOAD SEMUA ---
  const handleDownloadAllBrackets = async () => {
    setIsDownloading(true);
    const zip = new JSZip();

    try {
      // Dapatkan semua kunci yang memiliki referensi DOM (element)
      const keysToDownload = Object.keys(bracketRefs.current).filter(
        (key) => bracketRefs.current[key] // Pastikan ref tidak null
      );

      // Iterasi dan konversi setiap bagan
      const downloadPromises = keysToDownload.map(async (key) => {
        const element = bracketRefs.current[key];

        // Objek pemetaan (kunci disesuaikan agar mudah dicocokkan dengan key string)
        const finalUsiaMap = {
          USIA_DINI: "1",
          PRA_REMAJA: "2",
          REMAJA: "3",
        };
        const finalJenkelMap = {
          PUTRA: "1",
          PUTRI: "2",
        };

        // 1. Ubah key ke huruf kapital dan pastikan pemisah adalah underscore
        const processedKey = key.toUpperCase().replace(/\s/g, "_");

        // 2. Cari bagian-bagian Kunci yang sesuai

        // a. Temukan Kunci Usia (misal: 'USIA_DINI' atau 'REMAJA')
        let usiaKey = Object.keys(finalUsiaMap).find((name) =>
          processedKey.includes(name)
        );

        // b. Temukan Kunci Jenis Kelamin (misal: 'PUTRA' atau 'PUTRI')
        let jenkelKey = Object.keys(finalJenkelMap).find((name) =>
          processedKey.includes(name)
        );

        // c. Ambil Kelas (Ambil bagian yang tidak tercakup oleh Usia dan Jenkel)
        // Asumsi: Nama Kelas berada di ujung key dan mungkin memiliki prefiks.
        const keyParts = key.toUpperCase().split("_");

        // Asumsi: Bagian Kelas adalah bagian ketiga (index 2) dan mungkin diikuti yang lain
        let kelasKeyRaw = keyParts.slice(2).join("_");

        // Hapus prefiks 'KELAS' dan pemisah yang mungkin ada
        let finalKelas = kelasKeyRaw
          .replace("KELAS-", "") // Hapus 'KELAS-'
          .replace("KELAS_", ""); // Hapus 'KELAS_'

        // 3. Tentukan nilai akhir
        const finalUsia = usiaKey ? finalUsiaMap[usiaKey] : "99";
        const finalJenkel = jenkelKey ? finalJenkelMap[jenkelKey] : "9";

        // 4. Susun Nama File Akhir: USIA-KELAS-JENKEL
        // Contoh: 3-A-1
        const groupTitle = `${finalUsia}-${finalKelas}-${finalJenkel}`;

        // ... (sisa logika konversi dan zip)
        const dataUrl = await htmlToImage.toPng(element, {
          pixelRatio: 2,
          backgroundColor: "#ffffff",
        });

        const base64Data = dataUrl.split(",")[1];
        zip.file(`${groupTitle}.png`, base64Data, { base64: true });

        return true;
      });

      // Tunggu semua konversi selesai
      await Promise.all(downloadPromises);

      // Buat file ZIP
      const zipBlob = await zip.generateAsync({ type: "blob" });

      // Memicu unduhan
      saveAs(zipBlob, "Semua_Bagan_Tanding.zip");
    } catch (error) {
      console.error("Gagal membuat atau mengunduh ZIP:", error);
      alert("Gagal mengunduh semua bagan. Cek konsol untuk detail.");
    } finally {
      setIsDownloading(false);
    }
  };
  // --- END FUNGSI DOWNLOAD SEMUA ---

  return (
    <div className="p-3 md:p-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Semua Bagan Peserta</h2>
        {/* Tombol Download Semua */}
        {Object.keys(groupedParticipants).length > 0 && (
          <button
            onClick={handleDownloadAllBrackets}
            disabled={isDownloading}
            className={`px-4 py-2 rounded-lg text-white font-medium shadow-md transition duration-150 ${
              isDownloading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {isDownloading
              ? "Sedang Mengunduh..."
              : "⬇️ Unduh Semua Bagan (ZIP)"}
          </button>
        )}
      </div>

      <div className="space-y-6">
        {Object.entries(groupedParticipants).map(
          ([combinedKey, participants]) => {
            const firstParticipant = participants[0];
            const usia = hurufKapital(firstParticipant.k_usia);
            const jenkel = hurufKapital(firstParticipant.jenkel);
            const kelas = hurufKapital(firstParticipant.kelas);
            const groupTitle = `${usia} / ${jenkel} / ${kelas}`;

            return (
              <div key={combinedKey} className="font-bold">
                <BracketDisplay
                  teams={participants}
                  groupName={groupTitle}
                  // Meneruskan referensi ke BracketDisplay
                  bracketRef={(el) => (bracketRefs.current[combinedKey] = el)}
                />
              </div>
            );
          }
        )}
      </div>
    </div>
  );
};

BracketGroupView.propTypes = {
  allItems: PropTypes.arrayOf(
    PropTypes.shape({
      k_usia: PropTypes.string.isRequired,
      jenkel: PropTypes.string.isRequired,
      kelas: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default BracketGroupView;
