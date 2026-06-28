const SESSION_KEY = "stub-capture-session";

export type CaptureSession = {
  queue: string[];
  currentIndex: number;
};

export function getCaptureSession(): CaptureSession | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CaptureSession;
  } catch {
    return null;
  }
}

export function setCaptureSession(session: CaptureSession): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearCaptureSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function startCaptureQueue(imageIds: string[]): CaptureSession {
  const session: CaptureSession = { queue: imageIds, currentIndex: 0 };
  setCaptureSession(session);
  return session;
}

export function currentImageId(): string | null {
  const session = getCaptureSession();
  if (!session) return null;
  return session.queue[session.currentIndex] ?? null;
}

export function advanceQueue(): CaptureSession | null {
  const session = getCaptureSession();
  if (!session) return null;

  const nextIndex = session.currentIndex + 1;
  if (nextIndex >= session.queue.length) {
    clearCaptureSession();
    return null;
  }

  const updated = { ...session, currentIndex: nextIndex };
  setCaptureSession(updated);
  return updated;
}

export function queueLength(): number {
  return getCaptureSession()?.queue.length ?? 0;
}

export function queuePosition(): { current: number; total: number } | null {
  const session = getCaptureSession();
  if (!session) return null;
  return { current: session.currentIndex + 1, total: session.queue.length };
}
