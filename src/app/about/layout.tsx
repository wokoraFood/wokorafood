import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: `About ${BRAND.name}`,
  description: `${BRAND.name} is the night cafe in ${BRAND.location} — momos, noodles, burgers, combos, and kitchen specials. Order from the table. We serve the wok to you.`,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About ${BRAND.name}`,
    description: `Our story at ${BRAND.location} — Good Food. Better Mood.`,
    url: "/about",
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
