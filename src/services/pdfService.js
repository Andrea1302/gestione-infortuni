import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { INJURY_CATEGORIES } from "../db/database";

export const generateInjuryReport = (data) => {
  const {
    players,
    injuries,
    activeInjuries,
    closedInjuries,
    totalDaysLost,
    avgDaysPerInjury,
    injuredPlayers,
    topInjuredPlayers,
    injuriesByCategory,
  } = data;

  // Crea documento PDF
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ==========================================
  // HEADER
  // ==========================================
  doc.setFillColor(59, 130, 246); // Primary blue
  doc.rect(0, 0, pageWidth, 40, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("REPORT INFORTUNI", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  const today = new Date().toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  doc.text(`Generato il ${today}`, pageWidth / 2, 30, { align: "center" });

  // ==========================================
  // KPI SECTION
  // ==========================================
  let yPos = 55;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Statistiche Principali", 14, yPos);

  yPos += 10;

  // KPI Boxes
  const kpis = [
    { label: "Totale Giocatori", value: players.length, color: [59, 130, 246] },
    {
      label: "Infortuni Attivi",
      value: activeInjuries.length,
      color: [239, 68, 68],
    },
    {
      label: "Infortuni Chiusi",
      value: closedInjuries.length,
      color: [34, 197, 94],
    },
    {
      label: "Giocatori Infortunati",
      value: injuredPlayers,
      color: [251, 146, 60],
    },
  ];

  const boxWidth = (pageWidth - 40) / 4;
  const boxHeight = 25;

  kpis.forEach((kpi, index) => {
    const xPos = 14 + index * (boxWidth + 3);

    // Box background
    doc.setFillColor(...kpi.color);
    doc.roundedRect(xPos, yPos, boxWidth, boxHeight, 3, 3, "F");

    // Value
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text(kpi.value.toString(), xPos + boxWidth / 2, yPos + 12, {
      align: "center",
    });

    // Label
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(kpi.label, xPos + boxWidth / 2, yPos + 20, { align: "center" });
  });

  yPos += 35;

  // Giorni totali persi e media
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Giorni Totali Persi: ${totalDaysLost}`, 14, yPos);
  doc.text(
    `Media per Infortunio: ${avgDaysPerInjury} giorni`,
    pageWidth / 2,
    yPos
  );
  doc.text(
    `Disponibili: ${players.length - injuredPlayers}`,
    pageWidth - 60,
    yPos
  );

  yPos += 15;

  // ==========================================
  // INFORTUNI ATTIVI TABLE
  // ==========================================
  if (activeInjuries.length > 0) {
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Infortuni Attivi", 14, yPos);

    yPos += 5;

    const activeTableData = activeInjuries.map((inj) => {
      const player = players.find((p) => p.id === inj.playerId);
      const category = INJURY_CATEGORIES.find((c) => c.value === inj.category);
      const daysActive = Math.ceil(
        (new Date() - new Date(inj.startDate)) / (1000 * 60 * 60 * 24)
      );

      return [
        player?.name || "Sconosciuto",
        inj.type,
        category?.label || "Altro",
        new Date(inj.startDate).toLocaleDateString("it-IT"),
        `${daysActive} giorni`,
      ];
    });

    autoTable(doc, {
      startY: yPos,
      head: [["Giocatore", "Tipo", "Categoria", "Data Inizio", "Durata"]],
      body: activeTableData,
      theme: "striped",
      headStyles: {
        fillColor: [59, 130, 246],
        fontSize: 10,
        fontStyle: "bold",
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      margin: { left: 14, right: 14 },
    });

    yPos = doc.lastAutoTable.finalY + 15;
  }

  // ==========================================
  // INFORTUNI PER CATEGORIA
  // ==========================================
  if (yPos > pageHeight - 80) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Distribuzione per Categoria", 14, yPos);

  yPos += 5;

  const categoryTableData = injuriesByCategory.map((cat) => [
    `${cat.icon} ${cat.name}`,
    cat.value.toString(),
    `${((cat.value / injuries.length) * 100).toFixed(1)}%`,
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [["Categoria", "Numero", "Percentuale"]],
    body: categoryTableData,
    theme: "grid",
    headStyles: {
      fillColor: [34, 197, 94],
      fontSize: 10,
    },
    styles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  yPos = doc.lastAutoTable.finalY + 15;

  // ==========================================
  // TOP 5 GIOCATORI PIÙ INFORTUNATI
  // ==========================================
  if (topInjuredPlayers.length > 0) {
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Top 5 Giocatori Più Infortunati", 14, yPos);

    yPos += 5;

    const topPlayersData = topInjuredPlayers.map((player, index) => [
      `#${index + 1}`,
      player.name,
      `N° ${player.number || "-"}`,
      player.count.toString(),
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [["Pos.", "Giocatore", "Numero", "Infortuni"]],
      body: topPlayersData,
      theme: "plain",
      headStyles: {
        fillColor: [251, 146, 60],
        fontSize: 10,
      },
      styles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    yPos = doc.lastAutoTable.finalY + 10;
  }

  // ==========================================
  // FOOTER
  // ==========================================
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Line
    doc.setDrawColor(200, 200, 200);
    doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);

    // Footer text
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.text(
      "Player Injury Tracker - Report Generato Automaticamente",
      pageWidth / 2,
      pageHeight - 12,
      { align: "center" }
    );

    // Page number
    doc.text(`Pagina ${i} di ${pageCount}`, pageWidth - 14, pageHeight - 12, {
      align: "right",
    });
  }

  // ==========================================
  // SAVE PDF
  // ==========================================
  const filename = `report-infortuni-${
    new Date().toISOString().split("T")[0]
  }.pdf`;
  doc.save(filename);
};
