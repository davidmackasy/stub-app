"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive } from "@/lib/features";

const HIDDEN_ON = ["/onboarding", "/review", "/capture", "/entry"];

export function CaptureFab() {
  const pathname = usePathname();

  if (!isActive("capture")) return null;
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  return (
    <Link
      href="/capture"
      aria-label="Add screenshot"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-receipt text-2xl text-paper shadow-fab transition active:scale-95 lg:bottom-8 lg:right-8"
    >
      📷
    </Link>
  );
}
