import { useEffect, useState } from "react";
import { atletHooks } from "../../hooks/atletHooks";
import EditableInput from "../../components/EditableInput";
import { hurufKapital } from "../../util/capitalize";
import TimbangPDFDownloader from "../../components/timbangPDFDownloader";

const AtletRegister = () => {
  const {
    atletsTanding,
    atletsSeni,
    addAtletTanding,
    addAtletSeni,
    editAtletSeni,
    editAtletTanding,
    deleteAtletTanding,
    deleteAtletSeni,
  } = atletHooks();

  // State untuk data yang ditampilkan di tabel (setelah filter/search)
  const [atletDataTabel, setAtletDataTabel] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("Tanding");
  const [isLoading, setIsLoading] = useState(false); // State untuk feedback loading

  // State untuk data form pendaftaran
  const [formData, setFormData] = useState({
    kontingen: "",
    kategori: "Tanding",
    nama: "",
    sekolah: "",
    jenkel: "",
    namaPelatih: "",
    noPelatih: "",
    nik: "",
    ttl: "",
    kusia: "",
    kelas: "",
  });

  // --- EFFECT UNTUK SINKRONISASI DATA DARI HOOK KE TABEL ---
  useEffect(() => {
    let dataToUse = [];
    if (selectedKategori === "Tanding") {
      dataToUse = atletsTanding;
    } else if (selectedKategori === "Seni") {
      dataToUse = atletsSeni;
    }

    // Set data tabel ke state
    setAtletDataTabel(dataToUse);

    // Matikan loading HANYA setelah data baru selesai diproses
    setIsLoading(false);

    // console.log(
    //   `Participants list initialized/updated for category: ${selectedKategori}. Data count: ${dataToUse.length}`
    // );
  }, [selectedKategori, atletsTanding, atletsSeni]); // Dijalankan ketika kategori atau data hook berubah

  const kelasOptions = [
    { value: "Under A", label: "Under A (Usia Dini)" },
    { value: "A", label: "A (All Pa/Pi)" },
    { value: "B", label: "B (All Pa/Pi)" },
    { value: "C", label: "C (All Pa/Pi)" },
    { value: "D", label: "D (All Pa/Pi)" },
    { value: "E", label: "E (All Pa/Pi)" },
    { value: "F", label: "F (All Pa/Pi)" },
    { value: "G", label: "G (All Pa/Pi)" },
    { value: "H", label: "H (All Pa/Pi)" },
    { value: "I", label: "I (Pra & Remaja Pa/Pi UD Pa)" },
    { value: "J", label: "J (Pra Pa)" },
  ];

  // --- HANDLER ---

  const handleKategoriFilterChange = (kategori) => {
    // Mulai Loading saat ganti kategori
    setIsLoading(true);
    setSelectedKategori(kategori);
    // setSearchQuery("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Mengupdate state sesuai dengan nama input field yang berubah
    setFormData((prevFormData) => {
      // LOGIKA RESET KELAS: Jika kategori berubah menjadi 'Seni', reset kelas
      if (name === "kategori" && value === "Seni") {
        return {
          ...prevFormData,
          kategori: value,
          kelas: "", // RESET KELAS!
        };
      }

      return {
        ...prevFormData,
        [name]: value,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const kategori = formData.kategori;

    // Mapping data ke struktur Tanding
    const dataTanding = {
      kontingen: hurufKapital(formData.kontingen),
      nama: hurufKapital(formData.nama),
      sekolah: formData.sekolah,
      jenkel: formData.jenkel,
      namaPelatih: hurufKapital(formData.namaPelatih),
      noPelatih: formData.noPelatih,
      nik: formData.nik,
      ttl: hurufKapital(formData.ttl),
      kusia: formData.kusia,
      kelas: formData.kelas,
    };

    // Mapping data ke struktur Seni (tanpa 'kelas')
    const dataSeni = {
      kontingen: hurufKapital(formData.kontingen),
      nama: hurufKapital(formData.nama),
      sekolah: formData.sekolah,
      jenkel: formData.jenkel,
      namaPelatih: hurufKapital(formData.namaPelatih),
      noPelatih: formData.noPelatih,
      nik: formData.nik,
      ttl: hurufKapital(formData.ttl),
      kusia: formData.kusia,
    };

    if (kategori === "Tanding") {
      addAtletTanding(dataTanding);
      alert(`Peserta Tanding berhasil didaftarkan!`);
      // console.log(dataTanding);
    } else if (kategori === "Seni") {
      addAtletSeni(dataSeni);
      alert(`Peserta Seni berhasil didaftarkan!`);
    }

    // Mereset formulir setelah pengiriman
    setFormData({
      ...formData,
      nama: "",
      nik: "",
      ttl: "",
    });
  };

  const handleUpdateData = async (id, dataField, newValue) => {
    if (selectedKategori === "Tanding") {
      editAtletTanding(id, dataField, newValue);
    } else if (selectedKategori === "Seni") {
      editAtletSeni(id, dataField, newValue);
    }
  };

  const filteredAtlets = atletDataTabel.filter((atlet) => {
    if (!searchQuery) return true;

    const query = searchQuery.toLowerCase().trim();

    // Field yang dicari
    const namaMatch =
      atlet.nama_atlet && atlet.nama_atlet.toLowerCase().includes(query);
    const kontingenMatch =
      atlet.kontingen && atlet.kontingen.toLowerCase().includes(query);
    const pelatihMatch =
      atlet.pelatih && atlet.pelatih.toLowerCase().includes(query);
    const nikMatch = atlet.nik && atlet.nik.toLowerCase().includes(query);
    const sekolahMatch =
      atlet.sekolah && atlet.sekolah.toLowerCase().includes(query);
    const kusiaMatch =
      atlet.k_usia && atlet.k_usia.toLowerCase().includes(query);

    return (
      namaMatch ||
      kontingenMatch ||
      pelatihMatch ||
      nikMatch ||
      sekolahMatch ||
      kusiaMatch
    );
  });

  const handleDelete = (atlet, kategori) => {
    // Pastikan ID dan Kategori diterima dari baris tabel
    if (!atlet || !atlet.id) {
      console.error("ID atlet tidak ditemukan.");
      return;
    }

    if (
      window.confirm(
        `Yakin ingin menghapus atlet ${atlet.nama_atlet} dari kontingen ${atlet.kontingen}?`
      )
    ) {
      if (kategori === "Tanding") {
        deleteAtletTanding(atlet.id);
        // console.log(`[FE] Request Hapus Atlet Tanding ID: ${atlet.id}`);
      } else if (kategori === "Seni") {
        deleteAtletSeni(atlet.id);
        // console.log(`[FE] Request Hapus Atlet Seni ID: ${atlet.id}`);
      } else {
        console.error("Kategori atlet tidak teridentifikasi.");
      }
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row">
        {/* --- KOLOM KIRI: FORMULIR --- */}
        <div className="w-full xl:w-96 flex-none p-4 bg-white overflow-y-scroll h-fit md:h-146.75 border-r border-gray-300">
          <h3 className="text-xl font-bold mb-4 text-gray-800 text-center">
            Formulir Pendaftaran
          </h3>
          <div>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Kategori Pendaftaran (Seni/Tanding) */}
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pilih Kategori:
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Seni", "Tanding"].map((kategori) => (
                    <button
                      key={kategori}
                      type="button"
                      onClick={() =>
                        handleChange({
                          target: { name: "kategori", value: kategori },
                        })
                      }
                      className={`
                        px-3 py-1 text-xs font-medium rounded-full transition duration-150
                        ${
                          formData.kategori === kategori
                            ? "bg-indigo-600 text-white shadow-lg scale-[1.05]"
                            : "bg-gray-200 text-gray-700 hover:bg-indigo-100"
                        }
                    `}
                    >
                      {kategori}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Kontingen & Nama Pelatih */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="kontingen"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Kontingen Atlet:
                  </label>
                  <input
                    type="text"
                    id="kontingen"
                    name="kontingen"
                    value={formData.kontingen}
                    onChange={handleChange}
                    placeholder="Kontingen Atlet"
                    className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                    required
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="namaPelatih"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Nama Pelatih:
                  </label>
                  <input
                    type="text"
                    id="namaPelatih"
                    name="namaPelatih"
                    value={formData.namaPelatih}
                    onChange={handleChange}
                    placeholder="Nama Pelatih"
                    className="mt-1 block w-full px-3 py-2 border border-blue-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  />
                </div>
              </div>

              {/* Input No Pelatih & Nama Atlet */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="noPelatih"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    No Pelatih:
                  </label>
                  <input
                    type="text"
                    id="noPelatih"
                    name="noPelatih"
                    value={formData.noPelatih}
                    onChange={handleChange}
                    placeholder="No Pelatih"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                    required
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="nama"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Nama Atlet:
                  </label>
                  <input
                    type="text"
                    id="nama"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    placeholder="Nama Atlet"
                    className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                    required
                  />
                </div>
              </div>

              {/* Input Jenkel & NIK */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="sekolah"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Asal Sekolah:
                  </label>
                  <input
                    type="text"
                    id="sekolah"
                    name="sekolah"
                    value={formData.sekolah}
                    onChange={handleChange}
                    placeholder="Asal Sekolah"
                    className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                    required
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="jenkel"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Jenkel:
                  </label>
                  <select
                    value={formData.jenkel}
                    onChange={handleChange}
                    name="jenkel"
                    className={`
                              mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm 
                              focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-[2.38rem]
                              ${formData.jenkel === "" ? "text-gray-500" : ""} 
                            `}
                    required
                  >
                    <option value="">Pilih Jenkel</option>
                    {["Putra", "Putri"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Input TTL & Kategori Usia */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="nik"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    NIK Atlet:
                  </label>
                  <input
                    type="text"
                    id="nik"
                    name="nik"
                    value={formData.nik}
                    onChange={handleChange}
                    placeholder="NIK Atlet"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="ttl"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Ttl Atlet:
                  </label>
                  <input
                    type="text"
                    id="ttl"
                    name="ttl"
                    value={formData.ttl}
                    onChange={handleChange}
                    placeholder="Ttl Atlet"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="kusia"
                    className="block text-sm font-semibold text-gray-600 mb-1"
                  >
                    Jenjang Atlet:
                  </label>
                  <select
                    value={formData.kusia}
                    onChange={handleChange}
                    name="kusia"
                    className={`
                              mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm 
                              focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-[2.38rem]
                              ${formData.kusia === "" ? "text-gray-500" : ""} 
                            `}
                    required
                  >
                    <option value="">Pilih Jenjang</option>
                    {["Usia Dini", "Pra Remaja", "Remaja"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Input Kelas (HANYA TANDING) */}
                {formData.kategori === "Tanding" && (
                  <div className="flex-1 flex flex-col">
                    <label
                      htmlFor="kelas"
                      className="block text-sm font-semibold text-gray-600 mb-1"
                    >
                      Kelas Atlet:
                    </label>
                    <select
                      value={formData.kelas}
                      onChange={handleChange}
                      name="kelas"
                      className={`
                              mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm 
                              focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-[2.38rem]
                              ${formData.kelas === "" ? "text-gray-500" : ""} 
                            `}
                      required
                    >
                      <option value="">Pilih Kelas</option>
                      {kelasOptions.map((v) => (
                        <option key={v.value} value={v.value}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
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
        </div>

        {/* --- KOLOM KANAN: DATA TABEL --- */}
        <div className="px-4">
          {/* Search Bar */}
          <div className="mt-6 bg-white">
            <label
              htmlFor="search"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Cari Atlet (Nama/Kontingen/Pelatih):
            </label>
            <input
              type="text"
              id="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Masukkan nama atlet, kontingen, atau pelatih..."
              className="block w-full md:w-1/4 px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            <TimbangPDFDownloader dataAtlet={atletsTanding} />
          </div>

          {/* Filter Kategori Data */}
          <div className="my-4">
            <div className="flex flex-wrap gap-3">
              {["Tanding", "Seni"].map((kategori) => (
                <button
                  key={kategori}
                  type="button"
                  onClick={() => handleKategoriFilterChange(kategori)}
                  className={`
                              px-4 py-2 text-sm font-bold rounded-lg transition duration-150
                              ${
                                selectedKategori === kategori
                                  ? "bg-indigo-600 text-white shadow-lg scale-[1.02]"
                                  : "bg-gray-200 text-gray-700 hover:bg-indigo-100"
                              }
                          `}
                >
                  {kategori}
                </button>
              ))}
            </div>
          </div>

          {/* TABEL DATA */}
          <div className="mt-1 w-full overflow-x-auto md:w-4xl h-105 justify-center">
            {/* Conditional Rendering: LOADING State */}
            {isLoading ? (
              <div className="flex items-center justify-center w-full h-full absolute inset-0 z-10 bg-white/80">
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
                  Memuat data peserta {selectedKategori}...
                </div>
              </div>
            ) : (
              <>
                {/* Tabel Tanding */}
                {selectedKategori === "Tanding" && (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {/* 11 Kolom untuk Tanding */}
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          No
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Kontingen
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Nama Pelatih
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          No Pelatih
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Nama Atlet
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                          Jenkel
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Asal Sekolah
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                          NIK
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Ttl
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Kategori Usia
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Kelas
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Del
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAtlets.length === 0 ? (
                        <tr>
                          <td
                            colSpan={11}
                            className="px-6 py-4 text-sm text-gray-500 text-center italic"
                          >
                            {searchQuery
                              ? `Tidak ada atlet Tanding yang cocok dengan "${searchQuery}".`
                              : "Belum ada peserta Tanding yang mendaftar."}
                          </td>
                        </tr>
                      ) : (
                        filteredAtlets.map((atlet, index) => (
                          <tr
                            key={atlet.id}
                            className={`hover:bg-gray-50 transition duration-150 ${
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }`}
                          >
                            {/* Data Tanding (11 Kolom) */}
                            <td className="px-1 py-1 text-center text-sm font-medium text-gray-900">
                              {index + 1}
                            </td>
                            <EditableInput
                              initialValue={atlet.kontingen}
                              idData={atlet.id}
                              dataField="kontingen"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={hurufKapital(atlet.pelatih)}
                              idData={atlet.id}
                              dataField="pelatih"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={atlet.no_pelatih}
                              idData={atlet.id}
                              dataField="no_pelatih"
                              onUpdate={handleUpdateData}
                              className=" text-gray-500"
                            />
                            <EditableInput
                              initialValue={hurufKapital(atlet.nama_atlet)}
                              idData={atlet.id}
                              dataField="nama_atlet"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={atlet.jenkel}
                              idData={atlet.id}
                              dataField="jenkel"
                              onUpdate={handleUpdateData}
                              className="text-red-500"
                            />
                            <EditableInput
                              initialValue={atlet.sekolah}
                              idData={atlet.id}
                              dataField="sekolah"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <EditableInput
                              initialValue={atlet.nik}
                              idData={atlet.id}
                              dataField="nik"
                              onUpdate={handleUpdateData}
                              className="text-red-500"
                            />
                            <EditableInput
                              initialValue={atlet.ttl}
                              idData={atlet.id}
                              dataField="ttl"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <EditableInput
                              initialValue={atlet.k_usia}
                              idData={atlet.id}
                              dataField="k_usia"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <EditableInput
                              initialValue={atlet.kelas}
                              idData={atlet.id}
                              dataField="kelas"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <td>
                              <button
                                onClick={() =>
                                  handleDelete(atlet, selectedKategori)
                                }
                                style={{
                                  backgroundColor: "#dc3545",
                                  color: "white",
                                  border: "none",
                                  padding: "0px 5px",
                                  cursor: "pointer",
                                  borderRadius: "4px",
                                }}
                              >
                                Del
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {/* Tabel Seni */}
                {selectedKategori === "Seni" && (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {/* 10 Kolom untuk Seni (Tanpa Kelas) */}
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          No
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Kontingen
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Nama Pelatih
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          No Pelatih
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Nama Atlet
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                          Jenkel
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Asal Sekolah
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-red-600 uppercase tracking-wider">
                          NIK
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Ttl
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Kategori Usia
                        </th>
                        <th className="px-1 py-1 text-center text-xs font-semibold text-blue-600 uppercase tracking-wider">
                          Del
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAtlets.length === 0 ? (
                        <tr>
                          <td
                            colSpan={10}
                            className="px-6 py-4 text-sm text-gray-500 text-center italic"
                          >
                            {searchQuery
                              ? `Tidak ada atlet Seni yang cocok dengan "${searchQuery}".`
                              : "Belum ada peserta Seni yang mendaftar."}
                          </td>
                        </tr>
                      ) : (
                        filteredAtlets.map((atlet, index) => (
                          <tr
                            key={atlet.id}
                            className={`hover:bg-gray-50 transition duration-150 ${
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }`}
                          >
                            {/* Data Seni (10 Kolom) */}
                            <td className="px-1 py-1 text-center text-sm font-medium text-gray-900">
                              {index + 1}
                            </td>
                            <EditableInput
                              initialValue={atlet.kontingen}
                              idData={atlet.id}
                              dataField="kontingen"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={hurufKapital(atlet.pelatih)}
                              idData={atlet.id}
                              dataField="pelatih"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={atlet.no_pelatih}
                              idData={atlet.id}
                              dataField="no_pelatih"
                              onUpdate={handleUpdateData}
                              className=" text-gray-500"
                            />
                            <EditableInput
                              initialValue={hurufKapital(atlet.nama_atlet)}
                              idData={atlet.id}
                              dataField="nama_atlet"
                              onUpdate={handleUpdateData}
                              className="text-gray-500"
                            />
                            <EditableInput
                              initialValue={atlet.jenkel}
                              idData={atlet.id}
                              dataField="jenkel"
                              onUpdate={handleUpdateData}
                              className="text-red-500"
                            />
                            <EditableInput
                              initialValue={atlet.sekolah}
                              idData={atlet.id}
                              dataField="sekolah"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <EditableInput
                              initialValue={atlet.nik}
                              idData={atlet.id}
                              dataField="nik"
                              onUpdate={handleUpdateData}
                              className="text-red-500"
                            />
                            <EditableInput
                              initialValue={atlet.ttl}
                              idData={atlet.id}
                              dataField="ttl"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <EditableInput
                              initialValue={atlet.k_usia}
                              idData={atlet.id}
                              dataField="k_usia"
                              onUpdate={handleUpdateData}
                              className="text-blue-600"
                            />
                            <td>
                              <button
                                onClick={() =>
                                  handleDelete(atlet, selectedKategori)
                                }
                                style={{
                                  backgroundColor: "#dc3545",
                                  color: "white",
                                  border: "none",
                                  padding: "0px 5px",
                                  cursor: "pointer",
                                  borderRadius: "4px",
                                }}
                              >
                                Del
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AtletRegister;
