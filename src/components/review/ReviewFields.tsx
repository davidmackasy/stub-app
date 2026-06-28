import type { ReactNode } from "react";
import type { FieldConfidence } from "@/lib/parse/types";

type ConfidenceBadgeProps = {
  confidence: FieldConfidence;
};

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
  if (confidence === "high") return null;

  return (
    <span className="ml-2 rounded bg-receipt/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-receipt">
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
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs text-clay">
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
  mono?: boolean;
  placeholder?: string;
};

export function FormInput({
  id,
  value,
  onChange,
  type = "text",
  lowConfidence,
  mono,
  placeholder,
}: TextInputProps) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-xl border bg-paper px-3 py-3 text-sm shadow-contact outline-none transition-colors focus:border-receipt ${
        mono ? "font-mono" : ""
      } ${
        lowConfidence
          ? "border-receipt/50 bg-receipt/[0.04] ring-2 ring-receipt/15"
          : "border-hairline"
      }`}
    />
  );
}

type FieldWrapperProps = {
  lowConfidence?: boolean;
  children: ReactNode;
};

export function LowConfidenceField({ lowConfidence, children }: FieldWrapperProps) {
  if (!lowConfidence) return <>{children}</>;
  return (
    <div className="rounded-xl bg-receipt/[0.03] p-1 ring-1 ring-receipt/20">{children}</div>
  );
}
