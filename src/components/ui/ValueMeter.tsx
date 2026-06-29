import { Rollie } from "@/components/mascot/Rollie";
import { formatMoney } from "@/lib/format";
import { milestoneLabel, type StubStats } from "@/lib/stats";
import type { MilestoneId } from "@/lib/types";

type ValueMeterProps = {
  stats: StubStats;
  currency: string;
  newMilestones?: MilestoneId[];
};

export function ValueMeter({ stats, currency, newMilestones = [] }: ValueMeterProps) {
  const hasNewMilestone = newMilestones.length > 0;

  return (
    <div className="mt-4 rounded-2xl border border-hairline bg-paper-elevated p-4 shadow-contact">
      <div className="flex items-start gap-3">
        <div className="shrink-0 rounded-lg border border-hairline bg-paper p-1 shadow-contact">
          <Rollie size={36} ariaHidden={false} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-wide text-clay">Your progress</p>
          <p className="mt-1 font-mono text-lg text-receipt">
            {formatMoney(stats.taxReadyTotal, currency)} tax-ready
          </p>
        </div>
      </div>
      <p className="mt-1 text-sm text-clay">
        {stats.receiptsProtected} receipt{stats.receiptsProtected === 1 ? "" : "s"} protected
      </p>
      {stats.loggingStreakWeeks > 0 && (
        <p className="mt-2 text-sm text-sage">
          {stats.loggingStreakWeeks}-week logging streak — you won&apos;t be scrambling in April
        </p>
      )}
      {(stats.earnedMilestones.length > 0 || newMilestones.length > 0) && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          {[...new Set([...stats.earnedMilestones, ...newMilestones])].map((id) => (
            <span
              key={id}
              className={`animate-stamp inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] uppercase tracking-wide ${
                newMilestones.includes(id as MilestoneId)
                  ? "bg-receipt/15 text-receipt"
                  : "bg-sage/15 text-sage"
              }`}
            >
              ✓ {milestoneLabel(id as MilestoneId)}
            </span>
          ))}
          {hasNewMilestone && (
            <Rollie size={32} stamping className="shrink-0 opacity-90" />
          )}
        </div>
      )}
    </div>
  );
}
