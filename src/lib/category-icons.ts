const CATEGORY_ICONS: Record<string, string> = {
  Groceries: "🛒",
  "Dining & Restaurants": "🍽",
  "Drugstore & Pharmacy": "💊",
  "Health & Medical": "🏥",
  "Shopping & Retail": "🛍",
  Electronics: "📱",
  "Home & Hardware": "🔨",
  "Gas & Fuel": "⛽",
  "Transit & Parking": "🚇",
  "Travel & Lodging": "✈",
  "Software & Subscriptions": "💻",
  "Office & Supplies": "📎",
  "Phone & Internet": "📱",
  Utilities: "💡",
  "Professional Services": "💼",
  Entertainment: "🎬",
  "Personal Care": "✂️",
  "Auto & Repairs": "🔧",
  Education: "📚",
  "Gifts & Donations": "🎁",
  "Fees & Bank Charges": "🏦",
  Other: "🧾",
  Uncategorized: "📋",
  // Legacy names (entries not yet migrated)
  Meals: "🍽",
  Software: "💻",
  Supplies: "📎",
  Travel: "✈",
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  Groceries: "from-[#E8F0E4] to-[#D4E4CC]",
  "Dining & Restaurants": "from-[#F7E8DF] to-[#EFD5C8]",
  "Drugstore & Pharmacy": "from-[#E8EEF5] to-[#D5DFED]",
  "Health & Medical": "from-[#F5E8EA] to-[#E8D4D8]",
  "Shopping & Retail": "from-[#F3EBF5] to-[#E4D8EA]",
  Electronics: "from-[#E6EDF5] to-[#D0DBEB]",
  "Home & Hardware": "from-[#EEEADF] to-[#DDD4C4]",
  "Gas & Fuel": "from-[#F5F0E0] to-[#E8DFC8]",
  "Transit & Parking": "from-[#E4EAF0] to-[#D0DAE6]",
  "Travel & Lodging": "from-[#E2EEE8] to-[#CDDFD4]",
  "Software & Subscriptions": "from-[#E4EAF3] to-[#D2DCEB]",
  "Office & Supplies": "from-[#ECEADF] to-[#DDD4C4]",
  "Phone & Internet": "from-[#E5EDF3] to-[#D3E0EA]",
  Utilities: "from-[#F0EDE4] to-[#E0DACC]",
  "Professional Services": "from-[#E8E6F0] to-[#D6D2E4]",
  Entertainment: "from-[#F5E8F0] to-[#E8D4E4]",
  "Personal Care": "from-[#F8EDF2] to-[#EDDCE6]",
  "Auto & Repairs": "from-[#EBEBEB] to-[#D8D8D8]",
  Education: "from-[#E8F0F5] to-[#D4E2ED]",
  "Gifts & Donations": "from-[#F5EBE8] to-[#E8DAD4]",
  "Fees & Bank Charges": "from-[#EEECE8] to-[#DEDAD2]",
  Other: "from-[#F0EDE8] to-[#E2DDD4]",
  Uncategorized: "from-[#EEECE8] to-[#DEDAD2]",
  Meals: "from-[#F7E8DF] to-[#EFD5C8]",
  Software: "from-[#E4EAF3] to-[#D2DCEB]",
  Supplies: "from-[#ECEADF] to-[#DDD4C4]",
  Travel: "from-[#E2EEE8] to-[#CDDFD4]",
};

export function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? "🧾";
}

export function getCategoryGradient(category: string): string {
  return CATEGORY_GRADIENTS[category] ?? "from-[#F0EDE8] to-[#E2DDD4]";
}
