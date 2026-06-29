import Link from "next/link";
import type { SpendEntry } from "@/lib/types";
import { getClosingSoonReturns } from "@/lib/protections";

type ClosingSoonCardProps = {
  entries: SpendEntry[];
};

export function ClosingSoonCard({ entries }: ClosingSoonCardProps) {
  const closing = getClosingSoonReturns(entries, 7);
  if (closing.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-receipt/20 bg-receipt/5 p-4 shadow-contact">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-receipt">Closing soon</p>
          <p className="mt-1 text-xs text-clay">
            {closing.length} return window{closing.length === 1 ? "" : "s"} in the next 7 days
          </p>
        </div>
        <Link href="/protections" className="shrink-0 text-xs text-receipt">
          View all →
        </Link>
      </div>
      <ul className="mt-3 space-y-2">
        {closing.slice(0, 3).map((item) => (
          <li key={item.entry.id}>
            <Link
              href={`/protection/${item.entry.id}`}
              className="flex items-center justify-between text-sm"
            >
              <span className="truncate text-ink">{item.entry.merchant}</span>
              <span className="shrink-0 font-mono text-xs text-receipt">
                {item.daysLeft}d left
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
