const NEW_ENTRIES_KEY = "stub-new-entries";

export function trackNewEntry(entryId: string) {
  if (typeof sessionStorage === "undefined") return;
  const existing = JSON.parse(sessionStorage.getItem(NEW_ENTRIES_KEY) ?? "[]") as string[];
  if (!existing.includes(entryId)) {
    sessionStorage.setItem(NEW_ENTRIES_KEY, JSON.stringify([...existing, entryId]));
  }
}

export function consumeNewEntryIds(): string[] {
  if (typeof sessionStorage === "undefined") return [];
  const raw = sessionStorage.getItem(NEW_ENTRIES_KEY);
  sessionStorage.removeItem(NEW_ENTRIES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function peekNewEntryIds(): string[] {
  if (typeof sessionStorage === "undefined") return [];
  try {
    return JSON.parse(sessionStorage.getItem(NEW_ENTRIES_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}
