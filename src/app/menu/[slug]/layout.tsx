import type { Metadata } from "next";
import { BRAND, CATEGORY_META } from "@/lib/constants";

type Props = { params: { slug: string }; children: React.ReactNode };

export function generateMetadata({ params }: Props): Metadata {
  const meta = CATEGORY_META.find((row) => row.slug === params.slug);
  const name =
    meta?.name ||
    params.slug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  const isParent = params.slug === "combo" || params.slug === "special";
  const description = isParent
    ? `${name} plate at ${BRAND.name}, ${BRAND.location}. Browse veg and non-veg dishes, customize, and order from the table.`
    : `${name} at ${BRAND.name}, ${BRAND.location}. Order veg or non-veg from the table.`;

  return {
    title: name,
    description,
    // Always point to the clean URL — ignores ?diet= / ?mark= duplicates in GSC.
    alternates: { canonical: `/menu/${params.slug}` },
    openGraph: {
      title: `${name} | ${BRAND.name}`,
      description,
      url: `/menu/${params.slug}`,
      ...(meta?.image ? { images: [{ url: meta.image, alt: name }] } : {}),
    },
  };
}

export default function MenuSlugLayout({ children }: Props) {
  return children;
}
