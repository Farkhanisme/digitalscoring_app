import { useRef, useEffect, useState, useMemo } from "react"; // Tambahkan useMemo
import PropTypes from "prop-types";
import { hurufKapital } from "../../util/capitalize.jsx";
import "../../assets/styles/jquery.bracket-world.css";
import { useJadwal } from "../../context/JadwalContext";
import EditableInput from "../../components/EditableInput.jsx";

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
// 🛠️ UTILITY FUNCTION: getInitialBabak
// ------------------------------------
const getInitialBabak = (length) => {
  if (length > 8) {
    return "Penyisihan";
  } else if (length >= 5 && length <= 8) {
    return "Perempat Final";
  } else if (length >= 3 && length <= 4) {
    return "Semi Final";
  } else if (length >= 1 && length <= 2) {
    return "Final";
  }
  return "Penyisihan"; // Default
};

// ------------------------------------
// 🛠️ DATA KONSTAN: TARGET_HEIGHTS (Dipindahkan ke luar komponen)
// ------------------------------------
const TARGET_HEIGHTS = {
  10: 910,
  9: 900,
  8: 440,
  7: 420,
  6: 450,
  5: 450,
  4: 220,
  3: 225,
  2: 200,
  1: 200,
};

// ------------------------------------
// 🎯 KOMPONEN: BracketDisplay (Dioptimalkan)
// ------------------------------------
const BracketDisplay = ({ teams, groupName, bracketRef }) => {
  const localBracketRef = useRef(null);
  const containerRef = bracketRef;

  const initialBabak = getInitialBabak(teams.length);
  const [selectedBabak, setSelectedBabak] = useState(
    initialBabak === "Semi Final" ? "Semi-final" : initialBabak,
  );

  const handleBabakClick = (babak) => {
    setSelectedBabak(babak);
  };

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

  // --- PERBAIKAN LAG: Hitung Tinggi dengan useMemo ---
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

  // --- Efek untuk inisialisasi jQuery Bracket ---
  useEffect(() => {
    if (localBracketRef.current && canDisplayBracket) {
      if (typeof window.$.fn.bracket !== "function") {
        console.error("jQuery Bracket plugin not loaded.");
        return;
      }

      window.$(localBracketRef.current).empty();

      const teamData = displayTeams.map((t) => ({
        name:
          t.nama_atlet === "BYE"
            ? "BYE"
            : `${hurufKapital(t.nama_atlet)} (${t.id}) (${t.no_partai})`,
        seed: t.urut,
      }));

      // Inisialisasi jQuery Bracket
      window.$(localBracketRef.current).bracket({
        teamNames: teamData,
        teams: teamsLength,
        height: bracketHeight, // Menggunakan nilai yang sudah di-memoize
        teamWidth: 550,
        scale: "0.4",
        rectFill: "#4a4a4a",
        bgcolor: "#fff",
        horizontal: 0,
        icons: false,
      });
    }
  }, [teams, teamsLength, canDisplayBracket, displayTeams, bracketHeight]);
  // Dependency sekarang mencakup bracketHeight yang di-memoize

  return (
    <div
      ref={containerRef}
      className="border p-2 rounded-md bg-white shadow-sm print:break-before-right"
    >
      <div className="flex justify-between items-center border-b pb-2">
        <h6 className="font-semibold text-gray-800">{groupName}</h6>
        <div className="space-x-1.5">
          {["Penyisihan", "Perempat Final", "Semi-final", "Final"].map(
            (babak) => (
              <button
                key={babak}
                className={`
        px-3 py-1 text-xs font-medium rounded-full transition duration-150
        ${
          selectedBabak === babak
            ? "bg-green-500 text-white shadow-lg scale-[1.05]"
            : "text-green-700 hover:bg-green-100"
        }
      `}
                onClick={() => handleBabakClick(babak)}
              >
                {babak}
              </button>
            ),
          )}
        </div>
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
    }),
  ).isRequired,
  groupName: PropTypes.string.isRequired,
  bracketRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
};

// ------------------------------------
// 🎯 KOMPONEN UTAMA HALAMAN: BuatJadwal
// ------------------------------------
const BuatJadwal = ({ allItems }) => {
  const { totalPartaiSaatIni, partaiSaatIni, sendJadwal, editJadwal } =
    useJadwal();

  // PERBAIKAN 1: Gunakan useMemo untuk data tabel
  const partai = useMemo(() => {
    if (partaiSaatIni && partaiSaatIni.length > 0) {
      // Pastikan kita membuat salinan array
      return partaiSaatIni.map((p) => ({ ...p }));
    }
    return [];
  }, [partaiSaatIni]);

  // console.log(partai);

  // Hapus useEffect yang lama, ganti dengan useMemo ini.

  // State Formulir
  const [formData, setFormData] = useState({
    noPartai: "0",
    babak: "",
    sudutMerah: "",
    sudutBiru: "",
    partaiLawan1: "",
    partaiLawan2: "",
  });

  // PERBAIKAN 2: Logic inisialisasi Form (Dipicu oleh Socket.IO update)
  useEffect(() => {
    // const initialBabak = getInitialBabak(allItems.length);

    setFormData((prevData) => ({
      ...prevData,
      noPartai: Math.max(0, totalPartaiSaatIni || 0) + 1,
      // babak: initialBabak,
    }));
  }, [totalPartaiSaatIni, allItems.length]); // Dipicu saat totalPartaiSaatIni dari Socket.IO berubah

  // Fungsi untuk menangani perubahan pada input field
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    sendJadwal(formData); // Kirim data jadwal

    // PERBAIKAN 3: Reset formulir: Hanya reset input yang diisi, biarkan
    // noPartai dan babak di-update oleh useEffect setelah Socket.IO merespons.
    setFormData((prevData) => ({
      ...prevData,
      sudutMerah: "",
      sudutBiru: "",
      partaiLawan1: "",
      partaiLawan2: "",
    }));

    // Hapus alert
    // alert(`Formulir berhasil disubmit!\nNama: ${formData.noPartai}\nEmail: ${formData.babak}`);
  };

  const handleUpdateData = async (id, dataField, newValue) => {
    editJadwal(id, dataField, newValue);
  };

  const bracketRefs = useRef({});

  // PERBAIKAN 4: Gunakan useMemo untuk groupedParticipants
  const groupedParticipants = useMemo(() => {
    return groupByCombinedKeys(allItems);
  }, [allItems]);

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

  return (
    // Kontainer utama menggunakan Flexbox
    <div className="flex h-[90%] overflow-hidden">
      {/* ⬅️ KOLOM KIRI: Bagan (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 border-r border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-5">
          Semua Bagan Peserta
        </h2>

        <div className="space-y-6">
          {Object.entries(groupedParticipants).map(
            ([combinedKey, participants]) => {
              const firstParticipant = participants[0];
              const usia = hurufKapital(firstParticipant.k_usia);
              const jenkel = hurufKapital(firstParticipant.jenkel);
              const kelas = hurufKapital(firstParticipant.kelas);
              const groupTitle = `${usia} / ${jenkel} / ${kelas}`;

              return (
                <div key={combinedKey}>
                  <BracketDisplay
                    teams={participants}
                    groupName={groupTitle}
                    bracketRef={(el) => (bracketRefs.current[combinedKey] = el)}
                  />
                </div>
              );
            },
          )}
        </div>
      </div>

      {/* ➡️ KOLOM KANAN: Formulir (Non-Scrollable) */}
      <div className="w-96 flex-none p-4 bg-white shadow-lg overflow-y-scroll">
        <h3 className="text-xl font-bold mb-4 text-gray-800 text-center">
          Formulir Pembuatan Jadwal
        </h3>
        <div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nomor Partai (Read-Only/Auto) */}
            <div className="flex flex-col">
              <label
                htmlFor="noPartai"
                className="block text-sm font-semibold text-gray-700 mb-1"
              >
                Nomor Partai (Partai saat ini: {totalPartaiSaatIni}):
              </label>
              <input
                type="text"
                id="noPartai"
                name="noPartai"
                value={formData.noPartai}
                readOnly
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 cursor-not-allowed sm:text-sm"
              />
            </div>

            {/* Babak (Tombol) */}
            <div className="flex flex-col">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Pilih Babak Pertandingan:
              </label>
              <div className="flex flex-wrap gap-2">
                {["Penyisihan", "Perempat Final", "Semi Final", "Final"].map(
                  (babak) => (
                    <button
                      key={babak}
                      type="button"
                      onClick={() =>
                        handleChange({
                          target: { name: "babak", value: babak },
                        })
                      }
                      className={`
                    px-3 py-1 text-xs font-medium rounded-full transition duration-150
                    ${
                      formData.babak === babak
                        ? "bg-indigo-600 text-white shadow-lg scale-[1.05]"
                        : "bg-gray-200 text-gray-700 hover:bg-indigo-100"
                    }
                `}
                    >
                      {babak}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex flex-col">
                <label
                  htmlFor="sudutMerah"
                  className="block text-sm font-semibold text-red-600 mb-1"
                >
                  Sudut Merah:
                </label>
                <input
                  type="text"
                  id="sudutMerah"
                  name="sudutMerah"
                  value={formData.sudutMerah}
                  onChange={handleChange}
                  placeholder="ID Atlet Merah"
                  className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                />
              </div>

              <div className="flex-1 flex flex-col">
                <label
                  htmlFor="sudutBiru"
                  className="block text-sm font-semibold text-blue-600 mb-1"
                >
                  Sudut Biru:
                </label>
                <input
                  type="text"
                  id="sudutBiru"
                  name="sudutBiru"
                  value={formData.sudutBiru}
                  onChange={handleChange}
                  placeholder="ID Atlet Biru"
                  className="mt-1 block w-full px-3 py-2 border border-blue-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex flex-col">
                <label
                  htmlFor="partaiLawan1"
                  className="block text-sm font-semibold text-red-600 mb-1"
                >
                  Partai Asal Merah:
                </label>
                <input
                  type="text"
                  id="partaiLawan1"
                  name="partaiLawan1"
                  value={formData.partaiLawan1}
                  onChange={handleChange}
                  placeholder="Partai Asal Merah"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                />
              </div>

              <div className="flex-1 flex flex-col">
                <label
                  htmlFor="partaiLawan2"
                  className="block text-sm font-semibold text-blue-600 mb-1"
                >
                  Partai Asal Biru:
                </label>
                <input
                  type="text"
                  id="partaiLawan2"
                  name="partaiLawan2"
                  value={formData.partaiLawan2}
                  onChange={handleChange}
                  placeholder="Partai Asal Biru"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-200 ease-in-out transform hover:scale-[1.01]"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
              Kirim Partai
            </button>
          </form>
        </div>
        <div className="mt-6 border rounded-lg shadow-md overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Partai
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Babak
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Usia
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Jenkel
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Kelas
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                  Merah
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                  Biru
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                  Partai Merah
                </th>
                <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                  Partai Biru
                </th>
              </tr>
            </thead>

            {/* === ISI TABEL (Tbody) === */}
            <tbody className="bg-white divide-y divide-gray-200">
              {partai.length === 0 ? (
                <tr>
                  <td
                    colSpan="8" // Perbaiki colspan agar sesuai dengan jumlah kolom
                    className="px-6 py-4 text-sm text-gray-500 text-center italic"
                  >
                    Belum ada partai yang dibuat.
                  </td>
                </tr>
              ) : (
                partai.map((partai, index) => (
                  <tr
                    key={partai.id}
                    // Efek Hover dan warna latar bergantian (Striping)
                    className={`hover:bg-gray-50 transition duration-150 ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    {/* Cell (td) styling: padding, text size, warna */}
                    <td className="px-1 py-1 text-center text-sm font-medium text-gray-900">
                      {partai.no_partai}
                    </td>
                    <EditableInput
                      initialValue={partai.babak}
                      idData={partai.id}
                      dataField="babak"
                      onUpdate={handleUpdateData}
                      className="text-gray-500"
                    />
                    <EditableInput
                      initialValue={partai.k_usia}
                      idData={partai.id}
                      dataField="k_usia"
                      onUpdate={handleUpdateData}
                      className=" text-gray-500"
                    />
                    <EditableInput
                      initialValue={partai.jenkel}
                      idData={partai.id}
                      dataField="jenkel"
                      onUpdate={handleUpdateData}
                      className=" text-gray-500"
                    />
                    <EditableInput
                      initialValue={partai.kelas}
                      idData={partai.id}
                      dataField="kelas"
                      onUpdate={handleUpdateData}
                      className="text-gray-500"
                    />
                    <EditableInput
                      initialValue={partai.sudut_merah}
                      idData={partai.id}
                      dataField="sudut_merah"
                      onUpdate={handleUpdateData}
                      className="text-red-500"
                    />
                    <EditableInput
                      initialValue={partai.sudut_biru}
                      idData={partai.id}
                      dataField="sudut_biru"
                      onUpdate={handleUpdateData}
                      className="text-blue-600"
                    />
                    <EditableInput
                      initialValue={partai.partai_lawan_1}
                      idData={partai.id}
                      dataField="partai_lawan_1"
                      onUpdate={handleUpdateData}
                      className="text-red-500"
                    />
                    <EditableInput
                      initialValue={partai.partai_lawan_2}
                      idData={partai.id}
                      dataField="partai_lawan_2"
                      onUpdate={handleUpdateData}
                      className="text-blue-600"
                    />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

BuatJadwal.propTypes = {
  allItems: PropTypes.arrayOf(
    PropTypes.shape({
      k_usia: PropTypes.string.isRequired,
      jenkel: PropTypes.string.isRequired,
      kelas: PropTypes.string.isRequired,
    }),
  ).isRequired,
};

export default BuatJadwal;
