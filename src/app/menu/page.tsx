"use client";

import { FormEvent, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { FoodCardItem } from "@/components/menu/CustomizeItemPanel";
import {
  isPlateFilter,
  type CoreDietPreference,
  type DietPreference,
  type PlateFilter,
} from "@/components/menu/DietToggle";
import { MenuDietPills } from "@/components/menu/MenuDietPills";
import { MenuTicketButtons } from "@/components/menu/MenuTicketButtons";
import { CategoryPlateGrid } from "@/components/menu/CategoryPlateGrid";
import { ChefAvatar } from "@/components/menu/ChefAvatar";
import { useCartStore } from "@/store/cartStore";
import { CATEGORY_META } from "@/lib/constants";
import { buildCategoryPlates, filterMenuItems, parseDiet, parsePlateMark } from "@/lib/menuView";

type MenuItem = FoodCardItem & {
  category: { name: string; slug: string };
  isFeatured?: boolean;
};

type Category = { id: string; name: string; slug: string; iconUrl?: string | null };

function toCoreDiet(diet: DietPreference): CoreDietPreference {
  return isPlateFilter(diet) ? "all" : diet;
}

function MenuPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setTableNumber = useCartStore((state) => state.setTableNumber);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietPreference>(parseDiet(searchParams.get("diet")));
  const [plateMark, setPlateMark] = useState(parsePlateMark(searchParams.get("mark")));
  const ticketsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDiet(parseDiet(searchParams.get("diet")));
    setPlateMark(parsePlateMark(searchParams.get("mark")));
  }, [searchParams]);

  useEffect(() => {
    const table = searchParams.get("table");
    if (table) setTableNumber(table);
  }, [searchParams, setTableNumber]);

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace("#", ""));
    if (id) {
      router.replace(`/menu/${id}?diet=${parseDiet(searchParams.get("diet"))}`);
    }
  }, [router, searchParams]);

  useEffect(() => {
    import("@/lib/client/menuCache")
      .then(({ fetchCachedMenu }) => fetchCachedMenu())
      .then((data) => {
        setItems((data.items || []) as MenuItem[]);
        setCategories((data.categories || []) as Category[]);
      })
      .catch(() => {
        setItems([]);
        setCategories([]);
      });
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
  };

  const filtered = useMemo(
    () => filterMenuItems(items, diet, query, plateMark),
    [items, diet, query, plateMark]
  );

  const plates = useMemo(() => {
    const built = buildCategoryPlates(categories, filtered);
    const shown = new Set(built.map((row) => row.category.slug));
    const extras = categories
      .filter((row) => (row.slug === "combo" || row.slug === "special") && !shown.has(row.slug))
      .filter((row) => {
        if (isPlateFilter(diet)) return row.slug === diet;
        return diet === "all";
      })
      .map((row) => {
        const fallback =
          row.iconUrl ||
          CATEGORY_META.find((meta) => meta.slug === row.slug)?.image ||
          "";
        return {
          category: row,
          featured: {
            id: row.slug,
            name: row.name,
            description: "Kitchen plate — dishes appear when published.",
            price: 0,
            imageUrl: fallback,
            isVeg: true,
            category: { name: row.name, slug: row.slug },
          },
          count: 0,
          fromPrice: 0,
          image: fallback,
        };
      });
    return [...built, ...extras];
  }, [filtered, categories, diet]);

  const changeDiet = (next: DietPreference) => {
    setDiet(next);
    if (isPlateFilter(next)) {
      router.replace(`/menu/${next}?diet=${next}&mark=${plateMark ? "veg" : "nonveg"}`, {
        scroll: false,
      });
      return;
    }
    router.replace(`/menu?diet=${next}`, { scroll: false });
  };

  const changeCoreDiet = (next: CoreDietPreference) => {
    changeDiet(next);
  };

  const togglePlate = (next: PlateFilter) => {
    if (diet === next) {
      changeDiet("all");
      return;
    }
    changeDiet(next);
  };

  const activateComboFromChef = () => {
    ticketsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    changeDiet("combo");
  };

  const activePlate: PlateFilter | null = isPlateFilter(diet) ? diet : null;

  return (
    <div className="menu-page min-h-0 bg-[#0E0E0E] font-display text-[#F5F3EE]">
      <div className="page-bottom mx-auto max-w-7xl page-pad pb-[calc(12rem+env(safe-area-inset-bottom,0px))] pt-3 sm:pb-24 sm:pt-4">
        <h1 className="sr-only">Menu</h1>

        {/* Sticky: search + diet pills only */}
        <div className="menu-filter-sticky sticky z-30 -mx-3 border-b border-[#2C2C2C]/80 bg-[#0E0E0E]/95 px-3 py-2 backdrop-blur-xl xs:-mx-4 xs:px-4 sm:mx-0 sm:rounded-2xl sm:border sm:border-[#2C2C2C] sm:px-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
            <form onSubmit={submitSearch} className="relative w-full min-w-0 md:max-w-xs lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A59E]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                className="h-11 w-full rounded-full border border-[#2C2C2C] bg-[#181818] py-2 pl-10 pr-4 text-sm text-[#F5F3EE] outline-none placeholder:text-[#A8A59E] focus:border-[#FFC50A]"
              />
            </form>
            <div className="min-w-0 flex-1">
              <MenuDietPills value={toCoreDiet(diet)} onChange={changeCoreDiet} />
            </div>
          </div>
        </div>

        {/* Tickets — not sticky */}
        <div ref={ticketsRef} className="mt-4">
          <MenuTicketButtons active={activePlate} onToggle={togglePlate} />
        </div>

        <CategoryPlateGrid
          plates={plates}
          hrefFor={(slug) => {
            if (slug === "combo" || slug === "special") {
              return `/menu/${slug}?diet=${slug}&mark=${plateMark ? "veg" : "nonveg"}`;
            }
            return `/menu/${slug}?diet=${isPlateFilter(diet) ? "all" : diet}`;
          }}
        />

        {plates.length === 0 && (
          <p className="mt-8 text-center text-sm text-[#A8A59E]">
            {diet === "veg"
              ? "No veg dishes in this search."
              : diet === "nonveg"
                ? "No non-veg dishes in this search."
                : diet === "combo"
                  ? "No combo dishes yet."
                  : diet === "special"
                    ? "No specials yet."
                    : "No dishes match that search yet."}
          </p>
        )}
      </div>

      <ChefAvatar onActivateCombo={activateComboFromChef} />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-[#A8A59E]">Loading menu...</div>}>
      <MenuPageInner />
    </Suspense>
  );
}
