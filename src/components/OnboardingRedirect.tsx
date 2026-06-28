"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isActive } from "@/lib/features";
import { isOnboardingComplete } from "@/lib/onboarding";

export function OnboardingRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isActive("onboarding")) return;
    if (isOnboardingComplete()) return;
    if (pathname === "/onboarding") return;
    router.replace("/onboarding");
  }, [pathname, router]);

  return null;
}
