// Each key is a page or feature. active=false means it is gated off.
export const FEATURES = {
  home: { active: true, label: "Home" },
  capture: { active: true, label: "Capture" },
  review: { active: true, label: "Review parsed entry" },
  entryDetail: { active: true, label: "Entry detail" },
  history: { active: true, label: "History" },
  categories: { active: true, label: "Categories" },
  search: { active: true, label: "Search & filter" },
  export: { active: true, label: "Export" },
  protections: { active: true, label: "Protections" },
  insights: { active: true, label: "Spending insights" },
  settings: { active: true, label: "Settings" },
  onboarding: { active: true, label: "Onboarding" },
  // Phase 4 — stays off until everything above is verified
  paywall: { active: false, label: "Billing / paywall" },
  auth: { active: false, label: "Authentication" },
} as const;

export type FeatureKey = keyof typeof FEATURES;

export const isActive = (k: FeatureKey) => FEATURES[k].active;

export const activeFeatures = () =>
  (Object.keys(FEATURES) as FeatureKey[]).filter((k) => isActive(k));
