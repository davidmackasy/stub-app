"use client";

import type { FieldConfidence } from "@/lib/parse/types";

type ConfidenceBadgeProps = {
  confidence: FieldConfidence;
};

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
  if (confidence === "high") return null;

  return (
    <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium uppercase text-amber-400">
      Low confidence
    </span>
  );
}

type FieldLabelProps = {
  label: string;
  confidence?: FieldConfidence;
  htmlFor?: string;
};

export function FieldLabel({ label, confidence, htmlFor }: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-stub-muted-foreground">
      {label}
      {confidence && <ConfidenceBadge confidence={confidence} />}
    </label>
  );
}

type TextInputProps = {
  id: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  lowConfidence?: boolean;
};

export function FormInput({ id, value, onChange, type = "text", lowConfidence }: TextInputProps) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border bg-stub-background px-3 py-2.5 text-sm outline-none focus:border-stub-accent ${
        lowConfidence ? "border-amber-500/50" : "border-stub-border"
      }`}
    />
  );
}
