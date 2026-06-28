import type { FeatureKey } from "@/lib/features";

export type NavItem = {
  feature: FeatureKey;
  href: string;
  label: string;
  icon: "capture" | "history" | "search" | "settings";
};

/** Bottom-tab items — only shown when their feature is active. */
export const TAB_NAV: NavItem[] = [
  { feature: "capture", href: "/capture", label: "Capture", icon: "capture" },
  { feature: "history", href: "/history", label: "History", icon: "history" },
  { feature: "search", href: "/search", label: "Search", icon: "search" },
  { feature: "settings", href: "/settings", label: "Settings", icon: "settings" },
];

/** Routes for gated pages not in the bottom tab bar. */
export const SECONDARY_ROUTES: { feature: FeatureKey; href: string }[] = [
  { feature: "review", href: "/review" },
  { feature: "entryDetail", href: "/entry" },
  { feature: "categories", href: "/categories" },
  { feature: "export", href: "/export" },
  { feature: "onboarding", href: "/onboarding" },
  { feature: "paywall", href: "/paywall" },
  { feature: "auth", href: "/auth" },
];

export const DEFAULT_ACTIVE_HREF = "/capture";
