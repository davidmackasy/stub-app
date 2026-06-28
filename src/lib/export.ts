import type { SpendEntry } from "@/lib/types";

export type DatePreset = "this_month" | "this_quarter" | "this_tax_year" | "custom";

export type ExportFilters = {
  preset: DatePreset;
  dateFrom: string;
  dateTo: string;
  category: string;
  deductible: "all" | "yes" | "no";
};

export function getDateRangeForPreset(
  preset: DatePreset,
  taxYearStartMonth = 1
): { from: Date; to: Date } {
  const now = new Date();
  const to = new Date(now);
  to.setHours(23, 59, 59, 999);

  if (preset === "this_month") {
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from, to };
  }

  if (preset === "this_quarter") {
    const quarter = Math.floor(now.getMonth() / 3);
    const from = new Date(now.getFullYear(), quarter * 3, 1);
    return { from, to };
  }

  if (preset === "this_tax_year") {
    const month = taxYearStartMonth - 1;
    let year = now.getFullYear();
    if (now.getMonth() < month) year -= 1;
    const from = new Date(year, month, 1);
    return { from, to };
  }

  return { from: new Date(0), to };
}

export function filterEntriesForExport(
  entries: SpendEntry[],
  filters: ExportFilters,
  taxYearStartMonth = 1
): SpendEntry[] {
  let from: Date | null = null;
  let to: Date | null = null;

  if (filters.preset === "custom") {
    if (filters.dateFrom) from = new Date(filters.dateFrom);
    if (filters.dateTo) {
      to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
    }
  } else {
    const range = getDateRangeForPreset(filters.preset, taxYearStartMonth);
    from = range.from;
    to = range.to;
  }

  return entries.filter((entry) => {
    const purchased = new Date(entry.purchasedAt);
    if (from && purchased < from) return false;
    if (to && purchased > to) return false;
    if (filters.category && entry.category !== filters.category) return false;
    if (filters.deductible === "yes" && entry.isTaxDeductible !== true) return false;
    if (filters.deductible === "no" && entry.isTaxDeductible === true) return false;
    return true;
  });
}

export function entriesToCsv(entries: SpendEntry[], includeNotes = true): string {
  const headers = [
    "Date",
    "Merchant",
    "Category",
    "Total",
    "Currency",
    "Tax",
    "Tax Deductible",
    ...(includeNotes ? ["Notes"] : []),
  ];

  const rows = entries.map((e) => {
    const base = [
      e.purchasedAt.slice(0, 10),
      e.merchant,
      e.category,
      e.total.toFixed(2),
      e.currency,
      e.taxAmount?.toFixed(2) ?? "",
      e.isTaxDeductible === true ? "Yes" : e.isTaxDeductible === false ? "No" : "",
    ];
    if (includeNotes) base.push(e.notes ?? "");
    return base;
  });

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadBlob(content: BlobPart, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function blobToDataUrl(blob: Blob): Promise<string | null> {
  try {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function pdfImageFormat(blob: Blob): "JPEG" | "PNG" {
  if (blob.type.includes("png")) return "PNG";
  return "JPEG";
}

export async function entriesToPdf(
  entries: SpendEntry[],
  getImage: (id: string) => Promise<Blob | undefined>,
  includeImages = true
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Stub Export", 14, 18);
  doc.setFontSize(10);
  doc.text(`Generated ${new Date().toLocaleDateString("en-CA")}`, 14, 26);
  doc.text(`${entries.length} entries`, 14, 32);
  doc.setFontSize(8);
  doc.text(
    "Flagged items are for review only — not a substitute for professional tax advice.",
    14,
    38
  );

  autoTable(doc, {
    startY: 44,
    head: [["Date", "Merchant", "Category", "Total", "Tax", "Deductible"]],
    body: entries.map((e) => [
      e.purchasedAt.slice(0, 10),
      e.merchant,
      e.category,
      `${e.currency} ${e.total.toFixed(2)}`,
      e.taxAmount != null ? e.taxAmount.toFixed(2) : "—",
      e.isTaxDeductible === true ? "Yes" : "No",
    ]),
    styles: { fontSize: 8 },
  });

  let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  if (includeImages) {
    doc.setFontSize(12);
    doc.text("Receipt thumbnails", 14, y);
    y += 8;

    for (const entry of entries.slice(0, 6)) {
      if (y > 240) {
        doc.addPage();
        y = 20;
      }

      if (!entry.sourceImageRef) {
        doc.setFontSize(8);
        doc.text(`${entry.merchant} — ${entry.total.toFixed(2)} (no image)`, 14, y + 4);
        y += 16;
        continue;
      }

      const blob = await getImage(entry.sourceImageRef);
      if (!blob) {
        doc.setFontSize(8);
        doc.text(`${entry.merchant} — ${entry.total.toFixed(2)} (image unavailable)`, 14, y + 4);
        y += 16;
        continue;
      }

      const dataUrl = await blobToDataUrl(blob);
      if (!dataUrl) {
        doc.setFontSize(8);
        doc.text(`${entry.merchant} — ${entry.total.toFixed(2)} (image unreadable)`, 14, y + 4);
        y += 16;
        continue;
      }

      try {
        doc.addImage(dataUrl, pdfImageFormat(blob), 14, y, 40, 40);
        doc.setFontSize(8);
        doc.text(`${entry.merchant} — ${entry.total.toFixed(2)}`, 58, y + 8);
        y += 48;
      } catch {
        doc.setFontSize(8);
        doc.text(`${entry.merchant} — ${entry.total.toFixed(2)} (thumbnail skipped)`, 14, y + 4);
        y += 16;
      }
    }
  }

  return doc.output("blob");
}
