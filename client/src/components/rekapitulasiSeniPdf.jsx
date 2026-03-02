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

const rekapitulasiSeniPdf = ({ dataAtlet }) => {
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
    const doc = new ActualJsPDF("l", "pt", "a4");
    const margin = 75;
    let finalY = margin;

    // --- 1. DEFINISI URUTAN ---
    const urutanUsia = {
      "USIA DINI": 1,
      "PRA REMAJA": 2,
      REMAJA: 3,
      DEWASA: 4,
    };

    const urutanJenkel = {
      PUTRA: 1,
      PUTRI: 2,
    };

    // --- 2. PROSES SORTING MULTI-LEVEL ---
    const sortedData = [...dataAtlet].sort((a, b) => {
      // A. Berdasarkan Gelanggang
      const gelangA = String(a.gelanggang || "").toUpperCase();
      const gelangB = String(b.gelanggang || "").toUpperCase();
      if (gelangA !== gelangB) return gelangA.localeCompare(gelangB);

      // B. Berdasarkan Kategori Usia
      const rankUsiaA = urutanUsia[(a.k_usia || "").toUpperCase()] || 99;
      const rankUsiaB = urutanUsia[(b.k_usia || "").toUpperCase()] || 99;
      if (rankUsiaA !== rankUsiaB) return rankUsiaA - rankUsiaB;

      // C. Berdasarkan Jenis Kelamin (Putra dulu baru Putri)
      const jenkelA = (a.jenkel || "").toUpperCase();
      const jenkelB = (b.jenkel || "").toUpperCase();
      const rankJenkelA = urutanJenkel[jenkelA] || 99;
      const rankJenkelB = urutanJenkel[jenkelB] || 99;
      if (rankJenkelA !== rankJenkelB) return rankJenkelA - rankJenkelB;

      // D. Berdasarkan No Urut (Partai)
      return (parseInt(a.urut) || 0) - (parseInt(b.urut) || 0);
    });

    // --- 3. PENGELOMPOKAN BERDASARKAN GELANGGANG ---
    const groupedByGelanggang = sortedData.reduce((acc, atlet) => {
      const gelanggang = atlet.gelanggang
        ? `GELANGGANG ${atlet.gelanggang}`
        : "TANPA GELANGGANG";
      if (!acc[gelanggang]) acc[gelanggang] = [];
      acc[gelanggang].push(atlet);
      return acc;
    }, {});

    // Judul Utama
    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text(
      "FORMULIR PENILAIAN PERTANDINGAN",
      doc.internal.pageSize.getWidth() / 2,
      finalY,
      {
        align: "center",
      }
    );
    finalY += 20;

    const head = [
      [
        "No",
        "Nama Atlet",
        "Kategori",
        "Juri 1",
        "Juri 2",
        "Juri 3",
        "Juri 4",
        "Juri 5",
        "Waktu",
        "Total",
        "Keterangan",
      ],
    ];

    Object.keys(groupedByGelanggang)
      .sort()
      .forEach((gelanggang) => {
        const atletList = groupedByGelanggang[gelanggang];

        if (finalY + 80 > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          finalY = margin;
        }

        // Label Gelanggang
        doc.setFillColor(44, 62, 80);
        doc.rect(
          margin,
          finalY,
          doc.internal.pageSize.getWidth() - 2 * margin,
          22,
          "F"
        );
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text(gelanggang.toUpperCase(), margin + 10, finalY + 15);
        doc.setTextColor(0, 0, 0);
        finalY += 22;

        const body = atletList.map((atlet) => [
          atlet.urut || "-",
          hurufKapital(atlet.nama_atlet || atlet.nama),
          `${atlet.k_usia || ""} (${atlet.jenkel === "Putra" ? "PA" : "PI"})`, // Gabungan Usia & Jenkel
          "",
          "",
          "",
          "",
          "",
          "",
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
            fillColor: [230, 230, 230],
            textColor: [0, 0, 0],
            fontStyle: "bold",
          },
          columnStyles: {
            0: { cellWidth: 30 },
            1: { cellWidth: 130, halign: "left" },
            2: { cellWidth: 100, halign: "left" }, // Kolom Kategori
            3: { cellWidth: 40 },
            4: { cellWidth: 40 },
            5: { cellWidth: 40 },
            6: { cellWidth: 40 },
            7: { cellWidth: 40 },
            8: { cellWidth: 45 },
            9: { cellWidth: 45 },
            10: { cellWidth: 142 },
          },
          didParseCell: (data) => {
            if (data.row.section === "body") {
              data.cell.styles.minCellHeight = 22;
            }
          },
        });

        finalY = doc.lastAutoTable.finalY + 25;
      });

    doc.save(`Rekap_Seni_${new Date().toLocaleDateString()}.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition shadow-md"
    >
      <FaDownload className="w-4 h-4" />
      Unduh PDF Penilaian Seni
    </button>
  );
};

export default rekapitulasiSeniPdf;
