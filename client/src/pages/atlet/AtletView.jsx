/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { hurufKapital } from "../../util/capitalize";
import { atletHooks } from "../../hooks/atletHooks";
import { useParams } from "react-router-dom";

const AtletCard = ({ atlet, index }) => {
  const kategoriColor =
    atlet.kategori === "Tanding"
      ? "border-blue-500 bg-blue-50"
      : "border-green-500 bg-green-50";

  return (
    <div
      className={`border-l-4 p-4 rounded-lg shadow-md transition duration-200 hover:shadow-lg ${kategoriColor}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-bold text-gray-800">
          {index + 1}.{" "}
          {hurufKapital(atlet.nama_atlet || "Nama Atlet Tidak Ada")}
        </h3>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${
            kategoriColor.includes("blue")
              ? "text-blue-700 bg-blue-200"
              : "text-green-700 bg-green-200"
          }`}
        >
          {atlet.kategori}
        </span>
      </div>

      <div className="space-y-1 text-sm">
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">Kontingen:</span>
          <span className="font-semibold text-gray-900">{atlet.kontingen}</span>
        </p>
        <p className="flex justify-between border-t pt-1">
          <span className="font-medium text-gray-600">Pelatih:</span>
          <span className="text-gray-900">
            {hurufKapital(atlet.pelatih || "-")}
          </span>
        </p>
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">Kategori Usia:</span>
          <span className="text-gray-900">{atlet.k_usia || "-"}</span>
        </p>
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">Kelas:</span>
          <span className="text-red-600 font-bold">{atlet.kelas || "-"}</span>
        </p>
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">Jenkel:</span>
          <span className="text-gray-900">{atlet.jenkel || "-"}</span>
        </p>
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">NIK:</span>
          <span className="text-gray-900">{atlet.nik || "-"}</span>
        </p>
        <p className="flex justify-between">
          <span className="font-medium text-gray-600">TTL:</span>
          <span className="text-gray-900">
            {hurufKapital(atlet.ttl) || "-"}
          </span>
        </p>
        <p className="border-t pt-1">
          <span className="font-medium text-gray-600 block">Asal Sekolah:</span>
          <span className="text-gray-900 font-normal">
            {atlet.sekolah || "-"}
          </span>
        </p>
      </div>
    </div>
  );
};

const AtletViews = () => {
  const { atlets, getAllAtlets, isLoading: hookLoading, socket } = atletHooks();

  const [atletDataTabel, setAtletDataTabel] = useState([]);
  const [selectedKategori, setSelectedKategori] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const { kontingenName } = useParams();

  // --- EFFECT 1: MEMUAT DATA AWAL UNTUK TESTING (Stabil) ---
  useEffect(() => {
    // Jangan tunggu data kosong, langsung request berdasarkan kontingenName di URL
    if (socket?.connected && kontingenName) {
      getAllAtlets(kontingenName);
    }
  }, [socket?.connected, kontingenName, getAllAtlets]);

  // --- EFFECT 2: FILTER, SEARCH, DAN SINKRONISASI DATA DARI HOOK ---
  // --- EFFECT 2: FILTER, SEARCH, DAN SINKRONISASI ---
  useEffect(() => {
    if (!atlets) return;

    // 1. PENGHILANG DUPLIKAT AGRESIF
    // Kita buat Map dengan Key unik (ID + Kategori)
    const uniqueMap = new Map();
    atlets.forEach((item) => {
      const key = `${item.id}-${item.kategori}`;
      // Jika sudah ada, jangan masukkan lagi
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });

    // Ubah kembali menjadi array
    let dataToFilter = Array.from(uniqueMap.values());

    // 2. Terapkan Filter Kategori
    if (selectedKategori !== "Semua") {
      dataToFilter = dataToFilter.filter(
        (atlet) => atlet.kategori === selectedKategori
      );
    }

    // 3. Terapkan Filter Pencarian Lokal
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      dataToFilter = dataToFilter.filter(
        (atlet) =>
          (atlet.nama_atlet &&
            atlet.nama_atlet.toLowerCase().includes(query)) ||
          (atlet.kontingen && atlet.kontingen.toLowerCase().includes(query)) ||
          (atlet.pelatih && atlet.pelatih.toLowerCase().includes(query))
      );
    }

    setAtletDataTabel(dataToFilter);
  }, [selectedKategori, searchQuery, atlets]);

  // --- HANDLER ---
  const handleKategoriFilterChange = (kategori) => {
    setSelectedKategori(kategori);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* 1. FILTER DAN SEARCH INPUTS */}
      <div className="w-full mb-6">
        {/* Filter Kategori Data */}
        <div className="mb-4 pt-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Filter Kategori:
          </label>
          {/* Scrollable filter buttons for mobile */}
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {["Semua", "Tanding", "Seni"].map((kategori) => (
              <button
                key={kategori}
                type="button"
                onClick={() => handleKategoriFilterChange(kategori)}
                className={`
                  shrink-0 px-4 py-2 text-sm font-bold rounded-lg transition duration-150 whitespace-nowrap
                  ${
                    selectedKategori === kategori
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-gray-200 text-gray-700 hover:bg-indigo-100"
                  }
                `}
              >
                {kategori}
              </button>
            ))}
          </div>
        </div>

        {/* Input Pencarian */}
        <div className="mb-4">
          <label
            htmlFor="search"
            className="block text-sm font-semibold text-gray-700 mb-1"
          >
            Cari Atlet:
          </label>
          <input
            type="text"
            id="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Cari atlet atau pelatih..."
            // W-full di mobile, diperkecil di desktop
            className="block w-full sm:w-1/2 md:w-1/3 px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
      </div>

      {/* 2. CARD VIEW CONTAINER */}
      <div className="mt-4">
        {/* Loading State */}
        {hookLoading && atlets.length === 0 ? (
          <div className="flex items-center justify-center p-10">
            <div className="text-lg font-semibold text-indigo-600 flex items-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-indigo-600"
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
              Memuat data peserta...
            </div>
          </div>
        ) : (
          /* Grid Card Display */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {atletDataTabel.length === 0 && !hookLoading ? (
              <p className="col-span-full text-center text-lg text-gray-500 p-8">
                Tidak ada data atlet yang ditemukan untuk kriteria ini.
              </p>
            ) : (
              atletDataTabel.map((atlet, index) => (
                <AtletCard
                  key={`${atlet.kategori}-${atlet.id}`}
                  atlet={atlet}
                  index={index}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AtletViews;
