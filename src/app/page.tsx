import { redirect } from "next/navigation";
import Link from "next/link";
import { activeFeatures } from "@/lib/features";
import { TAB_NAV } from "@/lib/nav";

export default function HomePage() {
  const active = activeFeatures();
  const firstTab = TAB_NAV.find((item) => active.includes(item.feature));

  if (firstTab) {
    redirect(firstTab.href);
  }

  return (
    <div className="flex min-h-dvh flex-col px-6 pb-8 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-stub-accent text-3xl font-bold text-stub-accent-foreground">
          S
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Stub</h1>
        <p className="mt-2 text-lg text-stub-accent">Snap it. Log it. Tax-ready.</p>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-stub-muted-foreground">
          Screenshot a receipt, order confirmation, or purchase — Stub parses it,
          files it, and keeps it tax-ready.
        </p>
      </div>

      <div className="rounded-2xl border border-stub-border bg-stub-card p-5 text-left">
        <p className="text-xs font-medium uppercase tracking-wide text-stub-muted-foreground">
          Phase 0 — Foundation
        </p>
        <p className="mt-2 text-sm text-stub-foreground">
          No features are active yet. Pages are scaffolded and gated — we&apos;ll
          activate them one at a time starting with Capture.
        </p>
        <p className="mt-3 text-xs text-stub-muted-foreground">
          Try a gated route:{" "}
          <Link href="/capture" className="text-stub-accent underline">
            /capture
          </Link>
        </p>
      </div>
    </div>
  );
}
