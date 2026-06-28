import type { AppSettings } from "@/lib/settings-types";
import type { MilestoneId, SpendEntry } from "@/lib/types";
import { MILESTONE_LABELS } from "@/lib/types";

export type StubStats = {
  taxReadyTotal: number;
  receiptsProtected: number;
  loggingStreakWeeks: number;
  entryCount: number;
  earnedMilestones: MilestoneId[];
};

function isoWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function computeLoggingStreakWeeks(entries: SpendEntry[]): number {
  if (entries.length === 0) return 0;

  const weeks = new Set(
    entries.map((e) => isoWeekKey(new Date(e.createdAt)))
  );

  let streak = 0;
  const cursor = new Date();

  for (let i = 0; i < 52; i++) {
    const key = isoWeekKey(cursor);
    if (weeks.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 7);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 7);
      continue;
    } else {
      break;
    }
  }

  return streak;
}

export function computeStats(entries: SpendEntry[], settings: AppSettings): StubStats {
  const taxReadyTotal = entries.reduce((sum, e) => sum + e.total, 0);
  const receiptsProtected = entries.filter((e) => !!e.sourceImageRef).length;

  return {
    taxReadyTotal,
    receiptsProtected,
    loggingStreakWeeks: computeLoggingStreakWeeks(entries),
    entryCount: entries.length,
    earnedMilestones: (settings.milestonesEarned ?? []) as MilestoneId[],
  };
}

export function detectNewMilestones(
  entries: SpendEntry[],
  settings: AppSettings
): MilestoneId[] {
  const earned = new Set(settings.milestonesEarned ?? []);
  const newly: MilestoneId[] = [];

  if (entries.length >= 10 && !earned.has("first_10")) newly.push("first_10");

  const total = entries.reduce((s, e) => s + e.total, 0);
  if (total >= 1000 && !earned.has("first_1000")) newly.push("first_1000");

  if ((settings.exportCount ?? 0) >= 1 && !earned.has("first_export")) {
    newly.push("first_export");
  }

  return newly;
}

export function milestoneLabel(id: MilestoneId): string {
  return MILESTONE_LABELS[id];
}
