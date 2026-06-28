import type { FieldConfidence } from "@/lib/parse/types";

type ConfidenceBadgeProps = {
  confidence: FieldConfidence;
};

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
  if (confidence === "high") return null;

  return (
    <span className="ml-2 rounded bg-receipt/10 px-1.5 py-0.5 text-[10px] uppercase text-receipt">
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
    <label htmlFor={htmlFor} className="mb-1 block text-xs text-clay">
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
};

export function FormInput({
  id,
  value,
  onChange,
  type = "text",
  lowConfidence,
  mono,
}: TextInputProps) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-xl border bg-paper-elevated px-3 py-2.5 text-sm shadow-contact outline-none focus:border-receipt ${
        mono ? "font-mono" : ""
      } ${lowConfidence ? "border-receipt/40" : "border-hairline"}`}
    />
  );
}
