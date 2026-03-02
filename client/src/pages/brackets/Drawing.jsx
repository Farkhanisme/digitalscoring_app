/* eslint-disable no-undef */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from "react";
import { drawingHooks } from "../../hooks/drawingHooks";
import "../../assets/styles/jquery.bracket-world.css";
import { hurufKapital } from "../../util/capitalize.jsx";

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Pertukaran elemen
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

function Drawing() {
  const { atlets, categories, findCategory, reqAtlet, updateUrutanBagan } =
    drawingHooks();

  const k_usia = ["Usia Dini", "Pra Remaja", "Remaja"];
  const jenkels = ["Putra", "Putri"];

  const [kusia, setKusia] = useState("");
  const [jenkel, setJenkel] = useState("");
  const [kelas, setKelas] = useState(""); // Nilai harus string, bukan array

  const [sparticipants, setSparticipant] = useState([]);
  const [isShuffling, setIsShuffling] = useState(false);

  const bracketRef = useRef(null);
  const SHUFFLE_DURATION = 5000; // Durasi animasi acak (5 detik)
  const shuffleIntervalRef = useRef(null);
  const shuffleTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (shuffleIntervalRef.current) {
        clearInterval(shuffleIntervalRef.current);
        shuffleIntervalRef.current = null;
      }
      if (shuffleTimeoutRef.current) {
        clearTimeout(shuffleTimeoutRef.current);
        shuffleTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (atlets && atlets.length > 0) {
      const names = atlets.map((atlet) => ({
        ...atlet,
      }));

      setSparticipant(names);
      // console.log(
      //   "Participants list initialized/updated with new atlets data."
      // );
    } else {
      setSparticipant([]);
    }
  }, [atlets]);

  useEffect(() => {
    if (kusia !== "" && jenkel !== "") {
      findCategory(kusia, jenkel);
    }
  }, [kusia, jenkel]);

  useEffect(() => {
    if (kusia !== "" && jenkel !== "" && kelas !== "") {
      reqAtlet(kusia, jenkel, kelas);
    }
  }, [kusia, jenkel, kelas]);

  const updateBracket = (teams) => {
    let bracketHeight = "10px";
    let bracketScale = 0.4;
    let heightPerTeam = 250;

    if (teams.length < 3) {
      heightPerTeam = 250;
    } else if (teams.length < 6) {
      heightPerTeam = 180;
    } else if (teams.length < 7) {
      heightPerTeam = 130;
    } else if (teams.length < 9) {
      heightPerTeam = 120;
    } else if (teams.length < 13) {
      heightPerTeam = 180;
    } else {
      heightPerTeam = 250;
    }

    // if (teams.length < 3) {
    //   heightPerTeam = 250;
    // }

    if (teams.length < 5) {
      bracketScale = 0.5;
    } else if (teams.length > 9) {
      bracketScale = 0.35;
    }

    const calculatedHeight = (teams.length / 2) * heightPerTeam;
    bracketHeight = `${Math.max(10, calculatedHeight)}px`;

    if (teams.length === 0) return;

    if (!$(bracketRef.current).bracket) {
      console.error("jQuery Bracket plugin is not functional.");
      return;
    }

    $(bracketRef.current).bracket({
      teamNames: teams.map((t, index) => ({
        name: hurufKapital(t.nama_atlet),
        seed: index + 1,
      })),
      teams: teams.length,
      height: bracketHeight,
      teamWidth: 500,
      scale: bracketScale,
      rectFill: "#006400",
      bgcolor: "#fff",
      horizontal: 0,
      icons: false,
    });
  };

  useEffect(() => {
    if (sparticipants.length > 0) {
      updateBracket(sparticipants);
    }
  }, [sparticipants]);

  const handleShuffle = () => {
    if (isShuffling || sparticipants.length < 2) return;

    setIsShuffling(true);

    const finalShuffled = shuffleArray(sparticipants);

    if (shuffleIntervalRef.current) clearInterval(shuffleIntervalRef.current);
    if (shuffleTimeoutRef.current) clearTimeout(shuffleTimeoutRef.current);

    shuffleIntervalRef.current = setInterval(() => {
      setSparticipant(shuffleArray(sparticipants));
    }, 100);

    shuffleTimeoutRef.current = setTimeout(() => {
      if (shuffleIntervalRef.current) {
        clearInterval(shuffleIntervalRef.current);
        shuffleIntervalRef.current = null;
      }
      shuffleTimeoutRef.current = null;
      setSparticipant(finalShuffled);
      setIsShuffling(false);
    }, SHUFFLE_DURATION);
  };

  const handleSave = () => {
    if (sparticipants.length === 0) return;

    const updatesArray = sparticipants
      .filter((participant) => participant.id !== "BYE")
      .map((participant, index) => ({
        id: participant.id,
        urutan: index + 1,
      }));

    updateUrutanBagan(updatesArray).catch((error) => {
      alert("Gagal menyimpan urutan: " + error.message);
      console.error("Save error:", error);
    });
  };

  return (
    <div className="flex flex-col h-11/12 p-10">
      <h2 className="text-3xl font-bold underline mb-5 shrink-0">
        Drawing Peserta Tanding
      </h2>
      <div className="flex grow">
        <div className="w-1/4 border-r pr-5 flex flex-col h-full">
          {/* Kontrol Filter (Shrink-0 agar tidak ikut di-scroll) */}
          <div className="mb-4 flex flex-wrap gap-3 shrink-0">
            {/* Dropdown Kategori Usia */}
            <div>
              <span className="font-medium text-gray-700 block mb-1 text-sm">
                Kategori Usia:
              </span>
              <select
                value={kusia}
                onChange={(e) => setKusia(e.target.value)}
                className="
          block w-full p-2 text-sm border-2 rounded 
          border-gray-300 text-gray-800 
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          transition duration-150 ease-in-out cursor-pointer
        "
              >
                <option value="">Pilih Usia</option>
                {k_usia.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Jenis Kelamin (Jenkel) */}
            <div>
              <span className="font-medium text-gray-700 block mb-1 text-sm">
                Jenis Kelamin:
              </span>
              <select
                value={jenkel}
                onChange={(e) => setJenkel(e.target.value)}
                className="
          block w-full p-2 text-sm border-2 rounded 
          border-gray-300 text-gray-800 
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          transition duration-150 ease-in-out cursor-pointer
        "
              >
                <option value="">Pilih Jenkel</option>
                {jenkels.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Kelas Tanding */}
            <div>
              <span className="font-medium text-gray-700 block mb-1 text-sm">
                Kelas Tanding:
              </span>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="
          block w-full p-2 text-sm border-2 rounded 
          border-gray-300 text-gray-800 
          focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600
          transition duration-150 ease-in-out cursor-pointer
        "
              >
                <option value="">Pilih Kelas</option>
                {categories.map((item, index) => (
                  <option key={item.kelas || index} value={item.kelas}>
                    {item.kelas}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tombol Aksi (Shrink-0 agar tidak ikut di-scroll) */}
          <div className="flex gap-2 justify-start mb-4 shrink-0">
            <button
              onClick={handleSave}
              disabled={isShuffling || sparticipants.length === 0}
              className={`
        font-medium rounded text-sm px-4 py-2 // <--- Padding diperbaiki
        transition duration-150 ease-in-out
        bg-white border-2
        
        ${
          isShuffling || sparticipants.length === 0
            ? // Disabled State
              "border-gray-300 text-gray-400 cursor-not-allowed"
            : // Active State (Outline Green)
              "border-green-600 text-green-600 hover:bg-green-50 active:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500" // <--- Teks warna hijau ditambahkan
        }
      `}
            >
              Simpan Urutan
            </button>
            {/* Tombol Acak Peserta (Outline Biru) */}
            <button
              onClick={handleShuffle}
              disabled={isShuffling || sparticipants.length < 2}
              className={`
        font-medium rounded text-sm px-4 py-2 // <--- Padding diperbaiki
        transition duration-150 ease-in-out
        bg-white border-2
        
        ${
          isShuffling || sparticipants.length < 2
            ? // Disabled/Shuffling State
              "border-gray-300 text-gray-400 cursor-not-allowed"
            : // Active State (Outline Blue)
              "border-blue-600 text-blue-600 hover:bg-blue-50 active:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" // <--- Teks warna biru ditambahkan
        }
      `}
            >
              {isShuffling ? "Mengacak..." : "Acak Peserta"}
            </button>
          </div>

          {/* List Peserta (Mengisi Sisa Ruang & Bisa Di-scroll) */}
          <div className="grow overflow-y-auto mt-2 h-0">
            {" "}
            {/* Mengganti h-[200px] dengan flex-grow */}
            <h3 className="font-bold mb-1 sticky top-0 bg-white z-10 py-1 text-gray-800">
              Daftar Peserta ({sparticipants.length} orang)
            </h3>
            <ul style={{ listStyleType: "none", padding: 0 }}>
              {sparticipants.map((name, index) => (
                <li
                  key={name + index}
                  className={`
            p-2.5 my-1 border rounded-lg 
            font-bold text-md
            transition-all duration-300 ease-in-out
            
            ${
              isShuffling
                ? // Shuffling State: Biru halus
                  "border-blue-400 bg-blue-50 text-blue-800 animate-pulse"
                : // Normal State: Minimalis
                  "border-gray-300 bg-white hover:border-blue-300 hover:shadow-sm"
            }
          `}
                >
                  <span className="font-bold">{index + 1} </span>
                  {hurufKapital(name.nama_atlet)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Area Drawing Bracket */}
        <div
          id="bracket"
          ref={bracketRef}
          className="w-3/4 flex items-center justify-center pl-5 font-bold"
        ></div>
      </div>
    </div>
  );
}

export default Drawing;
