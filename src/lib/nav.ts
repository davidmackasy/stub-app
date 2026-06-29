import type { FeatureKey } from "@/lib/features";

export type NavItem = {
  feature: FeatureKey;
  href: string;
  label: string;
  icon: "home" | "history" | "export" | "settings" | "protections";
};

export const TAB_NAV: NavItem[] = [
  { feature: "home", href: "/", label: "Home", icon: "home" },
  { feature: "protections", href: "/protections", label: "Protections", icon: "protections" },
  { feature: "history", href: "/history", label: "History", icon: "history" },
  { feature: "export", href: "/export", label: "Export", icon: "export" },
  { feature: "settings", href: "/settings", label: "Settings", icon: "settings" },
];

export const SECONDARY_ROUTES: { feature: FeatureKey; href: string }[] = [
  { feature: "capture", href: "/capture" },
  { feature: "insights", href: "/insights" },
  { feature: "protections", href: "/protection" },
  { feature: "review", href: "/review" },
  { feature: "entryDetail", href: "/entry" },
  { feature: "categories", href: "/categories" },
  { feature: "categories", href: "/collections" },
  { feature: "search", href: "/search" },
  { feature: "onboarding", href: "/onboarding" },
  { feature: "paywall", href: "/paywall" },
  { feature: "auth", href: "/auth" },
];
