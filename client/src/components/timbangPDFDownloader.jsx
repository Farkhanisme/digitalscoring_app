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

const timbangPDFDownloader = ({ dataAtlet }) => {
  const generatePDF = async () => {
    let jspdfModule;
    try {
      [jspdfModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
    } catch (error) {
      console.error("Gagal memuat modul PDF:", error);
      alert("Gagal memuat library PDF.");
      return;
    }

    const ActualJsPDF = jspdfModule.default || jspdfModule.jsPDF;
    const doc = new ActualJsPDF("p", "pt", "a4");
    const margin = 40;
    let finalY = margin;

    // --- 1. DEFINISI URUTAN KATEGORI USIA ---
    const urutanUsia = {
      "USIA DINI": 1,
      "PRA REMAJA": 2,
      REMAJA: 3,
      DEWASA: 4, // Tambahan jika ada
    };

    // --- 2. PROSES SORTING DATA ---
    const sortedData = [...dataAtlet].sort((a, b) => {
      // A. Urutkan berdasarkan Kategori Usia
      const usiaA = (a.k_usia || "").toUpperCase();
      const usiaB = (b.k_usia || "").toUpperCase();
      const rankA = urutanUsia[usiaA] || 99;
      const rankB = urutanUsia[usiaB] || 99;

      if (rankA !== rankB) return rankA - rankB;

      // B. Jika Usia sama, urutkan berdasarkan Kelas (Ascending)
      const kelasA = (a.kelas || "").toUpperCase();
      const kelasB = (b.kelas || "").toUpperCase();
      if (kelasA !== kelasB) return kelasA.localeCompare(kelasB);

      // C. Jika Kelas sama, urutkan Nama
      return (a.nama_atlet || "").localeCompare(b.nama_atlet || "");
    });

    // --- 3. PENGELOMPOKAN BERDASARKAN KONTINGEN ---
    const groupedByKontingen = sortedData.reduce((acc, atlet) => {
      const kontingen = atlet.kontingen || "TANPA KONTINGEN";
      if (!acc[kontingen]) acc[kontingen] = [];
      acc[kontingen].push(atlet);
      return acc;
    }, {});

    // Judul Utama
    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("TIMBANG BADAN", doc.internal.pageSize.getWidth() / 2, finalY, {
      align: "center",
    });
    finalY += 30;

    const head = [
      ["No", "Nama Atlet", "Kategori Usia", "Kelas", "BB (Kg)", "TTD"],
    ];

    Object.keys(groupedByKontingen)
      .sort()
      .forEach((kontingen) => {
        const atletList = groupedByKontingen[kontingen];

        if (finalY + 60 > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          finalY = margin;
        }

        // Label Kontingen
        doc.setFillColor(40, 40, 40);
        doc.rect(
          margin,
          finalY,
          doc.internal.pageSize.getWidth() - 2 * margin,
          22,
          "F"
        );
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.text(
          `KONTINGEN: ${kontingen.toUpperCase()}`,
          margin + 10,
          finalY + 15
        );
        doc.setTextColor(0, 0, 0);
        finalY += 22;

        const body = atletList.map((atlet, index) => [
          index + 1,
          hurufKapital(atlet.nama_atlet || atlet.nama),
          atlet.k_usia?.toUpperCase() || "-",
          `${atlet.kelas?.toUpperCase() || "-"} ${
            atlet.jenkel?.toUpperCase() === "PUTRA" ? "PA" : "PI"
          }`,
          "",
          "",
        ]);

        doc.autoTable({
          startY: finalY,
          head: head,
          body: body,
          theme: "grid",
          margin: { left: margin, right: margin },
          styles: { fontSize: 8, halign: "center", valign: "middle" },
          headStyles: {
            fillColor: [200, 200, 200],
            textColor: [0, 0, 0],
            fontStyle: "bold",
          },
          columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: 160, halign: "left" },
            2: { cellWidth: 90 },
            3: { cellWidth: 80 },
            4: { cellWidth: 60 },
            5: { cellWidth: 100 },
          },
          didParseCell: (data) => {
            if (data.row.section === "body") {
              data.cell.styles.minCellHeight = 25; // Ruang ekstra untuk TTD manual
            }
          },
        });

        finalY = doc.lastAutoTable.finalY + 20;
      });

    doc.save(`Data_Timbang_Atlet.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition shadow-md"
    >
      <FaDownload className="w-4 h-4" />
      Unduh PDF Timbang Badan
    </button>
  );
};

export default timbangPDFDownloader;
