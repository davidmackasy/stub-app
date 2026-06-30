function safeDatePart(iso: string | null | undefined): string | null {
  if (!iso || typeof iso !== "string" || iso.length < 10) return null;
  return iso.slice(0, 10);
}

export function addDaysFromPurchase(purchasedAt: string, days: number): string {
  const part = safeDatePart(purchasedAt);
  if (!part) return new Date().toISOString().slice(0, 10);
  const base = new Date(part + "T12:00:00");
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function daysBetween(from: Date, untilIso: string): number {
  const part = safeDatePart(untilIso);
  if (!part) return 0;
  const until = new Date(part + "T23:59:59");
  const ms = until.getTime() - from.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatProtectionDate(iso: string | null | undefined): string {
  const part = safeDatePart(iso);
  if (!part) return "—";
  return new Date(part + "T12:00:00").toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatProtectionMonth(iso: string | null | undefined): string {
  const part = safeDatePart(iso);
  if (!part) return "—";
  return new Date(part + "T12:00:00").toLocaleDateString("en-CA", {
    month: "short",
    year: "numeric",
  });
}
