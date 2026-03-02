import { useEffect, useState, useRef } from "react";
import { useJadwal } from "../../context/JadwalContext";
import { hurufKapital } from "../../util/capitalize";

function TampilJadwalSeni() {
  const { jadwalSeni } = useJadwal();
  const [jadwalPert, setJadwalPert] = useState([]);

  // 💡 Ref untuk menargetkan elemen baris yang aktif
  const activeRowRef = useRef(null);
  const [activePartaiId, setActivePartaiId] = useState(null);

  // ... (Logika useEffect tetap sama) ...
  useEffect(() => {
    if (jadwalSeni) {
      setJadwalPert(jadwalSeni);

      const activeItem = jadwalSeni.find((item) => item.status === "aktif");
      setActivePartaiId(activeItem ? activeItem.id : null);
    }
  }, [jadwalSeni]);

  // 💡 useEffect untuk melakukan scroll otomatis ke baris aktif
  useEffect(() => {
    if (activeRowRef.current && activePartaiId) {
      activeRowRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      // Opsional: Log untuk konfirmasi scroll
      // console.log("Scroll dipicu ke ID:", activePartaiId);
    }
  }, [activePartaiId]);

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

  const jadwalByGelanggang = groupDataByGelanggang(jadwalPert);
  const sortedGelanggangs = Object.keys(jadwalByGelanggang).sort();

  // 💡 LOGIKA KETINGGIAN KONDISIONAL
  const countGelanggangs = sortedGelanggangs.length;
  // Jika jumlah gelanggang > 2, gunakan max-h-[40dvh], jika tidak, gunakan max-h-[75dvh]
  const containerHeightClass =
    countGelanggangs > 2 ? "max-h-[35dvh]" : "max-h-[75dvh]";

  return (
    <div className="p-5">
      <div className="flex flex-row flex-wrap items-center gap-y-5 mt-6 justify-center gap-5">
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
              className="w-[49%] shrink-0 border rounded-xl shadow-lg overflow-hidden"
            >
              {/* Header Gelanggang di dalam div */}
              <div
                className={`p-3 text-center text-lg font-bold text-white uppercase ${
                  gelanggangKey === "Belum Ditentukan"
                    ? "bg-gray-700"
                    : "bg-green-600"
                }`}
              >
                Gelanggang {gelanggangKey}
              </div>

              {/* 💡 APLIKASIKAN KELAS KETINGGIAN KONDISIONAL DI SINI */}
              {/* Ganti className="max-h-[75dvh] overflow-y-auto" */}
              <div className={`${containerHeightClass} overflow-y-auto`}>
                <div className="relative">
                  {/* Tabel untuk Jadwal di dalam Div ini */}
                  <table className="min-w-full divide-y divide-gray-200 border-t">
                    <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
                      <tr className="border-b">
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase w-8">
                          No
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase">
                          Nama Atlet
                        </th>
                        <th className="px-1 py-1 text-center text-sm font-semibold uppercase ">
                          Jenjang
                        </th>
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {/* Map melalui partai di dalam kelompok ini */}
                      {jadwalByGelanggang[gelanggangKey].map(
                        (jadwal, index) => {
                          // 💡 Tentukan apakah partai ini aktif
                          const isActive = jadwal.status === "aktif"; // ASUMSI: Properti status bernilai "Aktif"

                          // Tentukan referensi (ref) hanya untuk baris yang aktif
                          const setRef = isActive ? activeRowRef : null;

                          // Tentukan kelas CSS untuk highlight
                          const activeClasses = isActive
                            ? "bg-yellow-300" // Highlight kuning cerah
                            : index % 2 === 0
                              ? "bg-white"
                              : "bg-gray-50";

                          // 💡 LOGIKA FALLBACK VARIABEL FINAL DI SINI (tetap sama)
                          const jenkelMentah = jadwal.jenkel || "";

                          let jenkelFinal;

                          if (
                            jenkelMentah &&
                            jenkelMentah.toUpperCase() === "PUTRA"
                          ) {
                            jenkelFinal = "PA";
                          } else if (
                            jenkelMentah &&
                            jenkelMentah.toUpperCase() === "PUTRI"
                          ) {
                            jenkelFinal = "PI";
                          } else {
                            // Gunakan nilai asli jika bukan Putra/Putri atau jika kosong
                            jenkelFinal = jenkelMentah;
                          }

                          const usiaFinal = jadwal.k_usia || "";

                          const namaFinal = hurufKapital(jadwal.nama_atlet);
                          const kontingenFinal = jadwal.sekolah || "";

                          return (
                            // 💡 Tambahkan ref dan kelas highlight
                            <tr
                              key={jadwal.id}
                              ref={setRef} // Set ref hanya jika isActive true
                              className={`h-16 hover:bg-gray-100 transition duration-150 ${activeClasses}`}
                            >
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {index + 1}
                              </td>
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {namaFinal} <br />
                                {kontingenFinal}
                              </td>
                              <td className="border-t px-1 py-1 text-center text-sm font-medium">
                                {jenkelFinal} {usiaFinal}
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

export default TampilJadwalSeni;
