import { useEffect, useState } from "react"; // 💡 Import useRef
import { useJadwal } from "../../context/JadwalContext";
import { pertandinganHooks } from "../../hooks/pertandinganHooks";
// import { useAuth } from "../../hooks/authHook";
import { useLocation } from "react-router-dom";
import { formatMatchData } from "../../util/formatMatchData";

function Announcer() {
  const { jadwal } = useJadwal();
  const location = useLocation();
  // const { user } = useAuth();
  const { aktivasiPertandingan, tentuPemenang, joinGelanggang } =
    pertandinganHooks();
  const [jadwalPert, setJadwalPert] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  // 1. Ubah definisi state agar selalu mencoba membaca dari localStorage
  const [gelanggang, setGelanggang] = useState(() => {
    return (
      location.state?.gelanggang ||
      localStorage.getItem("selectedGelanggang") ||
      null
    );
  });

  // 2. Pastikan useEffect memperbarui state jika location berubah
  useEffect(() => {
    const current =
      location.state?.gelanggang || localStorage.getItem("selectedGelanggang");
    if (current) {
      setGelanggang(current);
    }
  }, [location.state?.gelanggang]);

  // Di Announcer.jsx
  useEffect(() => {
    const savedGelanggang =
      location.state?.gelanggang || localStorage.getItem("selectedGelanggang");

    if (savedGelanggang) {
      joinGelanggang(savedGelanggang);
    } else {
      // Jika tidak ada data gelanggang, paksa balik ke pemilihan
      // eslint-disable-next-line no-undef
      navigate("/gelanggang-selector");
    }
  }, [joinGelanggang, location.state?.gelanggang]);
  // console.log(tester);

  useEffect(() => {
    if (jadwal && jadwal.length > 0) {
      setJadwalPert((prev) => {
        // Jika state lokal masih kosong, langsung ambil dari server
        if (prev.length === 0) return jadwal;

        return jadwal.map((itemServer) => {
          const itemLokal = prev.find((p) => p.id === itemServer.id);
          if (!itemLokal) return itemServer;

          // --- KUNCI PERBAIKAN ---

          // 1. Jika di lokal sudah 'selesai', jangan mau diubah ke 'aktif' atau null oleh server
          // (Mencegah flicker saat proses transisi ke pemenang)
          if (
            itemLokal.status === "selesai" &&
            itemServer.status !== "selesai"
          ) {
            return itemLokal;
          }

          // 2. Jika di lokal sudah 'aktif', jangan mau diubah kembali ke status kosong/null oleh server
          // kecuali server secara eksplisit mengirimkan status 'selesai'.
          const serverStatusKosong =
            !itemServer.status || itemServer.status === "";
          if (itemLokal.status === "aktif" && serverStatusKosong) {
            return itemLokal;
          }

          // Jika server sudah memberikan data yang valid (aktif/selesai), baru sinkronkan
          return itemServer;
        });
      });
    }
  }, [jadwal]);

  const groupDataByGelanggang = (data) => {
    return data.reduce((acc, item) => {
      const key = item.gelanggang || "Belum Ditentukan";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {});
  };

  const handleAktivasi = async (
    idPartai,
    namaMerahFinal,
    kontingenMerahFinal,
    namaBiruFinal,
    kontingenBiruFinal,
  ) => {
    setLoadingId(idPartai);
    // 1. Optimistic Update: Langsung ubah UI tanpa nunggu server
    setJadwalPert((prev) =>
      prev.map((item) =>
        item.id === idPartai ? { ...item, status: "aktif" } : item,
      ),
    );

    // 2. Kirim ke server
    aktivasiPertandingan(
      idPartai,
      namaMerahFinal,
      kontingenMerahFinal,
      namaBiruFinal,
      kontingenBiruFinal,
      gelanggang,
    );

    console.log(gelanggang);

    setTimeout(() => setLoadingId(null), 800);
  };

  const handlePemenang = async (idPartai, pemenangId) => {
    setLoadingId(idPartai);
    // 1. Optimistic Update: Langsung tandai pemenang agar tombol hilang
    setJadwalPert((prev) =>
      prev.map((item) =>
        item.id === idPartai
          ? { ...item, pemenang: pemenangId, status: "selesai" }
          : item,
      ),
    );

    // 2. Kirim ke server
    tentuPemenang(idPartai, pemenangId, gelanggang);
    console.log(gelanggang);
    setTimeout(() => setLoadingId(null), 800);
  };

  const LoadingCircle = () => (
    <svg
      className="animate-spin h-4 w-4 text-current"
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
  );

  // 💡 Filter data hanya untuk gelanggang yang aktif
  const filteredJadwal = jadwalPert.filter(
    (item) => item.gelanggang === Number(gelanggang),
  );

  // console.log(filteredJadwal);

  // Group data yang sudah difilter
  const jadwalByGelanggang = groupDataByGelanggang(filteredJadwal);
  const sortedGelanggangs = Object.keys(jadwalByGelanggang).sort();

  return (
    <div className="p-0 md:p-10">
      <div className="flex flex-col gap-y-5 mt-0 md:mt-1">
        {/* === Handling Kosong === */}
        {jadwalPert.length === 0 ? (
          <div className="w-full px-6 py-4 text-sm text-gray-500 text-center italic">
            Belum ada partai yang dibuat.
          </div>
        ) : (
          // MAP melalui setiap kelompok Gelanggang yang sudah diurutkan
          sortedGelanggangs.map((gelanggangKey) => (
            // ➡️ Kontainer untuk setiap Gelanggang (Div Berdampingan)
            <div
              key={gelanggangKey}
              // Menambah lebar agar kolom lebih lega (mis. w-96 hingga lg:w-[480px])
              className="w-full border md:rounded-xl shadow-lg overflow-hidden flex flex-col bg-white"
            >
              {/* Header Gelanggang di dalam div */}
              <div
                className={`p-3 text-center text-lg font-bold text-white uppercase shrink-0 ${
                  gelanggangKey === "Belum Ditentukan"
                    ? "bg-gray-700"
                    : "bg-green-600"
                }`}
              >
                Gelanggang {gelanggangKey}
              </div>

              <div className="overflow-x-auto overflow-y-auto max-h-[94dvh] md:max-h-[78dvh] touch-auto">
                <div className="min-w-full block md:min-w-max">
                  {/* Tabel untuk Jadwal di dalam Div ini */}
                  <table className="min-w-full divide-y divide-gray-200 border-collapse">
                    <thead className="bg-gray-100 sticky top-0 z-20 shadow-sm">
                      <tr className="border-b">
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase w-8">
                          No
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase w-8">
                          Partai
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase">
                          Babak
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase w-30">
                          KTG
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold text-red-600 uppercase">
                          Sudut Merah
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold text-blue-600 uppercase">
                          Sudut Biru
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold text-yellow-500 uppercase min-w-42">
                          Aksi
                        </th>
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {/* Map melalui partai di dalam kelompok ini */}
                      {jadwalByGelanggang[gelanggangKey].map(
                        (jadwal, index) => {
                          // 1. Gunakan Helper untuk mendapatkan data yang sudah bersih
                          const match = formatMatchData(jadwal);

                          // 2. Logika UI tetap menggunakan data dari 'match'
                          const isActive = jadwal.status === "aktif";
                          const activeClasses = isActive
                            ? "bg-yellow-300"
                            : index % 2 === 0
                              ? "bg-white"
                              : "bg-gray-50";

                          return (
                            <tr
                              key={jadwal.id}
                              className={`h-16 transition duration-150 ${activeClasses}`}
                            >
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {index + 1}
                              </td>
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {match.noPartai}
                              </td>
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {match.babak}
                              </td>
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {match.kelas} {match.jenkel} <br />
                                {match.usia}
                              </td>

                              {/* KOLOM MERAH */}
                              <td
                                className={`px-1 py-1 text-center text-sm border-t ${match.isMerahWinner ? "bg-red-300 relative" : ""}`}
                              >
                                <div className="flex flex-col items-center leading-tight">
                                  <span
                                    className={`${match.isMerahWinner ? "text-red-800 font-extrabold" : "text-red-600 font-semibold"}`}
                                  >
                                    {match.merah.isPlaceholder ? (
                                      <i>{match.merah.nama}</i>
                                    ) : (
                                      match.merah.nama
                                    )}
                                  </span>
                                  {match.merah.kontingen && (
                                    <span className="text-sm text-gray-600">
                                      {match.merah.sekolah} <br />(
                                      {match.merah.kontingen})
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* KOLOM BIRU */}
                              <td
                                className={`px-1 py-1 text-center text-sm border-t ${match.isBiruWinner ? "bg-blue-300 relative" : ""}`}
                              >
                                <div className="flex flex-col items-center leading-tight">
                                  <span
                                    className={`${match.isBiruWinner ? "text-blue-800 font-extrabold" : "text-blue-600 font-semibold"}`}
                                  >
                                    {match.biru.isPlaceholder ? (
                                      <i>{match.biru.nama}</i>
                                    ) : (
                                      match.biru.nama
                                    )}
                                  </span>
                                  {match.biru.kontingen && (
                                    <span className="text-sm text-gray-600">
                                      {match.biru.sekolah} <br />(
                                      {match.biru.kontingen})
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="border-t px-2 py-1 text-center text-sm min-w-42">
                                {loadingId === jadwal.id ? (
                                  <div className="flex justify-center items-center py-2">
                                    <LoadingCircle />
                                  </div>
                                ) : isActive ? (
                                  <div className="flex flex-row gap-1 justify-center">
                                    <button
                                      onClick={() =>
                                        handlePemenang(
                                          jadwal.id,
                                          match.merah.id,
                                        )
                                      }
                                      className="font-medium rounded text-xs px-4 py-2 bg-red-600 text-white shadow"
                                    >
                                      Merah
                                    </button>
                                    <button
                                      onClick={() =>
                                        handlePemenang(jadwal.id, match.biru.id)
                                      }
                                      className="font-medium rounded text-xs px-4 py-2 bg-blue-600 text-white shadow"
                                    >
                                      Biru
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() =>
                                      handleAktivasi(
                                        jadwal.id,
                                        match.merah.nama,
                                        match.merah.kontingen,
                                        match.biru.nama,
                                        match.biru.kontingen,
                                      )
                                    }
                                    className={`font-medium rounded text-sm px-4 py-2 border-2 ${
                                      jadwal.status === "selesai"
                                        ? "border-blue-500 text-blue-800"
                                        : "border-green-500 text-green-800"
                                    }`}
                                  >
                                    {jadwal.status === "selesai"
                                      ? "Mulai Ulang"
                                      : "Mulai"}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Announcer;
