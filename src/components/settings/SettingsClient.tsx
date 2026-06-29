"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { CategoriesClient } from "@/components/categories/CategoriesClient";
import { getAllCategories, getAllEntries } from "@/lib/db/entries";
import { resetDb } from "@/lib/db/index";
import { getSettings, saveSettings } from "@/lib/settings";
import type { AppSettings } from "@/lib/settings-types";

const CURRENCIES = ["CAD", "USD", "EUR", "GBP"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function SettingsClient() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [entryCount, setEntryCount] = useState(0);
  const [categoryNames, setCategoryNames] = useState<string[]>([]);
  const [showCategories, setShowCategories] = useState(false);

  useEffect(() => {
    Promise.all([getSettings(), getAllEntries(), getAllCategories()]).then(
      ([s, entries, cats]) => {
        setSettings(s);
        setEntryCount(entries.length);
        setCategoryNames(cats.map((c) => c.name).sort((a, b) => a.localeCompare(b)));
      }
    );
  }, []);

  async function update(partial: Partial<AppSettings>) {
    if (!settings) return;
    const next = { ...settings, ...partial };
    await saveSettings(next);
    setSettings(next);
  }

  async function handleDeleteData() {
    if (
      !confirm(
        "Delete all local Stub data? This removes every receipt and cannot be undone."
      )
    ) {
      return;
    }
    await resetDb();
    window.location.reload();
  }

  if (!settings) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
      </div>
    );
  }

  if (showCategories) {
    return (
      <div className="py-6 lg:py-8">
        <button
          type="button"
          onClick={() => setShowCategories(false)}
          className="mb-4 text-sm text-receipt"
        >
          ← Back to Settings
        </button>
        <CategoriesClient />
      </div>
    );
  }

  return (
    <div className="py-6 lg:py-8">
      <PageHeader feature="settings" title="Settings" subtitle="Profile and preferences" />

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl bg-paper-elevated p-5 shadow-contact">
          <p className="text-sm text-clay">Profile</p>
          <p className="mt-2 text-ink">Local device account</p>
          <p className="mt-1 text-sm text-clay">
            {entryCount} saved entr{entryCount === 1 ? "y" : "ies"} on this device
          </p>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Preferences</p>
          <label className="block rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
            <span className="mb-1 block text-sm text-clay">Default currency</span>
            <select
              value={settings.defaultCurrency}
              onChange={(e) => update({ defaultCurrency: e.target.value })}
              className="w-full bg-transparent text-sm text-ink outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
            <span className="mb-1 block text-sm text-clay">Tax year starts</span>
            <select
              value={settings.taxYearStartMonth}
              onChange={(e) => update({ taxYearStartMonth: parseInt(e.target.value, 10) })}
              className="w-full bg-transparent text-sm text-ink outline-none"
            >
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
            <span className="mb-1 block text-sm text-clay">Default category</span>
            <select
              value={settings.defaultCategory}
              onChange={(e) => update({ defaultCategory: e.target.value })}
              className="w-full bg-transparent text-sm text-ink outline-none"
            >
              {categoryNames.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Rollie</p>
          <p className="rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-sm text-clay shadow-contact">
            Tap the Rollie button in the bottom-right corner to ask about your receipts.
          </p>
          <Link
            href="/onboarding"
            className="touch-target block w-full rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-left text-sm text-ink shadow-contact"
          >
            Replay intro with Rollie →
          </Link>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Organize</p>
          <Link
            href="/collections"
            className="touch-target block w-full rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-left text-sm text-ink shadow-contact"
          >
            Manage collections →
          </Link>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Categories</p>
          <button
            type="button"
            onClick={() => setShowCategories(true)}
            className="touch-target w-full rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-left text-sm text-ink shadow-contact"
          >
            Manage categories →
          </button>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Notifications</p>
          <div className="rounded-xl border border-dashed border-hairline bg-paper-elevated px-4 py-3 text-sm text-clay shadow-contact">
            Receipt reminders — coming in a later update
          </div>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Export preferences</p>
          <label className="flex items-center justify-between rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
            <span className="text-sm text-ink">Include notes in CSV</span>
            <input
              type="checkbox"
              checked={settings.exportIncludeNotes}
              onChange={(e) => update({ exportIncludeNotes: e.target.checked })}
              className="accent-receipt"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
            <span className="text-sm text-ink">Include images in PDF</span>
            <input
              type="checkbox"
              checked={settings.exportIncludeImages}
              onChange={(e) => update({ exportIncludeImages: e.target.checked })}
              className="accent-receipt"
            />
          </label>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Privacy</p>
          <button
            type="button"
            onClick={handleDeleteData}
            className="touch-target w-full rounded-xl border border-receipt/30 bg-receipt/5 px-4 py-3 text-sm text-receipt"
          >
            Delete all local data
          </button>
          <p className="text-xs text-clay">
            Screenshots and entries stay on this device. Stub never links bank accounts.
          </p>
        </section>

        <section className="space-y-3">
          <p className="text-sm text-clay">Coming in a later phase</p>
          <div className="rounded-xl border border-dashed border-hairline bg-paper-elevated px-4 py-3 opacity-70 shadow-contact">
            <p className="text-sm text-ink">Subscription / Billing</p>
            <p className="mt-1 text-xs text-clay">Manage your plan — wired in Phase 4</p>
          </div>
        </section>
      </div>
    </div>
  );
}
