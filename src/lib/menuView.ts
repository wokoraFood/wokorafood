import { CATEGORY_META } from "@/lib/constants";
import { uniqueByName } from "@/lib/uniqueByName";
import { isPlateFilter, type DietPreference } from "@/components/menu/DietToggle";

export type MenuViewItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isVeg: boolean;
  isFeatured?: boolean;
  isAvailable?: boolean;
  category: { name: string; slug: string };
};

export type MenuViewCategory = {
  id?: string;
  name: string;
  slug: string;
  iconUrl?: string | null;
};

export type MenuPlate = {
  category: MenuViewCategory;
  featured: MenuViewItem;
  count: number;
  fromPrice: number;
  image: string;
};

export function parseDiet(value: string | null): DietPreference {
  if (value === "veg" || value === "nonveg" || value === "all" || value === "combo" || value === "special") {
    return value;
  }
  return "all";
}

/** true = Veg mark, false = Non-veg mark (used under Combo / Special). */
export function parsePlateMark(value: string | null): boolean {
  if (value === "nonveg" || value === "0" || value === "false") return false;
  return true;
}

export function filterMenuItems<T extends MenuViewItem>(
  items: T[],
  diet: DietPreference,
  query: string,
  plateMark = true
): T[] {
  const rows = items.filter((item) => {
    const matchesDiet = isPlateFilter(diet)
      ? item.category.slug === diet && (plateMark ? item.isVeg : !item.isVeg)
      : diet === "all" || (diet === "veg" ? item.isVeg : !item.isVeg);
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.name.toLowerCase().includes(query.toLowerCase());
    return matchesDiet && matchesQuery;
  });
  return uniqueByName(rows);
}

export function buildCategoryPlates(categories: MenuViewCategory[], filtered: MenuViewItem[]): MenuPlate[] {
  return categories.flatMap((category) => {
    const dishes = filtered.filter((item) => item.category.slug === category.slug);
    if (!dishes.length) return [];
    const featured = dishes.find((item) => item.isFeatured) || dishes[0];
    const meta = CATEGORY_META.find((row) => row.slug === category.slug);
    const kitchenImage = (category.iconUrl || "").trim();
    return [
      {
        category,
        featured,
        count: dishes.length,
        fromPrice: (() => {
          const priced = dishes.map((item) => item.price).filter((price) => price > 0);
          return priced.length ? Math.min(...priced) : 0;
        })(),
        // Kitchen category photo wins, then dish photo, then built-in fallback art.
        image: kitchenImage || featured.imageUrl || meta?.image || "",
      },
    ];
  });
}
