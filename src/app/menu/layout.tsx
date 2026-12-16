import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Menu",
  description: `${BRAND.name} full menu in ${BRAND.location} — burgers, momos, noodles, wraps, combos, specials, and more. Filter veg or non-veg and order online.`,
  alternates: { canonical: "/menu" },
  openGraph: {
    title: `Menu | ${BRAND.name}`,
    description: `Browse every plate at ${BRAND.name} — including Combo and Special parent plates.`,
    url: "/menu",
  },
};

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
