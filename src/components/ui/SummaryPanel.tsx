import Link from "next/link";
import { formatMoney } from "@/lib/format";

type CategoryBreakdown = {
  name: string;
  total: number;
};

type SummaryPanelProps = {
  totalLabel: string;
  totalAmount: number;
  currency?: string;
  categories: CategoryBreakdown[];
  exportHref?: string;
  exportLabel?: string;
};

export function SummaryPanel({
  totalLabel,
  totalAmount,
  currency = "CAD",
  categories,
  exportHref = "/export",
  exportLabel = "Build statement",
}: SummaryPanelProps) {
  return (
    <div className="space-y-4 lg:sticky lg:top-6">
      <div className="rounded-2xl bg-paper-elevated p-5 shadow-ambient">
        <p className="text-sm text-clay">{totalLabel}</p>
        <p className="mt-2 font-mono text-3xl text-receipt">
          {formatMoney(totalAmount, currency)}
        </p>
      </div>

      {categories.length > 0 && (
        <div className="rounded-2xl bg-paper-elevated p-5 shadow-contact">
          <p className="text-sm text-clay">By category</p>
          <ul className="mt-3 space-y-2">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.name} className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-ink">{cat.name}</span>
                <span className="shrink-0 font-mono text-sm text-receipt">
                  {formatMoney(cat.total, currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link
        href={exportHref}
        className="flex min-h-[48px] items-center justify-center rounded-xl bg-receipt px-4 py-3 text-sm text-paper shadow-receipt"
      >
        {exportLabel}
      </Link>
    </div>
  );
}
