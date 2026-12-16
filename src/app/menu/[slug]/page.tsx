"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { DietToggle, isPlateFilter, type DietPreference } from "@/components/menu/DietToggle";
import { DishNameRow } from "@/components/menu/DishNameRow";
import { MenuCartRail } from "@/components/menu/MenuCartRail";
import type { FoodCardItem } from "@/components/menu/CustomizeItemPanel";
import { filterMenuItems, parseDiet, parsePlateMark } from "@/lib/menuView";

type MenuItem = FoodCardItem & {
  category: { name: string; slug: string };
};

function CategoryMenuInner() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = params.slug;
  const [items, setItems] = useState<MenuItem[]>([]);
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietPreference>(parseDiet(searchParams.get("diet")));
  const [plateMark, setPlateMark] = useState(parsePlateMark(searchParams.get("mark")));
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);

  useEffect(() => {
    setDiet(parseDiet(searchParams.get("diet")));
    setPlateMark(parsePlateMark(searchParams.get("mark")));
  }, [searchParams]);

  useEffect(() => {
    import("@/lib/client/menuCache")
      .then(({ fetchCachedMenu }) => fetchCachedMenu())
      .then((data) => {
        setItems((data.items || []) as MenuItem[]);
        setCategories(data.categories || []);
      })
      .catch(() => {
        setItems([]);
        setCategories([]);
      });
  }, []);

  const dishes = useMemo(() => {
    const inPlate = items.filter((item) => item.category.slug === slug);
    if (isPlateFilter(diet) && slug === diet) {
      return filterMenuItems(inPlate, diet, query, plateMark);
    }
    if (isPlateFilter(diet)) return [];
    return filterMenuItems(inPlate, diet, query);
  }, [items, slug, diet, query, plateMark]);

  const title =
    categories.find((row) => row.slug === slug)?.name ||
    items.find((item) => item.category.slug === slug)?.category.name ||
    slug.replace(/-/g, " ");

  const changeDiet = (next: DietPreference) => {
    setDiet(next);
    if (isPlateFilter(next)) {
      router.replace(`/menu/${next}?diet=${next}&mark=${plateMark ? "veg" : "nonveg"}`, { scroll: false });
      return;
    }
    // Leaving Combo/Special must return to the full menu — staying on /menu/combo
    // with diet=veg filters an empty plate and looks like dishes vanished.
    if (slug === "combo" || slug === "special") {
      router.replace(`/menu?diet=${next}`, { scroll: false });
      return;
    }
    router.replace(`/menu/${slug}?diet=${next}`, { scroll: false });
  };

  const changePlateMark = (next: boolean) => {
    setPlateMark(next);
    if (!isPlateFilter(diet)) return;
    router.replace(`/menu/${diet}?diet=${diet}&mark=${next ? "veg" : "nonveg"}`, { scroll: false });
  };

  const plateExists =
    slug === "combo" ||
    slug === "special" ||
    categories.some((row) => row.slug === slug) ||
    items.some((item) => item.category.slug === slug);

  if (!plateExists && (items.length > 0 || categories.length > 0)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-brand-cream/60">That plate is not on the wok list.</p>
        <Link href="/menu" className="btn-glow mt-6 inline-block px-6 py-3">
          Back to menu
        </Link>
      </div>
    );
  }

  return (
    <div className="page-bottom mx-auto max-w-7xl page-pad py-5 sm:py-6">
      <div className="mb-4 flex items-center gap-3">
        <Link
          href={`/menu?diet=${isPlateFilter(diet) ? "all" : diet}`}
          className="rounded-full border border-white/10 p-2 text-brand-cream/70 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-gold">Wok list</p>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        </div>
      </div>

      <div className="menu-toolbar mb-5">
        <DietToggle
          value={diet}
          onChange={changeDiet}
          plateMark={plateMark}
          onPlateMarkChange={changePlateMark}
        />
        <form onSubmit={(event: FormEvent) => event.preventDefault()} className="menu-search">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-cream/50" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-8 pr-3 text-sm outline-none focus:border-brand-yellow"
          />
        </form>
      </div>

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_17.5rem] lg:grid-cols-[minmax(0,1fr)_20.5rem]">
        <section className="card-surface px-3 sm:px-4">
          {dishes.length === 0 ? (
            <p className="py-12 text-center text-sm text-brand-cream/55">
              {diet === "veg"
                ? "No veg dishes here."
                : diet === "nonveg"
                  ? "No non-veg dishes here."
                  : isPlateFilter(diet)
                    ? plateMark
                      ? "No veg dishes here yet."
                      : "No non-veg dishes here yet."
                    : "Nothing in this plate yet."}
            </p>
          ) : (
            dishes.map((item) => <DishNameRow key={item.id} item={item} />)
          )}
        </section>
        <MenuCartRail />
      </div>
    </div>
  );
}

export default function CategoryMenuPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center">Loading plate...</div>}>
      <CategoryMenuInner />
    </Suspense>
  );
}
