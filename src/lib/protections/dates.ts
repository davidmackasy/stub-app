export function addDaysFromPurchase(purchasedAt: string, days: number): string {
  const base = new Date(purchasedAt.slice(0, 10) + "T12:00:00");
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function daysBetween(from: Date, untilIso: string): number {
  const until = new Date(untilIso.slice(0, 10) + "T23:59:59");
  const ms = until.getTime() - from.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatProtectionDate(iso: string): string {
  return new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatProtectionMonth(iso: string): string {
  return new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString("en-CA", {
    month: "short",
    year: "numeric",
  });
}
