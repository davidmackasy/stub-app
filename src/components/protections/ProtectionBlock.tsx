"use client";

import { useEffect, useRef } from "react";
import {
  PROTECTION_DISCLAIMER,
  RETURN_REMINDER_OPTIONS,
  WARRANTY_REMINDER_OPTIONS,
  buildDefaultProtectionForm,
  formatReturnWindowLine,
  formatWarrantyLine,
  presetDaysFromReturn,
  type ProtectionFormState,
  type ReturnPreset,
  type WarrantyPreset,
} from "@/lib/protections";

type ProtectionBlockProps = {
  category: string;
  merchant?: string;
  purchasedAt: string;
  value: ProtectionFormState;
  onChange: (next: ProtectionFormState) => void;
};

const RETURN_PRESETS: { id: ReturnPreset; label: string }[] = [
  { id: "none", label: "None" },
  { id: "14", label: "14 days" },
  { id: "30", label: "30 days" },
  { id: "60", label: "60 days" },
  { id: "90", label: "90 days" },
  { id: "custom", label: "Custom date" },
];

const WARRANTY_PRESETS: { id: WarrantyPreset; label: string }[] = [
  { id: "none", label: "None" },
  { id: "90", label: "90 days" },
  { id: "365", label: "1 year" },
  { id: "730", label: "2 years" },
  { id: "custom", label: "Custom date" },
];

function warrantyPresetToDays(preset: WarrantyPreset): number | null {
  switch (preset) {
    case "90":
      return 90;
    case "365":
      return 365;
    case "730":
      return 730;
    default:
      return null;
  }
}

function applyReturnPreset(
  preset: ReturnPreset,
  purchasedAt: string,
  customUntil: string | null
): Pick<ProtectionFormState, "returnableUntil" | "returnPreset"> {
  const { until } = presetDaysFromReturn(preset, purchasedAt, customUntil);
  return { returnPreset: preset, returnableUntil: until };
}

function applyWarrantyPreset(
  preset: WarrantyPreset,
  purchasedAt: string,
  customUntil: string | null
): Pick<ProtectionFormState, "warrantyUntil" | "warrantyPreset"> {
  if (preset === "none") {
    return { warrantyPreset: preset, warrantyUntil: null };
  }
  if (preset === "custom") {
    return { warrantyPreset: preset, warrantyUntil: customUntil };
  }
  const days = warrantyPresetToDays(preset)!;
  const base = new Date(purchasedAt.slice(0, 10) + "T12:00:00");
  base.setDate(base.getDate() + days);
  return { warrantyPreset: preset, warrantyUntil: base.toISOString().slice(0, 10) };
}

export function ProtectionBlock({
  category,
  merchant = "",
  purchasedAt,
  value,
  onChange,
}: ProtectionBlockProps) {
  const prevKey = useRef(`${category}|${merchant}|${purchasedAt}`);

  useEffect(() => {
    const key = `${category}|${merchant}|${purchasedAt}`;
    if (prevKey.current === key) return;
    prevKey.current = key;
    onChange(buildDefaultProtectionForm(category, purchasedAt, merchant));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only reset when category/date/merchant changes
  }, [category, merchant, purchasedAt]);

  const returnDays =
    value.returnPreset === "14"
      ? 14
      : value.returnPreset === "30"
        ? 30
        : value.returnPreset === "60"
          ? 60
          : value.returnPreset === "90"
            ? 90
            : null;

  const warrantyDays = warrantyPresetToDays(value.warrantyPreset);

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-paper px-4 py-4">
      <div>
        <p className="text-sm text-ink">Based on this receipt, here&apos;s what we found.</p>
        <p className="mt-1 text-xs text-clay">{PROTECTION_DISCLAIMER}</p>
      </div>

      <div className="space-y-3 rounded-xl border border-hairline/80 bg-paper-elevated p-3">
        <p className="text-xs uppercase tracking-wide text-clay">Return window</p>
        <p className="text-sm text-ink">
          {formatReturnWindowLine(returnDays, value.returnableUntil)}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {RETURN_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  ...applyReturnPreset(p.id, purchasedAt, value.returnableUntil),
                })
              }
              className={`rounded-full border px-2.5 py-1 text-xs ${
                value.returnPreset === p.id
                  ? "border-receipt bg-receipt/10 text-receipt"
                  : "border-hairline text-clay"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {value.returnPreset === "custom" && (
          <input
            type="date"
            value={value.returnableUntil ?? ""}
            onChange={(e) =>
              onChange({ ...value, returnableUntil: e.target.value || null })
            }
            className="w-full rounded-lg border border-hairline bg-paper px-3 py-2 text-sm"
          />
        )}
        {value.returnableUntil && (
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.returnReminderEnabled}
              onChange={(e) =>
                onChange({
                  ...value,
                  returnReminderEnabled: e.target.checked,
                  returnReminderDaysBefore: e.target.checked
                    ? (value.returnReminderDaysBefore ?? 7)
                    : null,
                })
              }
              className="mt-0.5 accent-receipt"
            />
            <span className="text-ink">Remind me before the return window closes</span>
          </label>
        )}
        {value.returnReminderEnabled && value.returnableUntil && (
          <div className="flex flex-wrap gap-1.5 pl-6">
            {RETURN_REMINDER_OPTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChange({ ...value, returnReminderDaysBefore: d })}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  value.returnReminderDaysBefore === d
                    ? "border-sage bg-sage/10 text-sage"
                    : "border-hairline text-clay"
                }`}
              >
                {d} days before
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-hairline/80 bg-paper-elevated p-3">
        <p className="text-xs uppercase tracking-wide text-clay">Warranty</p>
        <p className="text-sm text-ink">
          {formatWarrantyLine(warrantyDays, value.warrantyUntil)}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {WARRANTY_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  ...applyWarrantyPreset(p.id, purchasedAt, value.warrantyUntil),
                })
              }
              className={`rounded-full border px-2.5 py-1 text-xs ${
                value.warrantyPreset === p.id
                  ? "border-receipt bg-receipt/10 text-receipt"
                  : "border-hairline text-clay"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {value.warrantyPreset === "custom" && (
          <input
            type="date"
            value={value.warrantyUntil ?? ""}
            onChange={(e) =>
              onChange({ ...value, warrantyUntil: e.target.value || null })
            }
            className="w-full rounded-lg border border-hairline bg-paper px-3 py-2 text-sm"
          />
        )}
        {value.warrantyUntil && (
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.warrantyReminderEnabled}
              onChange={(e) =>
                onChange({
                  ...value,
                  warrantyReminderEnabled: e.target.checked,
                  warrantyReminderDaysBefore: e.target.checked
                    ? (value.warrantyReminderDaysBefore ?? 30)
                    : null,
                })
              }
              className="mt-0.5 accent-receipt"
            />
            <span className="text-ink">Remind me before warranty expires</span>
          </label>
        )}
        {value.warrantyReminderEnabled && value.warrantyUntil && (
          <div className="flex flex-wrap gap-1.5 pl-6">
            {WARRANTY_REMINDER_OPTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChange({ ...value, warrantyReminderDaysBefore: d })}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  value.warrantyReminderDaysBefore === d
                    ? "border-sage bg-sage/10 text-sage"
                    : "border-hairline text-clay"
                }`}
              >
                {d} days before
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function protectionFormToEntryFields(
  value: ProtectionFormState
): Pick<
  import("@/lib/types").SpendEntry,
  | "returnableUntil"
  | "returnReminderEnabled"
  | "returnReminderDaysBefore"
  | "warrantyUntil"
  | "warrantyReminderEnabled"
  | "warrantyReminderDaysBefore"
> {
  return {
    returnableUntil: value.returnableUntil,
    returnReminderEnabled: value.returnReminderEnabled,
    returnReminderDaysBefore: value.returnReminderEnabled
      ? value.returnReminderDaysBefore
      : null,
    warrantyUntil: value.warrantyUntil,
    warrantyReminderEnabled: value.warrantyReminderEnabled,
    warrantyReminderDaysBefore: value.warrantyReminderEnabled
      ? value.warrantyReminderDaysBefore
      : null,
  };
}

export function entryToProtectionForm(entry: import("@/lib/types").SpendEntry): ProtectionFormState {
  const returnPreset: ReturnPreset = !entry.returnableUntil
    ? "none"
    : "custom";
  const warrantyPreset: WarrantyPreset = !entry.warrantyUntil
    ? "none"
    : "custom";

  return {
    returnPreset,
    returnableUntil: entry.returnableUntil ?? null,
    returnReminderEnabled: entry.returnReminderEnabled ?? false,
    returnReminderDaysBefore: entry.returnReminderDaysBefore ?? null,
    warrantyPreset,
    warrantyUntil: entry.warrantyUntil ?? null,
    warrantyReminderEnabled: entry.warrantyReminderEnabled ?? false,
    warrantyReminderDaysBefore: entry.warrantyReminderDaysBefore ?? null,
  };
}
