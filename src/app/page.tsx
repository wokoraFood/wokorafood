import type { Metadata } from "next";
import { HomeBody } from "@/components/home/HomeBody";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeBody />;
}
