import { prisma } from "@/lib/prisma";
import { cacheDel, menuCacheKey } from "@/lib/cache/menu";
import { CATEGORY_META } from "@/lib/constants";

const PLATES = [
  { name: "Combo", slug: "combo", sortOrder: 10 },
  { name: "Special", slug: "special", sortOrder: 11 },
] as const;

function plateImage(slug: string) {
  return CATEGORY_META.find((row) => row.slug === slug)?.image || null;
}

/** Ensures Combo / Special kitchen plates exist (safe under concurrent requests). */
export async function ensurePlateCategories(storeId: string) {
  let touched = false;
  for (const plate of PLATES) {
    const image = plateImage(plate.slug);
    const existing = await prisma.category.findUnique({
      where: { storeId_slug: { storeId, slug: plate.slug } },
      select: { id: true, iconUrl: true },
    });

    if (!existing) {
      try {
        await prisma.category.create({
          data: {
            storeId,
            name: plate.name,
            slug: plate.slug,
            sortOrder: plate.sortOrder,
            iconUrl: image,
          },
        });
        touched = true;
      } catch (error) {
        // Concurrent ensure — unique race is fine.
        const code =
          error && typeof error === "object" && "code" in error
            ? String((error as { code: string }).code)
            : "";
        if (code !== "P2002") throw error;
      }
      continue;
    }

    // Backfill empty / stale plate art so cards never show blank.
    const stale =
      !existing.iconUrl ||
      existing.iconUrl.endsWith("/combo.jpg") ||
      existing.iconUrl.endsWith("/special.jpg");
    if (stale && image && existing.iconUrl !== image) {
      await prisma.category.update({
        where: { id: existing.id },
        data: { iconUrl: image },
      });
      touched = true;
    }
  }
  if (touched) await cacheDel(menuCacheKey(storeId));
}
