import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import type { PortfolioResult } from "./cgt";
import type { Property, TaxpayerProfile } from "./types";
import { fmtAUD, fmtDate, fmtPct, sumCosts } from "./cgt";
import { formatAddress, shortAddress } from "./address";
import {
  APP_AUTHOR,
  DISCOUNT_SOURCES,
  INDEXATION_SOURCES,
} from "./sources";

const today = () => {
  const d = new Date();
  return d.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const fileStamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
};

// ============================================================
//                          PDF
// ============================================================

export function exportToPDF(
  properties: Property[],
  taxpayer: TaxpayerProfile,
  result: PortfolioResult,
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = margin;

  // ---------- Header band ----------
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.rect(0, 0, pageW, 90, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Property CGT Report", margin, 45);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Generated ${today()}`, margin, 65);
  doc.text(
    `${properties.length} ${properties.length === 1 ? "property" : "properties"}`,
    margin,
    80,
  );

  // Headline tax (right)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("CGT payable", pageW - margin, 45, { align: "right" });
  doc.setFontSize(20);
  doc.text(fmtAUD(result.cgtPayable), pageW - margin, 70, { align: "right" });

  y = 120;
  doc.setTextColor(15, 23, 42);

  // ---------- Taxpayer summary ----------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Taxpayer profile", margin, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    theme: "plain",
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [71, 85, 105], cellWidth: 200 },
      1: { halign: "right" },
    },
    body: [
      ["Annual taxable income", fmtAUD(taxpayer.annualIncome)],
      ["Carried-forward losses", fmtAUD(taxpayer.carriedLosses)],
      [
        "Medicare levy (2%)",
        taxpayer.includeMedicare ? "Included" : "Not included",
      ],
    ],
    margin: { left: margin, right: margin },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY + 18;

  // ---------- Portfolio summary ----------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Portfolio summary", margin, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    theme: "striped",
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    styles: { fontSize: 9 },
    head: [["Item", "Amount"]],
    body: [
      ["Gross capital gains", fmtAUD(result.totalGrossGains)],
      ["Capital losses (current year)", `- ${fmtAUD(result.totalCapitalLosses)}`],
      ["Carried-forward losses", `- ${fmtAUD(result.carriedLosses)}`],
      ["Gain after losses", fmtAUD(result.netGainBeforeAdjustment)],
      [
        result.method === "indexation"
          ? "Indexation real-gain pool"
          : "50% CGT discount applied",
        result.method === "indexation"
          ? fmtAUD(result.totalRealGains)
          : `- ${fmtAUD(result.discountApplied)}`,
      ],
      ["Net capital gain (assessable)", fmtAUD(result.netCapitalGain)],
      ["Baseline tax (income only)", fmtAUD(result.baselineTax)],
      ["Tax with capital gain", fmtAUD(result.taxWithGain)],
      ["CGT payable", fmtAUD(result.cgtPayable)],
      ["Effective rate on gain", fmtPct(result.effectiveRate)],
      ["Cash kept after tax", fmtAUD(result.netCashAfterTax)],
    ],
    columnStyles: { 1: { halign: "right" } },
    margin: { left: margin, right: margin },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY + 24;

  // ---------- Per-property pages ----------
  properties.forEach((p, idx) => {
    const pr = result.perProperty[idx];
    if (!pr) return;

    // Estimate space needed; add page if low
    if (y > 600) {
      doc.addPage();
      y = margin;
    }

    // Property header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, pageW - margin * 2, 50, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `${idx + 1}. ${p.nickname || shortAddress(p.address) || "Property"}`,
      margin + 12,
      y + 20,
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const addr = formatAddress(p.address);
    if (addr) doc.text(addr, margin + 12, y + 38);

    // Right side – held / gain
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(pr.isLoss ? 220 : 5, pr.isLoss ? 38 : 150, pr.isLoss ? 38 : 105);
    doc.text(
      `${pr.isLoss ? "-" : ""}${fmtAUD(Math.abs(pr.grossGain))}`,
      pageW - margin - 12,
      y + 20,
      { align: "right" },
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Held ${pr.ownershipYears.toFixed(2)} yrs${pr.discountEligible ? " - 50% discount" : ""}`,
      pageW - margin - 12,
      y + 38,
      { align: "right" },
    );

    y += 62;
    doc.setTextColor(15, 23, 42);

    // Dates / prices table
    autoTable(doc, {
      startY: y,
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 5 },
      headStyles: { fillColor: [226, 232, 240], textColor: [15, 23, 42] },
      head: [["", "Date", "Amount"]],
      body: [
        ["Purchase", fmtDate(p.purchaseDate), fmtAUD(p.purchasePrice)],
        ["Sale", fmtDate(p.saleDate), fmtAUD(p.salePrice)],
      ],
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 100 },
        2: { halign: "right" },
      },
      margin: { left: margin, right: margin },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 10;

    // Cost base breakdown
    const acqRows = p.acquisitionCosts.map((c) => [
      `  ${c.label}`,
      fmtAUD(c.amount),
    ]);
    const impRows = p.capitalImprovements.map((c) => [
      `  ${c.label}`,
      fmtAUD(c.amount),
    ]);
    const dispRows = p.disposalCosts.map((c) => [
      `  ${c.label}`,
      fmtAUD(c.amount),
    ]);

    const costBody: (string | { content: string; styles?: object })[][] = [
      [
        { content: "Purchase price", styles: { fontStyle: "bold" } },
        { content: fmtAUD(p.purchasePrice), styles: { fontStyle: "bold" } },
      ],
      [
        {
          content: `Acquisition costs (${fmtAUD(sumCosts(p.acquisitionCosts))})`,
          styles: { fontStyle: "bold", fillColor: [240, 253, 244] },
        },
        {
          content: "",
          styles: { fillColor: [240, 253, 244] },
        },
      ],
      ...acqRows,
      [
        {
          content: `Capital improvements (${fmtAUD(sumCosts(p.capitalImprovements))})`,
          styles: { fontStyle: "bold", fillColor: [238, 242, 255] },
        },
        { content: "", styles: { fillColor: [238, 242, 255] } },
      ],
      ...impRows,
      [
        {
          content: `Disposal costs (${fmtAUD(sumCosts(p.disposalCosts))})`,
          styles: { fontStyle: "bold", fillColor: [255, 251, 235] },
        },
        { content: "", styles: { fillColor: [255, 251, 235] } },
      ],
      ...dispRows,
      [
        {
          content: "Less: Capital works deductions (Div 43)",
          styles: { fillColor: [254, 242, 242], textColor: [159, 18, 57] },
        },
        {
          content: `- ${fmtAUD(p.capitalWorksDeductions)}`,
          styles: { fillColor: [254, 242, 242], textColor: [159, 18, 57] },
        },
      ],
      [
        {
          content: "Less: Other reductions",
          styles: { fillColor: [254, 242, 242], textColor: [159, 18, 57] },
        },
        {
          content: `- ${fmtAUD(p.otherCostBaseReductions)}`,
          styles: { fillColor: [254, 242, 242], textColor: [159, 18, 57] },
        },
      ],
      [
        { content: "Total cost base", styles: { fontStyle: "bold" } },
        { content: fmtAUD(pr.costBase), styles: { fontStyle: "bold" } },
      ],
    ];

    autoTable(doc, {
      startY: y,
      theme: "plain",
      styles: { fontSize: 9, cellPadding: 4 },
      head: [["Cost base breakdown", ""]],
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: 255,
        fontStyle: "bold",
      },
      body: costBody as never,
      columnStyles: { 1: { halign: "right", cellWidth: 130 } },
      margin: { left: margin, right: margin },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 10;

    // Gain calc
    autoTable(doc, {
      startY: y,
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229], textColor: 255 },
      styles: { fontSize: 9 },
      head: [["Gain calculation", ""]],
      body: [
        ["Proceeds (sale price x ownership share)", fmtAUD(pr.proceeds)],
        ["Less: Cost base", `- ${fmtAUD(pr.costBase)}`],
        [
          pr.isLoss ? "Capital loss" : "Gross capital gain",
          `${pr.isLoss ? "-" : ""}${fmtAUD(Math.abs(pr.grossGain))}`,
        ],
        ["Main-residence exemption", `- ${fmtAUD(pr.ppoReduction)}`],
        ["Assessable before discount", fmtAUD(pr.assessableBeforeDiscount)],
        [
          `50% CGT discount ${pr.discountEligible ? "(eligible)" : "(NOT eligible - held < 12 months)"}`,
          `- ${fmtAUD(pr.discountApplied)}`,
        ],
        ["Assessable gain (added to income)", fmtAUD(pr.discountedGain)],
      ],
      columnStyles: { 1: { halign: "right", cellWidth: 150 } },
      margin: { left: margin, right: margin },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 24;
  });

  // ---------- Sources page ----------
  doc.addPage();
  y = margin;
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 60, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Data sources & references", margin, 38);
  y = 90;
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const introText =
    result.method === "indexation"
      ? "The Indexation method reflects the post-1 July 2027 regime announced in the 2026-27 Federal Budget. CPI data underlying the indexation factor is sourced from the Australian Bureau of Statistics."
      : "The 50% Discount method reflects current Australian individual-resident CGT rules. Cost-base treatment and rates follow ATO guidance.";
  const wrapped = doc.splitTextToSize(introText, pageW - margin * 2);
  doc.text(wrapped, margin, y);
  y += wrapped.length * 11 + 10;

  const primary =
    result.method === "indexation" ? INDEXATION_SOURCES : DISCOUNT_SOURCES;
  const secondary =
    result.method === "indexation" ? DISCOUNT_SOURCES : INDEXATION_SOURCES;

  const drawSection = (title: string, items: typeof primary) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 6;
    autoTable(doc, {
      startY: y,
      theme: "plain",
      styles: { fontSize: 8, cellPadding: 4, valign: "top" },
      headStyles: {
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
        fontStyle: "bold",
      },
      head: [["Source", "Publisher", "URL"]],
      body: items.map((s) => [
        s.note ? `${s.title}\n${s.note}` : s.title,
        s.publisher,
        s.url,
      ]),
      columnStyles: {
        0: { cellWidth: 220 },
        1: { cellWidth: 110 },
        2: { cellWidth: "auto", textColor: [79, 70, 229] },
      },
      margin: { left: margin, right: margin },
      didDrawCell: (data) => {
        if (data.column.index === 2 && data.cell.section === "body") {
          const url = items[data.row.index]?.url;
          if (url) {
            doc.link(
              data.cell.x,
              data.cell.y,
              data.cell.width,
              data.cell.height,
              { url },
            );
          }
        }
      },
    });
    y =
      (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY + 18;
  };

  drawSection(
    result.method === "indexation"
      ? "Indexation method — primary sources"
      : "Discount method — primary sources",
    primary,
  );
  if (y > 680) {
    doc.addPage();
    y = margin;
  }
  drawSection(
    result.method === "indexation"
      ? "Reference: current 50% discount rules"
      : "Reference: post-1 July 2027 indexation regime",
    secondary,
  );

  // ---------- Footer on every page ----------
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Estimate only - not financial or tax advice  |  Built & concept by ${APP_AUTHOR}`,
      margin,
      doc.internal.pageSize.getHeight() - 20,
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageW - margin,
      doc.internal.pageSize.getHeight() - 20,
      { align: "right" },
    );
  }

  doc.save(`Property-CGT-Report-${fileStamp()}.pdf`);
}

// ============================================================
//                         EXCEL
// ============================================================

export function exportToExcel(
  properties: Property[],
  taxpayer: TaxpayerProfile,
  result: PortfolioResult,
) {
  const wb = XLSX.utils.book_new();

  // ---------- Summary sheet ----------
  const summary: (string | number)[][] = [
    ["Property CGT Report"],
    ["Generated", today()],
    ["Built & concept by", APP_AUTHOR],
    [],
    ["Taxpayer profile"],
    ["Annual taxable income", taxpayer.annualIncome],
    ["Carried-forward losses", taxpayer.carriedLosses],
    ["Include Medicare levy", taxpayer.includeMedicare ? "Yes" : "No"],
    [],
    ["Portfolio summary"],
    ["Gross capital gains", result.totalGrossGains],
    ["Capital losses (current year)", -result.totalCapitalLosses],
    ["Carried-forward losses applied", -result.carriedLosses],
    ["Gain after losses", result.netGainBeforeAdjustment],
    ["50% CGT discount applied", -result.discountApplied],
    ["Method", result.method === "indexation" ? "Indexation (post-1 Jul 2027)" : "50% discount (current)"],
    ["30% minimum tax (indexation only)", result.cgtMinimum],
    ["Net capital gain (assessable)", result.netCapitalGain],
    ["Baseline tax (income only)", result.baselineTax],
    ["Tax with capital gain", result.taxWithGain],
    ["CGT payable", result.cgtPayable],
    ["Effective rate on gain", result.effectiveRate],
    ["Cash kept after tax", result.netCashAfterTax],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summary);
  wsSummary["!cols"] = [{ wch: 38 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  // ---------- Properties sheet ----------
  const propHeader = [
    "#",
    "Nickname",
    "Street",
    "Suburb",
    "State",
    "Postcode",
    "Country",
    "Purchase date",
    "Purchase price",
    "Sale date",
    "Sale price",
    "Acquisition costs",
    "Capital improvements",
    "Disposal costs",
    "Capital works deductions",
    "Other reductions",
    "Cost base",
    "Ownership share",
    "Held (years)",
    "Discount eligible",
    "Gross gain/(loss)",
    "PPOR exemption",
    "Assessable before discount",
    "Discount applied",
    "Assessable gain (final)",
  ];
  const propRows = properties.map((p, i) => {
    const pr = result.perProperty[i];
    return [
      i + 1,
      p.nickname,
      p.address.street,
      p.address.suburb,
      p.address.state,
      p.address.postcode,
      p.address.country,
      p.purchaseDate,
      p.purchasePrice,
      p.saleDate,
      p.salePrice,
      sumCosts(p.acquisitionCosts),
      sumCosts(p.capitalImprovements),
      sumCosts(p.disposalCosts),
      p.capitalWorksDeductions,
      p.otherCostBaseReductions,
      pr?.costBase ?? 0,
      p.ownershipShare,
      pr ? +pr.ownershipYears.toFixed(2) : 0,
      pr?.discountEligible ? "Yes" : "No",
      pr?.grossGain ?? 0,
      pr?.ppoReduction ?? 0,
      pr?.assessableBeforeDiscount ?? 0,
      pr?.discountApplied ?? 0,
      pr?.discountedGain ?? 0,
    ];
  });
  const wsProps = XLSX.utils.aoa_to_sheet([propHeader, ...propRows]);
  wsProps["!cols"] = propHeader.map(() => ({ wch: 18 }));
  XLSX.utils.book_append_sheet(wb, wsProps, "Properties");

  // ---------- Cost items detail sheet ----------
  const itemHeader = [
    "Property #",
    "Property",
    "Category",
    "Description",
    "Amount",
  ];
  const itemRows: (string | number)[][] = [];
  properties.forEach((p, i) => {
    const label = p.nickname || shortAddress(p.address) || `Property ${i + 1}`;
    p.acquisitionCosts.forEach((c) =>
      itemRows.push([i + 1, label, "Acquisition", c.label, c.amount]),
    );
    p.capitalImprovements.forEach((c) =>
      itemRows.push([i + 1, label, "Improvement", c.label, c.amount]),
    );
    p.disposalCosts.forEach((c) =>
      itemRows.push([i + 1, label, "Disposal", c.label, c.amount]),
    );
    if (p.capitalWorksDeductions)
      itemRows.push([
        i + 1,
        label,
        "Reduction",
        "Capital works deductions (Div 43)",
        -p.capitalWorksDeductions,
      ]);
    if (p.otherCostBaseReductions)
      itemRows.push([
        i + 1,
        label,
        "Reduction",
        "Other reductions",
        -p.otherCostBaseReductions,
      ]);
  });
  const wsItems = XLSX.utils.aoa_to_sheet([itemHeader, ...itemRows]);
  wsItems["!cols"] = [
    { wch: 10 },
    { wch: 28 },
    { wch: 14 },
    { wch: 36 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsItems, "Cost items");

  // ---------- Sources sheet ----------
  const srcHeader = ["Category", "Source", "Publisher", "URL", "Note"];
  const srcRows: (string | number)[][] = [];
  const activeLabel =
    result.method === "indexation"
      ? "Indexation method (primary)"
      : "Discount method (primary)";
  const refLabel =
    result.method === "indexation"
      ? "Discount method (reference)"
      : "Indexation method (reference)";
  const primary =
    result.method === "indexation" ? INDEXATION_SOURCES : DISCOUNT_SOURCES;
  const secondary =
    result.method === "indexation" ? DISCOUNT_SOURCES : INDEXATION_SOURCES;
  primary.forEach((s) =>
    srcRows.push([activeLabel, s.title, s.publisher, s.url, s.note || ""]),
  );
  secondary.forEach((s) =>
    srcRows.push([refLabel, s.title, s.publisher, s.url, s.note || ""]),
  );
  const wsSrc = XLSX.utils.aoa_to_sheet([srcHeader, ...srcRows]);
  wsSrc["!cols"] = [
    { wch: 30 },
    { wch: 50 },
    { wch: 28 },
    { wch: 65 },
    { wch: 65 },
  ];
  // Make URLs clickable
  for (let r = 0; r < srcRows.length; r++) {
    const cellRef = XLSX.utils.encode_cell({ c: 3, r: r + 1 });
    const cell = wsSrc[cellRef];
    if (cell) cell.l = { Target: String(cell.v) };
  }
  XLSX.utils.book_append_sheet(wb, wsSrc, "Sources");

  XLSX.writeFile(wb, `Property-CGT-Report-${fileStamp()}.xlsx`);
}
