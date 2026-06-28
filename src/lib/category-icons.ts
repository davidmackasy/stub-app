const CATEGORY_ICONS: Record<string, string> = {
  Meals: "🍽",
  Software: "💻",
  Supplies: "📦",
  Travel: "✈",
  Other: "🧾",
  Uncategorized: "📋",
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  Meals: "from-[#F7E8DF] to-[#EFD5C8]",
  Software: "from-[#E4EAF3] to-[#D2DCEB]",
  Supplies: "from-[#ECEADF] to-[#DDD4C4]",
  Travel: "from-[#E2EEE8] to-[#CDDFD4]",
  Other: "from-[#F0EDE8] to-[#E2DDD4]",
  Uncategorized: "from-[#EEECE8] to-[#DEDAD2]",
};

export function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? "🧾";
}

export function getCategoryGradient(category: string): string {
  return CATEGORY_GRADIENTS[category] ?? "from-[#F0EDE8] to-[#E2DDD4]";
}
