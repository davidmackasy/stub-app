import type { SpendEntry } from "@/lib/types";

export type DatePreset = "all" | "this_month" | "this_quarter" | "this_tax_year" | "custom";

export type ExportScope = "date_range" | "collection";

export type ExportFilters = {
  scope: ExportScope;
  collectionId: string;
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

/** Compare calendar dates (YYYY-MM-DD) to avoid timezone edge cases. */
function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function entryDateKey(purchasedAt: string): string {
  return purchasedAt.slice(0, 10);
}

function entryInDateRange(
  purchasedAt: string,
  from: Date | null,
  to: Date | null
): boolean {
  const key = entryDateKey(purchasedAt);
  if (from && key < dateKey(from)) return false;
  if (to && key > dateKey(to)) return false;
  return true;
}

export function filterEntriesForExport(
  entries: SpendEntry[],
  filters: ExportFilters,
  taxYearStartMonth = 1
): SpendEntry[] {
  let list = [...entries];

  if (filters.scope === "collection" && filters.collectionId) {
    list = list.filter((e) => e.collectionIds?.includes(filters.collectionId));
  } else if (filters.preset !== "all") {
    let from: Date | null = null;
    let to: Date | null = null;

    if (filters.preset === "custom") {
      if (filters.dateFrom) from = new Date(filters.dateFrom + "T00:00:00");
      if (filters.dateTo) {
        to = new Date(filters.dateTo + "T00:00:00");
      }
    } else {
      const range = getDateRangeForPreset(filters.preset, taxYearStartMonth);
      from = range.from;
      to = range.to;
    }

    list = list.filter((entry) => entryInDateRange(entry.purchasedAt, from, to));
  }

  return list.filter((entry) => {
    if (filters.category && entry.category !== filters.category) return false;
    if (filters.deductible === "yes" && entry.isTaxDeductible !== true) return false;
    if (filters.deductible === "no" && entry.isTaxDeductible === true) return false;
    return true;
  });
}

export function computeCategoryBreakdown(entries: SpendEntry[]): { name: string; total: number; count: number }[] {
  const map = new Map<string, { total: number; count: number }>();
  for (const e of entries) {
    const cur = map.get(e.category) ?? { total: 0, count: 0 };
    cur.total += e.total;
    cur.count += 1;
    map.set(e.category, cur);
  }
  return Array.from(map.entries())
    .map(([name, { total, count }]) => ({ name, total, count }))
    .sort((a, b) => b.total - a.total);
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
  const total = entries.reduce((s, e) => s + e.total, 0);
  const currency = entries[0]?.currency ?? "CAD";
  const breakdown = computeCategoryBreakdown(entries);

  doc.setFontSize(18);
  doc.text("Stub Statement", 14, 18);
  doc.setFontSize(10);
  doc.text(`Generated ${new Date().toLocaleDateString("en-CA")}`, 14, 26);
  doc.setFontSize(12);
  doc.text(`Running total: ${currency} ${total.toFixed(2)}`, 14, 34);
  doc.setFontSize(9);
  doc.text(`${entries.length} entries with source proof attached`, 14, 40);
  doc.setFontSize(8);
  doc.text(
    "Flagged items are for review only — not a substitute for professional tax advice.",
    14,
    46
  );

  autoTable(doc, {
    startY: 52,
    head: [["Category", "Entries", "Subtotal"]],
    body: breakdown.map((b) => [b.name, String(b.count), `${currency} ${b.total.toFixed(2)}`]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [26, 26, 24] },
  });

  let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  autoTable(doc, {
    startY: y,
    head: [["Date", "Merchant", "Category", "Total", "Tax", "Flagged"]],
    body: entries.map((e) => [
      e.purchasedAt.slice(0, 10),
      e.merchant,
      e.category,
      `${e.currency} ${e.total.toFixed(2)}`,
      e.taxAmount != null ? e.taxAmount.toFixed(2) : "",
      e.isTaxDeductible === true ? "Yes" : "No",
    ]),
    styles: { fontSize: 7 },
    headStyles: { fillColor: [26, 26, 24] },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  if (includeImages && entries.length > 0) {
    doc.setFontSize(11);
    doc.text("Receipt proof (original screenshots)", 14, y);
    y += 8;

    for (const entry of entries) {
      if (y > 230) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(8);
      doc.text(
        `${entry.purchasedAt.slice(0, 10)} · ${entry.merchant} · ${entry.currency} ${entry.total.toFixed(2)}`,
        14,
        y + 4
      );
      y += 8;

      if (!entry.sourceImageRef) {
        doc.text("(no image attached)", 14, y + 4);
        y += 14;
        continue;
      }

      const blob = await getImage(entry.sourceImageRef);
      if (!blob) {
        doc.text("(image unavailable)", 14, y + 4);
        y += 14;
        continue;
      }

      const dataUrl = await blobToDataUrl(blob);
      if (!dataUrl) {
        doc.text("(image unreadable)", 14, y + 4);
        y += 14;
        continue;
      }

      try {
        const imgH = 36;
        doc.addImage(dataUrl, pdfImageFormat(blob), 14, y, 36, imgH);
        y += imgH + 10;
      } catch {
        doc.text("(thumbnail skipped)", 14, y + 4);
        y += 14;
      }
    }
  }

  return doc.output("blob");
}
