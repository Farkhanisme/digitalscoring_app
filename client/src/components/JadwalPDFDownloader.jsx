/* eslint-disable react/prop-types */
import { FaDownload } from "react-icons/fa";

const hurufKapital = (str) => {
  return str
    ? str
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ")
    : str;
};

const JadwalPDFDownloader = ({ jadwalByGelanggang, sortedGelanggangs }) => {
  const generatePDF = async () => {
    let jspdfModule;
    try {
      [jspdfModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
    } catch (error) {
      alert("Gagal memuat library PDF.");
      return;
    }

    const ActualJsPDF = jspdfModule.default || jspdfModule.jsPDF;
    const doc = new ActualJsPDF("p", "pt", "a4");
    const margin = 40;

    // Filter & Urutkan Gelanggang
    const isSingleTableMode = !sortedGelanggangs.some(
      (key) => key !== "Belum Ditentukan"
    );
    let gelanggangKeysToProcess = isSingleTableMode
      ? ["Belum Ditentukan"]
      : sortedGelanggangs
          .filter((key) => key !== "Belum Ditentukan")
          .sort((a, b) => parseInt(a) - parseInt(b));

    if (!isSingleTableMode && sortedGelanggangs.includes("Belum Ditentukan")) {
      gelanggangKeysToProcess.push("Belum Ditentukan");
    }

    gelanggangKeysToProcess.forEach((gelanggangKey, indexGelanggang) => {
      const data = jadwalByGelanggang[gelanggangKey];
      if (!data || data.length === 0) return;

      // --- LOGIKA HALAMAN BARU ---
      // Jika ini bukan gelanggang pertama, tambahkan halaman baru
      if (indexGelanggang > 0) {
        doc.addPage();
      }

      let currentY = margin;

      // Judul Utama (Hanya muncul di halaman paling pertama / Gelanggang pertama)
      if (indexGelanggang === 0) {
        doc.setFontSize(18);
        doc.setTextColor(0, 0, 0);
        doc.text(
          "JADWAL PERTANDINGAN",
          doc.internal.pageSize.getWidth() / 2,
          currentY,
          { align: "center" }
        );
        currentY += 30;
      }

      // --- HEADER GELANGGANG ---
      const rectWidth = doc.internal.pageSize.getWidth() - margin * 2;
      if (gelanggangKey === "Belum Ditentukan") {
        doc.setFillColor(108, 117, 125);
      } else {
        doc.setFillColor(34, 139, 34);
      }

      doc.rect(margin, currentY, rectWidth, 25, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont(undefined, "bold");
      doc.text(
        `GELANGGANG ${gelanggangKey}`,
        doc.internal.pageSize.getWidth() / 2,
        currentY + 17,
        { align: "center" }
      );

      currentY += 35;

      // --- PERSIAPAN DATA BODY ---
      const body = data.map((jadwal, index) => {
        const kelasMentah =
          jadwal.kelas || jadwal.kelas_merah || jadwal.kelas_partai || "";
        const jenkelMentah =
          jadwal.jenkel || jadwal.jenkel_merah || jadwal.jenkel_partai || "";
        const jenkelFinal =
          jenkelMentah.toUpperCase() === "PUTRA"
            ? "PA"
            : jenkelMentah.toUpperCase() === "PUTRI"
            ? "PI"
            : jenkelMentah;
        const usiaFinal =
          jadwal.k_usia || jadwal.usia_merah || jadwal.usia_partai || "";
        const kelasFinalDisplay = `${kelasMentah} ${jenkelFinal}\n${usiaFinal}`;

        const namaMerahFinal = jadwal.nama_merah
          ? hurufKapital(jadwal.nama_merah)
          : jadwal.nama_pemenang_lawan_merah
          ? hurufKapital(jadwal.nama_pemenang_lawan_merah)
          : jadwal.partai_lawan_1
          ? `Pemenang partai ${jadwal.partai_lawan_1}`
          : "BYE";

        const namaBiruFinal = jadwal.nama_biru
          ? hurufKapital(jadwal.nama_biru)
          : jadwal.nama_pemenang_lawan_biru
          ? hurufKapital(jadwal.nama_pemenang_lawan_biru)
          : jadwal.partai_lawan_2
          ? `Pemenang partai ${jadwal.partai_lawan_2}`
          : "BYE";

        const kontingenMerah =
          jadwal.kontingen_merah || jadwal.kontingen_pemenang_lawan_merah || "";
        const kontingenBiru =
          jadwal.kontingen_biru || jadwal.kontingen_pemenang_lawan_biru || "";

        return [
          index + 1,
          jadwal.babak,
          kelasFinalDisplay,
          kontingenMerah
            ? `${namaMerahFinal}\n(${kontingenMerah})`
            : namaMerahFinal,
          kontingenBiru
            ? `${namaBiruFinal}\n(${kontingenBiru})`
            : namaBiruFinal,
        ];
      });

      // --- RENDER TABEL ---
      doc.autoTable({
        startY: currentY,
        head: [["No", "Babak", "Kelas", "Sudut Merah", "Sudut Biru"]],
        body: body,
        theme: "grid",
        margin: { left: margin, right: margin, bottom: margin },
        styles: { fontSize: 8, halign: "center", valign: "middle" },
        headStyles: {
          fillColor: [255, 255, 0],
          textColor: [0, 0, 0],
          fontStyle: "bold",
        },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 60 },
          2: { cellWidth: 80 },
          3: { textColor: [200, 0, 0], fontStyle: "bold" },
          4: { textColor: [0, 0, 200], fontStyle: "bold" },
        },
      });
    });

    doc.save("Jadwal_Pertandingan_Per_Gelanggang.pdf");
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 shadow-md"
    >
      <FaDownload className="w-4 h-4" />
      Unduh Jadwal PDF
    </button>
  );
};

export default JadwalPDFDownloader;
