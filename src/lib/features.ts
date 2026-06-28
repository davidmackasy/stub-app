// Each key is a page or feature. active=false means it is gated off.
export const FEATURES = {
  capture: { active: true, label: "Capture" },
  review: { active: false, label: "Review parsed entry" },
  entryDetail: { active: false, label: "Entry detail" },
  history: { active: false, label: "History" },
  categories: { active: false, label: "Categories" },
  search: { active: false, label: "Search & filter" },
  export: { active: false, label: "Export" },
  settings: { active: false, label: "Settings" },
  onboarding: { active: false, label: "Onboarding" },
  // Phase 4 — stays off until everything above is verified
  paywall: { active: false, label: "Billing / paywall" },
  auth: { active: false, label: "Authentication" },
} as const;

export type FeatureKey = keyof typeof FEATURES;

export const isActive = (k: FeatureKey) => FEATURES[k].active;

export const activeFeatures = () =>
  (Object.keys(FEATURES) as FeatureKey[]).filter((k) => isActive(k));
