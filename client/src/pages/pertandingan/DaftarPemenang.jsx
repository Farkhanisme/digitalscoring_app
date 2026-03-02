/* eslint-disable react/prop-types */
import * as XLSX from "xlsx";
import { DaftarJuaraPDFDownloader } from "../../components/DaftarJuaraPDFDownloader";
import { pertandinganHooks } from "../../hooks/pertandinganHooks";
import { hurufKapital } from "../../util/capitalize";

function DaftarPemenang() {
  const { detailPemenang } = pertandinganHooks();

  // console.log(detailPemenang);

  // --- LOGIKA GROUPING (PAIRS) ---
  const groupByCategory = (data) => {
    const groups = {};
    const urutanUsia = { "USIA DINI": 1, "PRA REMAJA": 2, REMAJA: 3 };

    // 1. Kelompokkan berdasarkan Usia dan Kelas
    data.forEach((item) => {
      const key = `${item.k_usia}-${item.kelas}`.toUpperCase();
      if (!groups[key]) {
        groups[key] = {
          k_usia: item.k_usia,
          kelas: item.kelas,
          putra: null,
          putri: null,
        };
      }
      if (item.jenkel === "Putra") groups[key].putra = item;
      if (item.jenkel === "Putri") groups[key].putri = item;
    });

    // 2. Urutkan hasil grouping (Dini -> Pra -> Remaja, lalu Under A -> A -> B)
    return Object.values(groups).sort((a, b) => {
      const diffUsia =
        (urutanUsia[a.k_usia?.toUpperCase()] || 9) -
        (urutanUsia[b.k_usia?.toUpperCase()] || 9);
      if (diffUsia !== 0) return diffUsia;

      const kelasA = (a.kelas || "").toUpperCase();
      const kelasB = (b.kelas || "").toUpperCase();
      if (kelasA.includes("UNDER") && !kelasB.includes("UNDER")) return -1;
      if (!kelasA.includes("UNDER") && kelasB.includes("UNDER")) return 1;
      return kelasA.localeCompare(kelasB);
    });
  };

  const groupedTanding = groupByCategory(detailPemenang?.tanding || []);
  const groupedSeni = groupByCategory(detailPemenang?.seni || []);

  const downloadExcel = () => {
    // Gunakan array asli untuk excel agar tetap satu baris satu data
    const excelData = [];
    const processData = (data, kategori) => {
      data.forEach((item) => {
        const infoKategori = `${item.k_usia} ${item.kelas || ""} (${
          item.jenkel
        })`.trim();
        if (item.juara1?.nama) {
          excelData.push({
            Kategori: kategori,
            Kelas: infoKategori,
            Juara: "Juara 1",
            Nama: hurufKapital(item.juara1.nama),
            Sekolah: item.juara1.sekolah,
            Kontingen: hurufKapital(item.juara1.kontingen),
          });
        }
        if (item.juara2?.nama) {
          excelData.push({
            Kategori: kategori,
            Kelas: infoKategori,
            Juara: "Juara 2",
            Nama: hurufKapital(item.juara2.nama),
            Sekolah: hurufKapital(item.juara2.sekolah),
            Kontingen: hurufKapital(item.juara2.kontingen),
          });
        }
        item.juara3?.forEach((j3) => {
          if (j3.nama)
            excelData.push({
              Kategori: kategori,
              Kelas: infoKategori,
              Juara: "Juara 3",
              Nama: hurufKapital(j3.nama),
              Sekolah: hurufKapital(j3.sekolah),
              Kontingen: hurufKapital(j3.kontingen),
            });
        });
      });
    };
    processData(detailPemenang?.tanding || [], "TANDING");
    processData(detailPemenang?.seni || [], "SENI");
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Pemenang");
    XLSX.writeFile(workbook, "Daftar_Pemenang_Turnamen.xlsx");
  };

  const CardPemenang = ({ item, isSeni }) => {
    const hasJuara3 = item.juara3 && item.juara3.some((j) => j && j.nama);

    return (
      <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden print:break-inside-avoid h-full flex flex-col min-h-85">
        <div
          className={`${
            isSeni ? "bg-purple-800" : "bg-slate-800"
          } p-3 text-white flex justify-between items-center`}
        >
          <span className="font-bold text-sm">
            {item.k_usia} {!isSeni && `- ${item.kelas}`}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
              item.jenkel === "Putra"
                ? "bg-blue-500 text-white"
                : "bg-pink-500 text-white"
            }`}
          >
            {item.jenkel.toUpperCase()}
          </span>
        </div>
        <div className="p-4 space-y-3 flex-1 flex flex-col justify-start">
          {item.juara1?.nama && (
            <JuaraRow
              label="Juara 1"
              medal="🥇"
              color="bg-yellow-50"
              borderColor="border-yellow-200"
              data={item.juara1}
            />
          )}
          {item.juara2?.nama && (
            <JuaraRow
              label="Juara 2"
              medal="🥈"
              color="bg-slate-50"
              borderColor="border-slate-200"
              data={item.juara2}
            />
          )}
          {hasJuara3 && (
            <>
              {isSeni ? (
                /* TAMPILAN SENI: Ukuran sama besar dengan Juara 1 & 2 */
                <div className="space-y-3">
                  {item.juara3.map((j, i) =>
                    j?.nama ? (
                      <JuaraRow
                        key={i}
                        label="Juara 3"
                        medal="🥉"
                        color="bg-orange-50"
                        borderColor="border-orange-200"
                        data={j}
                      />
                    ) : null
                  )}
                </div>
              ) : (
                /* TAMPILAN TANDING: Tetap menggunakan grid kecil (seperti sebelumnya) */
                <div
                  className={`grid ${
                    item.juara3.filter((j) => j.nama).length > 1
                      ? "grid-cols-2"
                      : "grid-cols-1"
                  } gap-2`}
                >
                  {item.juara3.map((j, i) =>
                    j?.nama ? (
                      <div
                        key={i}
                        className="flex items-center gap-2 bg-orange-50 p-2 rounded-lg border border-orange-200"
                      >
                        <span className="text-lg">🥉</span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-bold uppercase opacity-60 text-orange-700">
                            Juara 3
                          </p>
                          <p className="text-[14px] font-bold text-slate-800 truncate">
                            {hurufKapital(j.nama)}
                          </p>
                          <p className="text-[12px] text-slate-500 truncate">
                            {j.kontingen}
                          </p>
                        </div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </>
          )}

          {!item.juara1?.nama && !item.juara2?.nama && !hasJuara3 && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-center text-xs text-gray-400 italic py-4">
                Pemenang belum ditentukan
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const JuaraRow = ({ label, medal, color, borderColor, data }) => (
    <div
      className={`flex items-center gap-4 ${color} p-2 rounded-lg border ${borderColor}`}
    >
      <span className="text-2xl">{medal}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-bold uppercase opacity-60">{label}</p>
        <p className="font-extrabold text-slate-900 text-md truncate">
          {hurufKapital(data?.nama) || "-"}
        </p>
        <p className="text-[12px] text-slate-500 truncate">
          {data?.sekolah ? `${hurufKapital(data.sekolah)} ` : ""}(
          {hurufKapital(data?.kontingen) || "-"})
        </p>
      </div>
    </div>
  );

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center text-slate-800 mb-8 uppercase tracking-tighter">
        Daftar Pemenang Turnamen
      </h1>

      <div className="flex gap-4 mb-8 justify-start">
        <button
          onClick={() =>
            DaftarJuaraPDFDownloader(
              detailPemenang?.tanding,
              detailPemenang?.seni
            )
          }
          className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg active:scale-95 transition-all"
        >
          PDF
        </button>
        <button
          onClick={downloadExcel}
          className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg active:scale-95 transition-all"
        >
          Excel
        </button>
      </div>

      <SectionTitle title="KATEGORI TANDING" color="border-blue-600" />
      <div className="grid grid-cols-2 gap-6 mb-12">
        <HeaderJenkel />
        {groupedTanding.map((group, idx) => (
          <PairRow key={idx} group={group} isSeni={false} Card={CardPemenang} />
        ))}
      </div>

      <SectionTitle title="KATEGORI SENI" color="border-purple-600" />
      <div className="grid grid-cols-2 gap-6">
        <HeaderJenkel />
        {groupedSeni.map((group, idx) => (
          <PairRow key={idx} group={group} isSeni={true} Card={CardPemenang} />
        ))}
      </div>
    </div>
  );
}

// --- SUB COMPONENTS ---
const SectionTitle = ({ title, color }) => (
  <h2
    className={`text-xl font-bold text-slate-700 mb-4 border-l-4 ${color} pl-3 uppercase`}
  >
    {title}
  </h2>
);

const HeaderJenkel = () => (
  <div className="col-span-2 grid grid-cols-2 gap-6 text-center font-black text-slate-400 text-xs tracking-widest -mb-3.75">
    <div>PUTRA</div>
    <div>PUTRI</div>
  </div>
);

const PairRow = ({ group, isSeni, Card }) => (
  <>
    <div className="h-full">
      {group.putra ? (
        <Card item={group.putra} isSeni={isSeni} />
      ) : (
        <EmptyCard text="Putra" kelas={group.kelas} />
      )}
    </div>
    <div className="h-full">
      {group.putri ? (
        <Card item={group.putri} isSeni={isSeni} />
      ) : (
        <EmptyCard text="Putri" kelas={group.kelas} />
      )}
    </div>
  </>
);

const EmptyCard = ({ text, kelas }) => (
  <div className="bg-gray-100/50 border-2 border-dashed border-gray-200 rounded-xl h-full flex flex-col items-center justify-center p-8 text-center">
    <span className="text-3xl opacity-20 mb-2">🚫</span>
    <p className="text-gray-400 text-xs italic font-medium">
      Tidak ada kelas
      <br />
      {kelas} - {text}
    </p>
  </div>
);

export default DaftarPemenang;
