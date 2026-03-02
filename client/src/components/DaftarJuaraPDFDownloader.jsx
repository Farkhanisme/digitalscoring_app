import jsPDF from "jspdf";
import "jspdf-autotable";
import { hurufKapital } from "../util/capitalize";

export const DaftarJuaraPDFDownloader = (dataTanding, dataSeni) => {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Header ---
  doc.setFontSize(18);
  doc.text("DAFTAR PEMENANG TURNAMEN", pageWidth / 2, 15, { align: "center" });
  doc.setFontSize(10);
  doc.text(
    `Dicetak pada: ${new Date().toLocaleString("id-ID")}`,
    pageWidth / 2,
    22,
    { align: "center" }
  );

  let finalY = 30;

  // --- SEKSI TANDING ---
  if (dataTanding.length > 0) {
    doc.setFontSize(14);
    doc.setTextColor(40);
    doc.text("KATEGORI TANDING", 14, finalY);

    const tableRows = [];
    dataTanding.forEach((item) => {
      const juara3Names = item.juara3
        .map((j) => `${hurufKapital(j.nama)} (${hurufKapital(j.kontingen)})`)
        .join("\n\n");

      tableRows.push([
        `${item.k_usia}\n${item.kelas}\n(${item.jenkel})`,
        `${hurufKapital(item.juara1?.nama || "-")}\n[${hurufKapital(
          item.juara1?.kontingen || "-"
        )}]`,
        `${hurufKapital(item.juara2?.nama || "-")}\n[${hurufKapital(
          item.juara2?.kontingen || "-"
        )}]`,
        juara3Names || "-",
      ]);
    });

    doc.autoTable({
      startY: finalY + 5,
      head: [["Kelas", "Juara 1", "Juara 2", "Juara 3 Bersama"]],
      body: tableRows,
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59] }, // Slate-800
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 45 },
        2: { cellWidth: 45 },
      },
    });
    finalY = doc.lastAutoTable.finalY + 15;
  }

  // --- SEKSI SENI ---
  if (dataSeni.length > 0) {
    // Cek jika butuh halaman baru
    if (finalY > 230) {
      doc.addPage();
      finalY = 20;
    }

    doc.setFontSize(14);
    doc.text("KATEGORI SENI", 14, finalY);

    const seniRows = [];
    dataSeni.forEach((item) => {
      // Hanya masukkan yang sudah ada pemenangnya
      if (item.juara1 || item.juara2 || item.juara3.length > 0) {
        seniRows.push([
          `${item.k_usia}\n(${item.jenkel})`,
          `${hurufKapital(item.juara1?.nama || "-")}\n[${hurufKapital(
            item.juara1?.kontingen || "-"
          )}]`,
          `${hurufKapital(item.juara2?.nama || "-")}\n[${hurufKapital(
            item.juara2?.kontingen || "-"
          )}]`,
          item.juara3.map((j) => hurufKapital(j.nama)).join(", ") || "-",
        ]);
      }
    });

    doc.autoTable({
      startY: finalY + 5,
      head: [["Kategori", "Juara 1", "Juara 2", "Juara 3"]],
      body: seniRows,
      theme: "grid",
      headStyles: { fillColor: [107, 33, 168] }, // Purple-800
      styles: { fontSize: 8 },
    });
  }

  doc.save("Daftar_Pemenang_Turnamen.pdf");
};
