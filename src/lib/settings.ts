import { getDb } from "@/lib/db/index";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
} from "@/lib/settings-types";

export type { AppSettings, Theme } from "@/lib/settings-types";

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const settings = await db.get("settings", "app");
  return settings ?? DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDb();
  await db.put("settings", settings);
}

export function applyTheme() {
  // Paper design system is always active.
}

export async function initSettings(): Promise<AppSettings> {
  return getSettings();
}

export async function recordExport(): Promise<AppSettings> {
  const settings = await getSettings();
  const updated: AppSettings = {
    ...settings,
    exportCount: (settings.exportCount ?? 0) + 1,
  };
  await saveSettings(updated);
  return updated;
}

export async function awardMilestones(ids: string[]): Promise<AppSettings> {
  if (ids.length === 0) return getSettings();
  const settings = await getSettings();
  const earned = new Set(settings.milestonesEarned ?? []);
  for (const id of ids) earned.add(id);
  const updated: AppSettings = {
    ...settings,
    milestonesEarned: Array.from(earned),
  };
  await saveSettings(updated);
  return updated;
}
