import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { CATEGORY_META } from "@/lib/constants";
import { DEFAULT_STORE_ID } from "@/lib/store";
import { CANONICAL_ORIGIN } from "@/lib/seo";

// Fresh category list every request so new kitchen plates appear automatically.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${CANONICAL_ORIGIN}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${CANONICAL_ORIGIN}/menu`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${CANONICAL_ORIGIN}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const slugSet = new Set<string>();

  // Always publish built-in plates (including Combo / Special).
  for (const row of CATEGORY_META) {
    slugSet.add(row.slug);
  }

  try {
    const categories = await prisma.category.findMany({
      where: {
        storeId: DEFAULT_STORE_ID,
        OR: [
          { items: { some: { isAvailable: true } } },
          { slug: { in: ["combo", "special"] } },
        ],
      },
      select: { slug: true },
      orderBy: { sortOrder: "asc" },
    });

    for (const category of categories) {
      slugSet.add(category.slug);
    }

    const categoryPages: MetadataRoute.Sitemap = [...slugSet].map((slug) => ({
      url: `${CANONICAL_ORIGIN}/menu/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: slug === "combo" || slug === "special" ? 0.85 : 0.8,
    }));

    return [...staticPages, ...categoryPages];
  } catch (error) {
    console.error("[sitemap] categories load failed", error);
    const fallback: MetadataRoute.Sitemap = [...slugSet].map((slug) => ({
      url: `${CANONICAL_ORIGIN}/menu/${slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: slug === "combo" || slug === "special" ? 0.85 : 0.8,
    }));
    return [...staticPages, ...fallback];
  }
}
