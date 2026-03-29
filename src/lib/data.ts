const defaultSubCategories: Record<string, string[]> = {
  electronics: ["LAPTOPS", "AUDIO", "MOBILE", "PERIPHERALS", "WEARABLES"],
  apparel: ["FOOTWEAR", "OUTERWEAR", "ACCESSORIES"],
  accessories: ["PERSONAL", "BAGS"],
  books: ["COOKING", "FICTION", "NON_FICTION"],
  hobbies: ["PHOTOGRAPHY", "FITNESS", "OUTDOORS", "BOARD_GAMES", "CAMPING"],
  furniture: ["OFFICE", "LIVING_ROOM"],
  appliances: ["KITCHEN"],
  tools: ["POWER_TOOLS", "HAND_TOOLS"],
};

const defaultTags = [
  "electronics",
  "office",
  "home",
  "fitness",
  "travel",
  "gift",
  "storage",
  "kitchen",
];

export async function fetchSubCategories(category: string): Promise<string[]> {
  return (
    defaultSubCategories[category?.toLowerCase()]?.map(normalizeLabel) ?? [
      "General",
    ]
  );
}

export async function fetchTopTags(): Promise<string[]> {
  return defaultTags;
}

function normalizeLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

