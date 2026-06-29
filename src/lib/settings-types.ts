export type Theme = "dark" | "light" | "system";

export type AppSettings = {
  id: "app";
  defaultCurrency: string;
  taxYearStartMonth: number;
  defaultCategory: string;
  theme: Theme;
  exportIncludeNotes: boolean;
  exportIncludeImages: boolean;
  milestonesEarned: string[];
  exportCount: number;
  categoryCatalogVersion?: number;
};

export const DEFAULT_SETTINGS: AppSettings = {
  id: "app",
  defaultCurrency: "CAD",
  taxYearStartMonth: 1,
  defaultCategory: "Other",
  theme: "dark",
  exportIncludeNotes: true,
  exportIncludeImages: true,
  milestonesEarned: [],
  exportCount: 0,
};
