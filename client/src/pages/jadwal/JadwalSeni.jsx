/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useRef } from "react"; // 💡 Import useRef
import { useJadwal } from "../../context/JadwalContext";
import { hurufKapital } from "../../util/capitalize";
import JadwalPDFDownloader from "../../components/JadwalPDFDownloader";
import RekapitulasiSeniPdf from "../../components/rekapitulasiSeniPdf";

// import EditableInput from "../../components/EditableInput";

function JadwalSeni() {
  const { jadwalSeni, editGelanggangSeni } = useJadwal();
  const [jadwalPert, setJadwalPert] = useState([]);
  const [kusia, setKusia] = useState("");
  const [gelanggang, setGelanggang] = useState();

  // 💡 Ref untuk menargetkan elemen baris yang aktif
  const activeRowRef = useRef(null);

  const k_usia = ["Usia Dini", "Pra Remaja", "Remaja"];

  useEffect(() => {
    if (kusia !== "" && gelanggang !== "") {
      editGelanggangSeni(kusia, gelanggang);
    }
  }, [kusia, gelanggang]);

  useEffect(() => {
    if (jadwalSeni) {
      setJadwalPert(jadwalSeni);
    }
  }, [jadwalSeni]);

  // console.log(jadwalPert);

  // 💡 useEffect untuk melakukan scroll otomatis ke baris aktif
  useEffect(() => {
    // Pastikan ref sudah merujuk ke elemen yang valid
    if (activeRowRef.current) {
      activeRowRef.current.scrollIntoView({
        behavior: "smooth", // Scroll dengan animasi halus
        block: "center", // Posisi elemen di tengah tampilan
      });
    }
  }, [jadwalPert]); // Scroll setiap kali data jadwal diperbarui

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

  // const handleUpdateData = async (id, dataField, newValue) => {
  //   editJadwal(id, dataField, newValue);
  // };

  const jadwalByGelanggang = groupDataByGelanggang(jadwalPert);
  const sortedGelanggangs = Object.keys(jadwalByGelanggang).sort();

  return (
    <div className="p-3 md:p-10">
      <div className="flex justify-end mb-6">
        <JadwalPDFDownloader
          jadwalByGelanggang={jadwalByGelanggang}
          sortedGelanggangs={sortedGelanggangs}
        />
        <RekapitulasiSeniPdf dataAtlet={jadwalPert} />
      </div>
      {/* ... (BAGIAN SELESAI & INPUT TETAP) ... */}
      <div className="flex gap-5 items-end">
        {/* KATEGORI USIA (Select) */}
        <div>
          <span className="font-medium text-gray-700 block text-sm">
            Kategori Usia:
          </span>
          <select
            value={kusia}
            onChange={(e) => setKusia(e.target.value)}
            className="
          h-10 block w-full p-2 text-sm border-2 rounded 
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

        {/* KATEGORI TANDING (Select) */}
        {/* <div>
          <span className="font-medium text-gray-700 block text-sm">
            Kategori Tanding:
          </span>
          <select
            value={ktanding}
            onChange={(e) => setKtanding(e.target.value)}
            className="
          h-10 block w-full p-2 text-sm border-2 rounded 
          border-gray-300 text-gray-800 
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          transition duration-150 ease-in-out cursor-pointer
        "
          >
            <option value="">Pilih Kategori</option>
            <option value="tanding">Tanding</option>
            <option value="seni">Seni</option>
          </select>
        </div> */}

        {/* GELANGGANG (Input) - Perubahan di sini */}
        {/* 💡 Tambahkan kelas 'text-sm' di div pembungkus dan samakan styling input */}
        <div className="text-sm">
          <span className="font-medium text-gray-700 block">Gelanggang:</span>
          <input
            type="number"
            id="gelanggang"
            name="gelanggang"
            onChange={(e) => setGelanggang(e.target.value)}
            value={gelanggang}
            className="
          h-10 block w-full p-2 text-sm border-2 rounded 
          border-gray-300 text-gray-800 
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          transition duration-150 ease-in-out
        "
          />
        </div>
      </div>
      <div className="flex flex-row flex-wrap justify-between gap-y-5 mt-6">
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
              className="w-full md:w-[49%] shrink-0 border rounded-xl shadow-lg overflow-hidden"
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

              <div className="min-h-[10dvh] max-h-[60dvh] overflow-y-auto">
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
                                {namaFinal}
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

export default JadwalSeni;
