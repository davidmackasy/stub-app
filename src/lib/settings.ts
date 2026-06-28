import { getDb } from "@/lib/db/index";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type Theme,
} from "@/lib/settings-types";

export type { AppSettings, Theme };

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const settings = await db.get("settings", "app");
  return settings ?? DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDb();
  await db.put("settings", settings);
  applyTheme(settings.theme);
}

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.classList.remove("theme-light", "theme-dark");

  if (theme === "light") {
    root.classList.add("theme-light");
  } else if (theme === "dark") {
    root.classList.add("theme-dark");
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.classList.add("theme-light");
  } else {
    root.classList.add("theme-dark");
  }
}

export async function initSettings(): Promise<AppSettings> {
  const settings = await getSettings();
  applyTheme(settings.theme);
  return settings;
}
