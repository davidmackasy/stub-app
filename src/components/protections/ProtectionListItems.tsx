"use client";

import Link from "next/link";
import { formatProtectionDate } from "@/lib/protections";
import type { ProtectionRow } from "@/lib/protections/list-model";
import {
  formatDaysLeft,
  getUrgencyLevel,
  urgencyDotClass,
  urgencyBorderClass,
  urgencyTextClass,
} from "@/lib/protections/urgency";

type ProtectionExpandedPanelProps = {
  row: ProtectionRow;
  onToggleReminder: () => void;
  onMarkResolved: () => void;
  onReactivate: () => void;
};

export function ProtectionExpandedPanel({
  row,
  onToggleReminder,
  onMarkResolved,
  onReactivate,
}: ProtectionExpandedPanelProps) {
  const level = getUrgencyLevel(row.daysLeft, row.isClosed);
  const dotClass = urgencyDotClass(level);
  const borderClass = urgencyBorderClass(level);
  const markerLeft = `${Math.min(100, Math.max(0, row.elapsedPercent))}%`;

  return (
    <div className="border-t border-hairline/80 bg-[#fcfaf6] px-4 pb-5 pt-4 md:pl-11 md:pr-6">
      <div className="grid gap-6 md:grid-cols-[220px_1fr] md:items-center">
        <div className="space-y-3">
          <div>
            <p className="text-[11px] text-clay">Captured from</p>
            <p className="mt-0.5 text-sm font-medium text-ink">{row.sourceLabel}</p>
          </div>
          <div>
            <p className="text-[11px] text-clay">Window length</p>
            <p className="mt-0.5 text-sm font-medium text-ink">{row.windowLengthLabel}</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-clay">
            <span>Purchased</span>
            <span>{row.timelineEndLabel}</span>
          </div>
          <div className="relative mt-2 h-1.5 rounded-full bg-hairline">
            <div
              className={`absolute left-0 top-0 h-full rounded-full ${dotClass}`}
              style={{ width: `${row.elapsedPercent}%` }}
            />
            <div
              className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-paper ${borderClass}`}
              style={{ left: markerLeft }}
            />
          </div>
          <div className="mt-2 flex justify-between font-mono text-sm text-ink">
            <span>{formatProtectionDate(row.purchasedIso)}</span>
            <span>{formatProtectionDate(row.deadlineIso)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {!row.isClosed && (
          <button
            type="button"
            onClick={onToggleReminder}
            className="touch-target rounded-[10px] bg-receipt px-4 py-2.5 text-sm font-medium text-paper shadow-receipt"
          >
            {row.reminderEnabled
              ? "Reminder on — tap to turn off"
              : row.kind === "return"
                ? "Remind me before it closes"
                : "Remind me before it expires"}
          </button>
        )}
        <Link
          href={`/entry/${row.entryId}`}
          className="touch-target rounded-[10px] border border-hairline bg-paper px-4 py-2.5 text-sm font-medium text-ink shadow-contact"
        >
          View receipt
        </Link>
        {!row.isClosed ? (
          <button
            type="button"
            onClick={onMarkResolved}
            className="touch-target rounded-[10px] border border-hairline bg-paper px-4 py-2.5 text-sm font-medium text-clay shadow-contact"
          >
            Mark resolved
          </button>
        ) : row.isResolved ? (
          <button
            type="button"
            onClick={onReactivate}
            className="touch-target rounded-[10px] border border-hairline bg-paper px-4 py-2.5 text-sm font-medium text-clay shadow-contact"
          >
            Reactivate tracking
          </button>
        ) : null}
      </div>
    </div>
  );
}

type ProtectionRowBodyProps = {
  row: ProtectionRow;
  expanded: boolean;
  onToggle: () => void;
  onToggleReminder: () => void;
  onMarkResolved: () => void;
  onReactivate: () => void;
};

function TypePill({ kind }: { kind: ProtectionRow["kind"] }) {
  if (kind === "return") {
    return (
      <span className="inline-block rounded-full bg-receipt/10 px-2.5 py-0.5 text-xs font-medium text-receipt">
        Return
      </span>
    );
  }
  return (
    <span className="inline-block rounded-full bg-sage/15 px-2.5 py-0.5 text-xs font-medium text-sage">
      Warranty
    </span>
  );
}

function DaysLeftCell({ row }: { row: ProtectionRow }) {
  const level = getUrgencyLevel(row.daysLeft, row.isClosed);
  const metric = formatDaysLeft(row.daysLeft);

  return (
    <div>
      <div className="flex items-baseline gap-1.5">
        <span className={`font-mono text-sm font-medium ${urgencyTextClass(level)}`}>
          {metric}
        </span>
        {!row.isClosed && row.daysLeft >= 0 && (
          <span className="text-[11px] text-clay">left</span>
        )}
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-hairline">
        <div
          className={`h-full rounded-full ${urgencyDotClass(level)}`}
          style={{ width: `${row.elapsedPercent}%` }}
        />
      </div>
    </div>
  );
}

export function ProtectionDesktopRow({
  row,
  expanded,
  onToggle,
  onToggleReminder,
  onMarkResolved,
  onReactivate,
}: ProtectionRowBodyProps) {
  const level = getUrgencyLevel(row.daysLeft, row.isClosed);

  return (
    <div className="border-b border-hairline/80 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className="grid w-full grid-cols-[minmax(0,1fr)_100px_118px_128px_168px_20px] items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-paper/60"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className={`h-2 w-2 shrink-0 rounded-full ${urgencyDotClass(level)}`} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{row.name}</p>
            <p className="truncate text-xs text-clay">{row.retailer}</p>
          </div>
        </div>
        <div>
          <TypePill kind={row.kind} />
        </div>
        <p className="font-mono text-sm text-ink/80">{formatProtectionDate(row.purchasedIso)}</p>
        <p className="font-mono text-sm text-ink/80">{formatProtectionDate(row.deadlineIso)}</p>
        <DaysLeftCell row={row} />
        <span className="text-center text-xs text-clay">{expanded ? "⌃" : "⌄"}</span>
      </button>
      {expanded && (
        <ProtectionExpandedPanel
          row={row}
          onToggleReminder={onToggleReminder}
          onMarkResolved={onMarkResolved}
          onReactivate={onReactivate}
        />
      )}
    </div>
  );
}

export function ProtectionMobileCard({
  row,
  expanded,
  onToggle,
  onToggleReminder,
  onMarkResolved,
  onReactivate,
}: ProtectionRowBodyProps) {
  const level = getUrgencyLevel(row.daysLeft, row.isClosed);

  return (
    <div className="rounded-2xl border border-hairline/80 bg-paper shadow-contact">
      <button type="button" onClick={onToggle} className="w-full px-4 py-4 text-left">
        <div className="flex items-start gap-3">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${urgencyDotClass(level)}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{row.name}</p>
                <p className="truncate text-xs text-clay">{row.retailer}</p>
              </div>
              <TypePill kind={row.kind} />
            </div>
            <div className="mt-3">
              <DaysLeftCell row={row} />
            </div>
            <div className="mt-3 flex justify-between font-mono text-xs text-clay">
              <span>{formatProtectionDate(row.purchasedIso)}</span>
              <span>{formatProtectionDate(row.deadlineIso)}</span>
            </div>
          </div>
          <span className="text-xs text-clay">{expanded ? "⌃" : "⌄"}</span>
        </div>
      </button>
      {expanded && (
        <ProtectionExpandedPanel
          row={row}
          onToggleReminder={onToggleReminder}
          onMarkResolved={onMarkResolved}
          onReactivate={onReactivate}
        />
      )}
    </div>
  );
}
