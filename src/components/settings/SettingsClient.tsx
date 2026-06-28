"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { getAllCategories } from "@/lib/db/entries";
import {
  getSettings,
  saveSettings,
  type AppSettings,
  type Theme,
} from "@/lib/settings";

const CURRENCIES = ["CAD", "USD", "EUR", "GBP"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function SettingsClient() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([getSettings(), getAllCategories()]).then(([s, cats]) => {
      setSettings(s);
      setCategories(cats.map((c) => c.name));
    });
  }, []);

  async function update(partial: Partial<AppSettings>) {
    if (!settings) return;
    const next = { ...settings, ...partial };
    await saveSettings(next);
    setSettings(next);
  }

  if (!settings) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <PageHeader feature="settings" title="Settings" subtitle="Preferences" />

      <div className="space-y-6 px-4 pb-8">
        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase text-stub-muted-foreground">
            General
          </h2>
          <label className="block">
            <span className="mb-1 block text-sm">Default currency</span>
            <select
              value={settings.defaultCurrency}
              onChange={(e) => update({ defaultCurrency: e.target.value })}
              className="w-full rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Tax year starts</span>
            <select
              value={settings.taxYearStartMonth}
              onChange={(e) =>
                update({ taxYearStartMonth: parseInt(e.target.value, 10) })
              }
              className="w-full rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
            >
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Default category</span>
            <select
              value={settings.defaultCategory}
              onChange={(e) => update({ defaultCategory: e.target.value })}
              className="w-full rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Theme</span>
            <select
              value={settings.theme}
              onChange={(e) => update({ theme: e.target.value as Theme })}
              className="w-full rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </label>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase text-stub-muted-foreground">
            Export preferences
          </h2>
          <label className="flex items-center justify-between rounded-lg border border-stub-border px-4 py-3">
            <span className="text-sm">Include notes in CSV</span>
            <input
              type="checkbox"
              checked={settings.exportIncludeNotes}
              onChange={(e) => update({ exportIncludeNotes: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-stub-border px-4 py-3">
            <span className="text-sm">Include images in PDF</span>
            <input
              type="checkbox"
              checked={settings.exportIncludeImages}
              onChange={(e) => update({ exportIncludeImages: e.target.checked })}
            />
          </label>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase text-stub-muted-foreground">
            Coming in a later phase
          </h2>
          <div className="rounded-xl border border-dashed border-stub-border bg-stub-card px-4 py-3 opacity-60">
            <p className="text-sm font-medium">Account</p>
            <p className="text-xs text-stub-muted-foreground">
              Sign in and sync — available after authentication is enabled.
            </p>
          </div>
          <div className="rounded-xl border border-dashed border-stub-border bg-stub-card px-4 py-3 opacity-60">
            <p className="text-sm font-medium">Billing</p>
            <p className="text-xs text-stub-muted-foreground">
              Manage your plan — available in Phase 4.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
