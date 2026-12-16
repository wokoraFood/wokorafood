"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { DietToggle, isPlateFilter, type DietPreference } from "@/components/menu/DietToggle";
import { VegMarkSwitch } from "@/components/menu/VegMarkSwitch";
import { CategoryPlateGrid } from "@/components/menu/CategoryPlateGrid";
import { KitchenPopup } from "@/components/admin/KitchenPopup";
import { CustomizationEditor } from "@/components/admin/CustomizationEditor";
import { CATEGORY_META, formatINR } from "@/lib/constants";
import { userFacingError } from "@/lib/publicError";
import { buildCategoryPlates, filterMenuItems, parseDiet, parsePlateMark } from "@/lib/menuView";
import {
  defaultOptionGroupsFor,
  itemHasHalfFull,
  usesPortionPricing,
  type OptionGroup,
} from "@/lib/customizations";
import {
  deleteKitchenCategory,
  deleteKitchenItem,
  emptyVariation,
  fetchKitchenMenu,
  patchKitchenCategory,
  patchKitchenItem,
  uploadKitchenPhoto,
  type KitchenCategory,
  type KitchenItem,
} from "@/components/admin/kitchenMenuShared";

function itemOptionGroups(item: KitchenItem): OptionGroup[] {
  const raw = item.editableOptionGroups || item.optionGroups || [];
  const groups =
    raw.length > 0
      ? raw
      : defaultOptionGroupsFor(item.category.slug, item.isVeg, {
          price: item.price,
          halfPrice: item.halfPrice,
          fullPrice: item.fullPrice,
        });
  return groups.map((group) => ({
    ...group,
    options: group.options.map((option) => ({ ...option })),
  }));
}

function AdminMenuInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plate = searchParams.get("plate");
  const [items, setItems] = useState<KitchenItem[]>([]);
  const [categories, setCategories] = useState<KitchenCategory[]>([]);
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietPreference>(parseDiet(searchParams.get("diet")));
  const [plateMark, setPlateMark] = useState(parsePlateMark(searchParams.get("mark")));
  const [form, setForm] = useState(emptyVariation);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState(emptyVariation);
  const [showAdd, setShowAdd] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [showEditCategory, setShowEditCategory] = useState(false);
  const [editTarget, setEditTarget] = useState<KitchenCategory | null>(null);
  const [optionsItem, setOptionsItem] = useState<KitchenItem | null>(null);
  const [optionsDraft, setOptionsDraft] = useState<OptionGroup[]>([]);
  const [categoryForm, setCategoryForm] = useState({ name: "", iconUrl: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = () =>
    fetchKitchenMenu().then((data) => {
      setItems(data.items);
      setCategories(data.categories);
    });

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setDiet(parseDiet(searchParams.get("diet")));
    setPlateMark(parsePlateMark(searchParams.get("mark")));
  }, [searchParams]);

  const liveItems = useMemo(() => items.filter((item) => item.isAvailable), [items]);
  const filteredLive = useMemo(
    () => filterMenuItems(liveItems, diet, query, plateMark),
    [liveItems, diet, query, plateMark]
  );
  const plates = useMemo(() => buildCategoryPlates(categories, filteredLive), [categories, filteredLive]);
  const gridPlates = useMemo(
    () => plates.filter((row) => row.category.slug !== "combo" && row.category.slug !== "special"),
    [plates]
  );

  const dishes = useMemo(() => {
    const inPlate = liveItems.filter((item) => item.category.slug === plate);
    if (isPlateFilter(diet) && plate === diet) {
      return filterMenuItems(inPlate, diet, query, plateMark);
    }
    if (isPlateFilter(diet)) return [];
    return filterMenuItems(inPlate, diet, query);
  }, [liveItems, plate, diet, query, plateMark]);

  const drafts = useMemo(
    () =>
      items.filter((item) => {
        if (item.isAvailable || item.category.slug !== plate) return false;
        if (isPlateFilter(diet)) {
          if (plate !== diet) return false;
          return plateMark ? item.isVeg : !item.isVeg;
        }
        return diet === "all" || (diet === "veg" ? item.isVeg : !item.isVeg);
      }),
    [items, plate, diet, plateMark]
  );

  const category = categories.find((row) => row.slug === plate);
  const title = category?.name || dishes[0]?.category.name || plate?.replace(/-/g, " ") || "Menu";
  const emptyCategories = useMemo(
    () =>
      categories.filter(
        (row) => !items.some((item) => item.categoryId === row.id && item.isAvailable)
      ),
    [categories, items]
  );
  const parentPlates = useMemo(
    () => categories.filter((row) => row.slug === "combo" || row.slug === "special"),
    [categories]
  );

  const openEditCategory = (row: KitchenCategory) => {
    const fallback = CATEGORY_META.find((meta) => meta.slug === row.slug)?.image || "";
    setEditTarget(row);
    setCategoryForm({ name: row.name, iconUrl: row.iconUrl || fallback });
    setShowEditCategory(true);
  };

  const closeEditCategory = () => {
    setShowEditCategory(false);
    setEditTarget(null);
    setCategoryForm({ name: "", iconUrl: "" });
  };

  const dietQuery = (next: DietPreference, mark = plateMark) => {
    const markPart = isPlateFilter(next) ? `&mark=${mark ? "veg" : "nonveg"}` : "";
    return `diet=${next}${markPart}`;
  };

  const changeDiet = (next: DietPreference) => {
    setDiet(next);
    if (isPlateFilter(next)) {
      router.replace(`/admin/menu?plate=${next}&${dietQuery(next)}`, { scroll: false });
      return;
    }
    // Combo/Special → Veg/Non-veg/Both should open the full kitchen list again.
    if (plate === "combo" || plate === "special") {
      router.replace(`/admin/menu?${dietQuery(next)}`, { scroll: false });
      return;
    }
    const nextUrl = plate ? `/admin/menu?plate=${plate}&${dietQuery(next)}` : `/admin/menu?${dietQuery(next)}`;
    router.replace(nextUrl, { scroll: false });
  };

  const changePlateMark = (next: boolean) => {
    setPlateMark(next);
    if (!isPlateFilter(diet)) return;
    router.replace(`/admin/menu?plate=${diet}&${dietQuery(diet, next)}`, { scroll: false });
  };

  const saveMessage = (error: unknown, fallback: string) => {
    setMessage(userFacingError(error instanceof Error ? error.message : fallback));
  };

  const createCategory = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryForm),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMessage(userFacingError(typeof data.error === "string" ? data.error : "Server Error"));
      return;
    }
    setCategoryForm({ name: "", iconUrl: "" });
    setShowNewCategory(false);
    setMessage("Category saved. Add dishes inside it, then Publish.");
    const { invalidateClientMenuCache } = await import("@/lib/client/menuCache");
    invalidateClientMenuCache();
    await load();
    if (data.category?.slug) {
      router.push(`/admin/menu?plate=${data.category.slug}&diet=${diet}&add=1`);
    }
  };

  const createVariation = async (event: FormEvent) => {
    event.preventDefault();
    if (!category) return;
    setSaving(true);
    const portionPlate = usesPortionPricing(category.slug);
    const halfRaw = form.halfPrice !== "" ? Number(form.halfPrice) : NaN;
    const fullRaw = form.fullPrice !== "" ? Number(form.fullPrice) : NaN;
    const single = Number(form.price || form.fullPrice || form.halfPrice);
    // Both Half + Full set and Full > Half → portion UI. Otherwise one price only.
    const dual =
      portionPlate &&
      Number.isFinite(halfRaw) &&
      halfRaw > 0 &&
      Number.isFinite(fullRaw) &&
      fullRaw > halfRaw;
    const unit = dual ? halfRaw : Number.isFinite(fullRaw) && fullRaw > 0 ? fullRaw : single;
    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        categoryId: category.id,
        price: unit,
        halfPrice: unit,
        fullPrice: dual ? fullRaw : null,
        isAvailable: false,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setMessage(userFacingError(typeof data.error === "string" ? data.error : "Server Error"));
      return;
    }
    setForm({ ...emptyVariation, isVeg: diet !== "nonveg" });
    setShowAdd(false);
    setMessage("Saved as draft. Publish to show it on the customer menu.");
    const { invalidateClientMenuCache } = await import("@/lib/client/menuCache");
    invalidateClientMenuCache();
    load();
  };

  const removeCategory = async () => {
    if (!category) return;
    if (!window.confirm(`Delete ${category.name} and its dishes?`)) return;
    try {
      await deleteKitchenCategory(category.id);
      setMessage("Category deleted.");
      router.push(`/admin/menu?diet=${diet}`);
    } catch (error) {
      saveMessage(error, "Could not delete category");
    }
  };

  const saveCategory = async (event: FormEvent) => {
    event.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await patchKitchenCategory(editTarget.id, {
        name: categoryForm.name.trim(),
        iconUrl: categoryForm.iconUrl || null,
      });
      closeEditCategory();
      setMessage(
        editTarget.slug === "combo" || editTarget.slug === "special"
          ? `${editTarget.name} plate image updated.`
          : "Category updated."
      );
      await load();
    } catch (error) {
      saveMessage(error, "Could not save category");
    } finally {
      setSaving(false);
    }
  };

  const categoryEditPopup =
    showEditCategory && editTarget ? (
      <KitchenPopup
        title={
          editTarget.slug === "combo" || editTarget.slug === "special"
            ? `Edit ${editTarget.name} plate`
            : "Edit category"
        }
        onClose={closeEditCategory}
      >
        <form onSubmit={saveCategory} className="grid gap-4">
          <label className="block text-sm text-brand-cream/70">
            {editTarget.slug === "combo" || editTarget.slug === "special"
              ? "Plate name"
              : "Category name"}
            <input
              required
              autoFocus
              value={categoryForm.name}
              onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })}
              placeholder="Name"
              className="field-input mt-2"
            />
          </label>
          <div>
            <p className="text-sm text-brand-cream/70">
              {editTarget.slug === "combo" || editTarget.slug === "special"
                ? "Parent plate image (shows on menu cards)"
                : "Category image"}
            </p>
            <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              {categoryForm.iconUrl ? (
                <Image
                  src={categoryForm.iconUrl}
                  alt={categoryForm.name || "Category"}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 32rem"
                />
              ) : (
                <div className="grid h-full place-items-center px-4 text-center text-sm text-brand-cream/45">
                  No photo yet
                </div>
              )}
            </div>
            <label className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-brand-gold/40 px-4 text-sm text-brand-gold sm:w-auto">
              Change photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  try {
                    const url = await uploadKitchenPhoto(file);
                    setCategoryForm((current) => ({ ...current, iconUrl: url }));
                  } catch (error) {
                    saveMessage(error, "Upload failed");
                  }
                }}
              />
            </label>
          </div>
          <div className="stack-actions">
            <button disabled={saving} className="btn-glow w-full px-5 py-2.5 sm:w-auto">
              {saving ? "Saving..." : "Save plate"}
            </button>
            <button type="button" onClick={closeEditCategory} className="min-h-11 text-sm text-brand-cream/60">
              Cancel
            </button>
          </div>
        </form>
      </KitchenPopup>
    ) : null;

  useEffect(() => {
    const nextVeg = isPlateFilter(diet) ? plateMark : diet !== "nonveg";
    setForm((current) => ({ ...current, isVeg: nextVeg }));
    setEditing(null);
    setShowAdd(searchParams.get("add") === "1");
  }, [plate, diet, plateMark, searchParams]);

  const renderRow = (item: KitchenItem, isDraft: boolean) => (
    <article key={item.id} className="border-b border-white/10 py-3.5 last:border-b-0">
      {editing === item.id ? (
        <div className="grid gap-2 md:grid-cols-2">
          <input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            className="field-input"
            placeholder="Item name"
          />
          <div className="md:row-start-2">
            <VegMarkSwitch checked={draft.isVeg} onChange={(isVeg) => setDraft({ ...draft, isVeg })} />
          </div>
          {usesPortionPricing(item.category.slug) ? (
            <>
              <input
                required
                value={draft.fullPrice || draft.price}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    fullPrice: event.target.value,
                    price: event.target.value,
                  })
                }
                className="field-input"
                placeholder="Price / Full"
                inputMode="decimal"
              />
              <input
                value={draft.halfPrice}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    halfPrice: event.target.value,
                  })
                }
                className="field-input"
                placeholder="Half price (optional)"
                inputMode="decimal"
              />
            </>
          ) : (
            <input
              value={draft.halfPrice || draft.price}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  halfPrice: event.target.value,
                  price: event.target.value,
                  fullPrice: "",
                })
              }
              className="field-input md:col-span-2"
              placeholder="Price"
              inputMode="decimal"
            />
          )}
          <div className="md:col-span-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              {draft.imageUrl ? (
                <Image src={draft.imageUrl} alt={draft.name || "Dish"} fill unoptimized className="object-cover" sizes="(max-width: 640px) 100vw, 40rem" />
              ) : (
                <div className="grid h-full place-items-center text-sm text-brand-cream/45">No photo yet</div>
              )}
            </div>
            <label className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-brand-gold/40 px-4 text-sm text-brand-gold sm:w-auto">
              Change photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  try {
                    const url = await uploadKitchenPhoto(file);
                    setDraft((current) => ({ ...current, imageUrl: url }));
                  } catch (error) {
                    saveMessage(error, "Upload failed");
                  }
                }}
              />
            </label>
          </div>
          <textarea
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
            className="min-h-24 rounded-2xl border border-white/10 bg-ink px-3 py-2 md:col-span-2"
            placeholder="Description"
          />
          <CustomizationEditor
            groups={draft.optionGroups || []}
            onChange={(optionGroups) => setDraft({ ...draft, optionGroups })}
            onReset={() =>
              setDraft({
                ...draft,
                optionGroups: defaultOptionGroupsFor(
                  item.category.slug,
                  draft.isVeg,
                  {
                    price: Number(draft.halfPrice || draft.price) || item.price,
                    halfPrice: Number(draft.halfPrice || draft.price) || item.halfPrice,
                    fullPrice: draft.fullPrice === "" ? null : Number(draft.fullPrice),
                  }
                ),
              })
            }
          />
          <div className="stack-actions md:col-span-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const portionPlate = usesPortionPricing(item.category.slug);
                  const halfRaw = draft.halfPrice !== "" ? Number(draft.halfPrice) : NaN;
                  const fullRaw =
                    draft.fullPrice !== ""
                      ? Number(draft.fullPrice)
                      : Number(draft.price);
                  const dual =
                    portionPlate &&
                    Number.isFinite(halfRaw) &&
                    halfRaw > 0 &&
                    Number.isFinite(fullRaw) &&
                    fullRaw > halfRaw;
                  const unit = dual
                    ? halfRaw
                    : Number.isFinite(fullRaw) && fullRaw > 0
                      ? fullRaw
                      : Number(draft.price);
                  await patchKitchenItem(item.id, {
                    name: draft.name,
                    description: draft.description,
                    price: unit,
                    halfPrice: unit,
                    fullPrice: dual ? fullRaw : null,
                    imageUrl: draft.imageUrl,
                    isVeg: draft.isVeg,
                    optionGroups: draft.optionGroups || [],
                  });
                  setEditing(null);
                  setMessage("Saved. Customer menu updated.");
                  load();
                } catch (error) {
                  saveMessage(error, "Could not save");
                }
              }}
              className="btn-glow w-full px-4 py-2.5 text-sm sm:w-auto"
            >
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-11 text-sm">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt="" fill unoptimized className="object-cover" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <span className="flex items-start gap-2">
              <span
                className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border ${
                  item.isVeg ? "border-green-500" : "border-red-500"
                }`}
              >
                <span className={`h-2 w-2 ${item.isVeg ? "rounded-full bg-green-500" : "bg-red-500"}`} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-semibold leading-tight line-clamp-2">{item.name}</span>
                <span className="mt-1 block font-display text-sm text-brand-gold">
                  {itemHasHalfFull({
                    price: item.price,
                    halfPrice: item.halfPrice,
                    fullPrice: item.fullPrice,
                  })
                    ? `Half ${formatINR(item.halfPrice || item.price)} · Full ${formatINR(
                        item.fullPrice as number
                      )}`
                    : formatINR(item.halfPrice || item.price)}
                </span>
              </span>
            </span>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 text-sm sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
            {isDraft ? <span className="col-span-2 text-xs text-brand-yellow sm:col-auto">Draft</span> : null}
            <button
              type="button"
              onClick={async () => {
                try {
                  await patchKitchenItem(item.id, { isAvailable: !item.isAvailable });
                  setMessage(item.isAvailable ? "Hidden from customers." : "Published. Customers see it now.");
                  load();
                } catch (error) {
                  saveMessage(error, "Could not save");
                }
              }}
              className={`min-h-11 rounded-full px-2 py-2 text-center text-xs font-semibold sm:px-3 sm:text-sm ${
                item.isAvailable ? "border border-white/15" : "bg-brand-yellow text-white"
              }`}
            >
              {item.isAvailable ? "Hide" : "Publish"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(item.id);
                const dual = itemHasHalfFull({
                  price: item.price,
                  halfPrice: item.halfPrice,
                  fullPrice: item.fullPrice,
                });
                setDraft({
                  name: item.name,
                  description: item.description,
                  price: String(item.price),
                  halfPrice: dual ? String(item.halfPrice) : "",
                  fullPrice: dual
                    ? String(item.fullPrice)
                    : String(item.fullPrice || item.halfPrice || item.price),
                  imageUrl: item.imageUrl,
                  isVeg: item.isVeg,
                  optionGroups: itemOptionGroups(item),
                });
              }}
              className="min-h-11 rounded-full border border-brand-gold/40 px-2 py-2 text-center text-xs text-brand-gold sm:px-3 sm:text-sm"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setOptionsItem(item);
                setOptionsDraft(itemOptionGroups(item));
              }}
              className="min-h-11 rounded-full border border-brand-yellow/50 px-2 py-2 text-center text-xs font-semibold text-brand-yellow sm:px-3 sm:text-sm"
            >
              Options
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(`Delete ${item.name}?`)) return;
                try {
                  await deleteKitchenItem(item.id);
                  setMessage("Deleted.");
                  load();
                } catch (error) {
                  saveMessage(error, "Could not delete");
                }
              }}
              className="min-h-11 rounded-full border border-white/15 px-2 py-2 text-center text-xs text-brand-cream/55 sm:px-3 sm:text-sm"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </article>
  );

  const optionsPopup = optionsItem ? (
    <KitchenPopup
      title={`Options · ${optionsItem.name}`}
      onClose={() => {
        setOptionsItem(null);
        setOptionsDraft([]);
      }}
    >
      <p className="mb-3 text-sm text-brand-cream/60">
        Edit Add extras, Spice level, Half/Full. Turn off <span className="text-brand-gold">Show</span> to hide from
        customers.
      </p>
      <CustomizationEditor
        groups={optionsDraft}
        onChange={setOptionsDraft}
        onReset={() =>
          setOptionsDraft(
            defaultOptionGroupsFor(optionsItem.category.slug, optionsItem.isVeg, {
              price: optionsItem.price,
              halfPrice: optionsItem.halfPrice,
              fullPrice: optionsItem.fullPrice,
            })
          )
        }
      />
      <div className="stack-actions mt-4">
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await patchKitchenItem(optionsItem.id, { optionGroups: optionsDraft });
              setMessage("Options saved. Customer menu updated.");
              setOptionsItem(null);
              setOptionsDraft([]);
              await load();
            } catch (error) {
              saveMessage(error, "Could not save options");
            } finally {
              setSaving(false);
            }
          }}
          className="btn-glow w-full px-5 py-2.5 sm:w-auto"
        >
          {saving ? "Saving..." : "Save options"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOptionsItem(null);
            setOptionsDraft([]);
          }}
          className="min-h-11 text-sm text-brand-cream/60"
        >
          Cancel
        </button>
      </div>
    </KitchenPopup>
  ) : null;

  if (plate && items.length > 0 && !category && !dishes.length) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-brand-cream/60">That plate is not on the wok list.</p>
        <Link href={`/admin/menu?diet=${diet}`} className="btn-glow mt-6 inline-block px-6 py-3">
          Back to menu
        </Link>
      </div>
    );
  }

  if (plate) {
    return (
      <div className="page-bottom mx-auto max-w-7xl page-pad py-5 sm:py-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link
            href={`/admin/menu?diet=${diet}`}
            className="rounded-full border border-white/10 p-2 text-brand-cream/70 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-gold">Wok list</p>
            <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">{title}</h1>
          </div>
          <div className="grid w-full grid-cols-1 gap-2 xs:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
            <button type="button" onClick={() => setShowAdd(true)} className="btn-glow px-4 py-2.5 text-sm xs:col-span-2 sm:col-auto sm:flex-none">
              + Add item
            </button>
            <button
              type="button"
              onClick={() => {
                if (!category) return;
                openEditCategory(category);
              }}
              className="min-h-11 rounded-full border border-brand-gold/40 px-3 py-2 text-sm text-brand-gold"
            >
              {category && (category.slug === "combo" || category.slug === "special")
                ? "Change plate image"
                : "Edit category"}
            </button>
            <button
              type="button"
              onClick={removeCategory}
              className="min-h-11 rounded-full border border-brand-yellow/40 px-3 py-2 text-sm text-brand-yellow"
            >
              Delete category
            </button>
          </div>
        </div>
        {message ? <p className="mb-3 text-sm text-brand-gold">{message}</p> : null}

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

        <section className="card-surface overflow-hidden px-3 sm:px-4">
          {dishes.length === 0 && drafts.length === 0 ? (
            <p className="py-12 text-center text-sm text-brand-cream/55">
              {diet === "veg"
                ? "No veg dishes here."
                : diet === "nonveg"
                  ? "No non-veg dishes here."
                  : isPlateFilter(diet)
                    ? plateMark
                      ? "No veg dishes here yet. Tap + Add item."
                      : "No non-veg dishes here yet. Tap + Add item."
                    : "Nothing in this plate yet."}
            </p>
          ) : (
            <>
              {dishes.map((item) => renderRow(item, false))}
              {drafts.map((item) => renderRow(item, true))}
            </>
          )}
        </section>

        {showAdd ? (
          <KitchenPopup title="Add item" onClose={() => setShowAdd(false)}>
            <form onSubmit={createVariation} className="grid gap-4 sm:grid-cols-2">
              <input
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Item name"
                className="field-input"
              />
              {category && usesPortionPricing(category.slug) ? (
                <>
                  <input
                    required
                    value={form.fullPrice || form.price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        fullPrice: event.target.value,
                        price: event.target.value,
                      })
                    }
                    placeholder="Price / Full"
                    className="field-input"
                    inputMode="decimal"
                  />
                  <input
                    value={form.halfPrice}
                    onChange={(event) => setForm({ ...form, halfPrice: event.target.value })}
                    placeholder="Half price (optional)"
                    className="field-input sm:col-span-2"
                    inputMode="decimal"
                  />
                  <p className="text-xs text-brand-cream/50 sm:col-span-2">
                    Half chhodo to customer ko sirf ek price dikhega — Half/Full nahi.
                  </p>
                </>
              ) : (
                <input
                  required
                  value={form.halfPrice || form.price}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      halfPrice: event.target.value,
                      price: event.target.value,
                      fullPrice: "",
                    })
                  }
                  placeholder="Price"
                  className="field-input sm:col-span-2"
                  inputMode="decimal"
                />
              )}
              <div className="sm:col-span-2">
                <p className="text-sm text-brand-cream/70">Photo</p>
                <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  {form.imageUrl ? (
                    <Image src={form.imageUrl} alt="" fill unoptimized className="object-cover" sizes="(max-width: 640px) 100vw, 32rem" />
                  ) : (
                    <div className="grid h-full place-items-center text-sm text-brand-cream/45">No photo yet</div>
                  )}
                </div>
                <label className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-brand-gold/40 px-4 text-sm text-brand-gold sm:w-auto">
                  Choose photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await uploadKitchenPhoto(file);
                        setForm((current) => ({ ...current, imageUrl: url }));
                      } catch (error) {
                        saveMessage(error, "Upload failed");
                      }
                    }}
                  />
                </label>
              </div>
              <textarea
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Short description"
                className="min-h-24 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <p className="mb-2 text-sm text-brand-cream/70">Veg / Non-veg</p>
                <VegMarkSwitch checked={form.isVeg} onChange={(isVeg) => setForm({ ...form, isVeg })} />
              </div>
              <div className="stack-actions sm:col-span-2">
                <button disabled={saving || !category} className="btn-glow w-full px-5 py-2.5 sm:w-auto">
                  {saving ? "Saving..." : "Save draft"}
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="min-h-11 text-sm text-brand-cream/60">
                  Cancel
                </button>
              </div>
            </form>
          </KitchenPopup>
        ) : null}
        {categoryEditPopup}
        {optionsPopup}
      </div>
    );
  }

  return (
    <div className="page-bottom mx-auto max-w-7xl page-pad py-5 sm:py-6">
      <header>
        <div>
          <p className="font-wall text-sm text-brand-gold sm:text-lg">Taste Talks Here</p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold leading-none tracking-tight sm:text-3xl">Menu</h1>
        </div>
      </header>
      {message ? <p className="mt-3 text-sm text-brand-gold">{message}</p> : null}

      <div className="menu-toolbar mt-3">
        <DietToggle
          value={diet}
          onChange={changeDiet}
          plateMark={plateMark}
          onPlateMarkChange={changePlateMark}
        />
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setShowNewCategory(true)}
            className="btn-glow w-full shrink-0 px-3 py-2 text-sm sm:w-auto"
          >
            Add category
          </button>
          <form onSubmit={(event) => event.preventDefault()} className="menu-search">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-cream/50 sm:left-3 sm:h-4 sm:w-4" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-8 pr-3 text-sm outline-none focus:border-brand-yellow sm:pl-10"
            />
          </form>
        </div>
      </div>

      {parentPlates.length > 0 ? (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-gold">Parent plates</p>
              <h2 className="font-display text-xl font-bold sm:text-2xl">Combo & Special images</h2>
            </div>
            <p className="text-xs text-brand-cream/55">Change the card photo users see on Menu</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {parentPlates.map((row) => {
              const image =
                row.iconUrl ||
                CATEGORY_META.find((meta) => meta.slug === row.slug)?.image ||
                "";
              const dishCount = items.filter(
                (item) => item.categoryId === row.id && item.isAvailable
              ).length;
              return (
                <div
                  key={row.id}
                  className="overflow-hidden rounded-[20px] border border-[#2C2C2C] bg-[#181818]"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-[#2C2C2C]/40 sm:h-48">
                    {image ? (
                      <Image
                        src={image}
                        alt={row.name}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 50vw"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-sm text-brand-cream/45">
                        No photo yet
                      </div>
                    )}
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold">{row.name}</h3>
                      <p className="text-sm text-brand-cream/60">
                        {dishCount} {dishCount === 1 ? "dish" : "dishes"} · parent plate photo
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCategory(row)}
                        className="min-h-11 rounded-full border border-brand-gold/40 px-4 text-sm text-brand-gold"
                      >
                        Change image
                      </button>
                      <Link
                        href={`/admin/menu?plate=${row.slug}&diet=${row.slug}`}
                        className="btn-glow inline-flex min-h-11 items-center px-4 text-sm"
                      >
                        Open plate
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <CategoryPlateGrid plates={gridPlates} hrefFor={(slug) => `/admin/menu?plate=${slug}&diet=${diet}`}>
        {emptyCategories
          .filter((row) => row.slug !== "combo" && row.slug !== "special")
          .map((row) => (
          <Link key={row.id} href={`/admin/menu?plate=${row.slug}&diet=${diet}&add=1`} className="card-surface group overflow-hidden">
            <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
              {row.iconUrl ? (
                <Image src={row.iconUrl} alt={row.name} fill unoptimized className="object-cover transition duration-500 group-hover:scale-110" />
              ) : (
                <div className="grid h-full place-items-center text-sm text-brand-cream/45">No photo yet</div>
              )}
            </div>
            <div className="space-y-3 p-4">
              <h2 className="font-display text-lg font-semibold">{row.name}</h2>
              <p className="text-sm text-brand-cream/65">0 dishes. Open to add items and publish.</p>
              <span className="btn-glow inline-flex w-full justify-center px-4 py-2 text-sm">Open {row.name}</span>
            </div>
          </Link>
        ))}
      </CategoryPlateGrid>
      {categoryEditPopup}
      {showNewCategory ? (
        <KitchenPopup
          title="New category"
          onClose={() => {
            setShowNewCategory(false);
            setCategoryForm({ name: "", iconUrl: "" });
          }}
        >
          <form onSubmit={createCategory} className="grid gap-4">
            <input
              required
              autoFocus
              value={categoryForm.name}
              onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })}
              placeholder="Category name — e.g. Pasta"
              className="field-input"
            />
            <div>
              <p className="text-sm text-brand-cream/70">Category image</p>
              <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                {categoryForm.iconUrl ? (
                  <Image src={categoryForm.iconUrl} alt="" fill unoptimized className="object-cover" sizes="(max-width: 640px) 100vw, 32rem" />
                ) : (
                  <div className="grid h-full place-items-center text-sm text-brand-cream/45">No photo yet</div>
                )}
              </div>
              <label className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-brand-gold/40 px-4 text-sm text-brand-gold sm:w-auto">
                Choose photo
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    try {
                      const url = await uploadKitchenPhoto(file);
                      setCategoryForm((current) => ({ ...current, iconUrl: url }));
                    } catch (error) {
                      saveMessage(error, "Upload failed");
                    }
                  }}
                />
              </label>
            </div>
            <div className="stack-actions">
              <button disabled={saving} className="btn-glow w-full px-5 py-2.5 sm:w-auto">
                {saving ? "Saving..." : "Create category"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewCategory(false);
                  setCategoryForm({ name: "", iconUrl: "" });
                }}
                className="min-h-11 text-sm text-brand-cream/60"
              >
                Cancel
              </button>
            </div>
          </form>
        </KitchenPopup>
      ) : null}
      {gridPlates.length === 0 && parentPlates.length === 0 && (
        <p className="mt-7 text-brand-cream/60">
          {diet === "veg"
            ? "No veg dishes in this search."
            : diet === "nonveg"
              ? "No non-veg dishes in this search."
              : diet === "combo"
                ? plateMark
                  ? "No veg combo dishes yet. Open Combo and add items."
                  : "No non-veg combo dishes yet. Open Combo and add items."
                : diet === "special"
                  ? plateMark
                    ? "No veg specials yet. Open Special and add items."
                    : "No non-veg specials yet. Open Special and add items."
                  : "No dishes match that search yet."}
        </p>
      )}
      {optionsPopup}
    </div>
  );
}

export default function AdminMenuPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center">Loading kitchen menu...</div>}>
      <AdminMenuInner />
    </Suspense>
  );
}
