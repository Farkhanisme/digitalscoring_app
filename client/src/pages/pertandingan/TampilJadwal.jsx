/* eslint-disable react/prop-types */
import { useEffect, useRef, useMemo } from "react";
import { useJadwal } from "../../context/JadwalContext";
import { formatMatchData } from "../../util/formatMatchData";

function TampilJadwal() {
  const { jadwal } = useJadwal();

  console.log(jadwal);

  // 1. Gunakan useMemo untuk grouping data agar reaktif dan efisien
  const jadwalByGelanggang = useMemo(() => {
    if (!jadwal) return {};
    return jadwal.reduce((acc, item) => {
      const key = item.gelanggang || "Belum Ditentukan";
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [jadwal]);

  const sortedGelanggangs = useMemo(
    () => Object.keys(jadwalByGelanggang).sort(),
    [jadwalByGelanggang],
  );

  const countGelanggangs = sortedGelanggangs.length;
  const containerHeightClass =
    countGelanggangs > 2 ? "max-h-[35dvh]" : "max-h-[80dvh]";

  return (
    <div className="p-5">
      <div className="flex flex-col md:flex-row flex-wrap justify-between items-center gap-y-5 mt-6">
        {jadwal.length === 0 ? (
          <div className="w-full px-6 py-4 text-sm text-gray-500 text-center italic">
            Belum ada partai yang dibuat.
          </div>
        ) : (
          sortedGelanggangs.map((gelanggangKey) => (
            // 2. Bungkus ke dalam komponen terpisah
            <GelanggangCard
              key={gelanggangKey}
              gelanggangKey={gelanggangKey}
              partaiList={jadwalByGelanggang[gelanggangKey]}
              containerHeightClass={containerHeightClass}
            />
          ))
        )}
      </div>
    </div>
  );
}

// --- SUB-KOMPONEN UNTUK TIAP GELANGGANG ---
function GelanggangCard({ gelanggangKey, partaiList, containerHeightClass }) {
  const activeRowRef = useRef(null);

  // Cari ID partai aktif KHUSUS di gelanggang ini saja
  const partaiAktif = useMemo(
    () => partaiList.find((p) => p.status === "aktif"),
    [partaiList],
  );

  // 3. Auto-scroll mandiri per gelanggang
  useEffect(() => {
    if (activeRowRef.current && partaiAktif) {
      activeRowRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [partaiAktif]); // Hanya trigger jika partai aktif di gelanggang ini berubah

  return (
    <div className="w-full md:w-[49%] shrink-0 border rounded-xl shadow-lg overflow-hidden">
      <div
        className={`p-3 text-center text-lg font-bold text-white uppercase ${
          gelanggangKey === "Belum Ditentukan" ? "bg-gray-700" : "bg-green-600"
        }`}
      >
        Gelanggang {gelanggangKey}
      </div>

      <div className={`${containerHeightClass} overflow-y-auto`}>
        <table className="min-w-full divide-y divide-gray-200 border-t">
          <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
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
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {partaiList.map((item, index) => {
              // 2. Gunakan helper untuk memformat data
              const match = formatMatchData(item);
              const isActive = item.status === "aktif";

              return (
                <tr
                  key={item.id}
                  ref={isActive ? activeRowRef : null}
                  className={`h-16 transition duration-150 ${
                    isActive
                      ? "bg-yellow-300 animate-pulse-subtle" // Tambahan: Animasi halus untuk display
                      : index % 2 === 0
                        ? "bg-white"
                        : "bg-gray-50"
                  }`}
                >
                  <td className="px-1 py-1 text-center text-sm font-medium">
                    {index + 1}
                  </td>
                  <td className="px-1 py-1 text-center text-sm font-medium">
                    {match.noPartai}
                  </td>
                  <td className="px-1 py-1 text-center text-sm font-medium">
                    {match.babak}
                  </td>
                  <td className="px-1 py-1 text-center text-sm font-medium">
                    {match.kelas} {match.jenkel} <br />
                    {match.usia}
                  </td>

                  {/* SUDUT MERAH */}
                  <td
                    className={`px-1 py-1 text-center text-sm ${match.isMerahWinner ? "bg-red-300" : ""}`}
                  >
                    <div className="flex flex-col leading-tight">
                      <span
                        className={
                          match.isMerahWinner
                            ? "text-red-800 font-extrabold"
                            : "text-red-600 font-semibold"
                        }
                      >
                        {match.merah.isPlaceholder ? (
                          <i>{match.merah.nama}</i>
                        ) : (
                          match.merah.nama
                        )}
                      </span>
                      <span className="text-xs text-gray-500 italic">
                        {match.merah.sekolah} <br />
                        {match.merah.kontingen}
                      </span>
                    </div>
                  </td>

                  {/* SUDUT BIRU */}
                  <td
                    className={`px-1 py-1 text-center text-sm ${match.isBiruWinner ? "bg-blue-300" : ""}`}
                  >
                    <div className="flex flex-col leading-tight">
                      <span
                        className={
                          match.isBiruWinner
                            ? "text-blue-800 font-extrabold"
                            : "text-blue-600 font-semibold"
                        }
                      >
                        {match.biru.isPlaceholder ? (
                          <i>{match.biru.nama}</i>
                        ) : (
                          match.biru.nama
                        )}
                      </span>
                      <span className="text-xs text-gray-500 italic">
                        {match.biru.sekolah} <br />
                        {match.biru.kontingen}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TampilJadwal;
