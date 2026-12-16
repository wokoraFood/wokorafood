"use client";

import { Hero } from "@/components/home/Hero";
import { LazyReveal } from "@/components/ui/LazyReveal";

const loadCategoryStrip = () =>
  import("@/components/home/CategoryStrip").then((mod) => ({ default: mod.CategoryStrip }));
const loadAboutSection = () =>
  import("@/components/home/AboutSection").then((mod) => ({ default: mod.AboutSection }));
const loadHowItWorks = () =>
  import("@/components/home/HowItWorks").then((mod) => ({ default: mod.HowItWorks }));
const loadWhyWokora = () =>
  import("@/components/home/WhyWokora").then((mod) => ({ default: mod.WhyWokora }));
const loadChefGallery = () =>
  import("@/components/home/ChefGallery").then((mod) => ({ default: mod.ChefGallery }));
const loadTestimonials = () =>
  import("@/components/home/Testimonials").then((mod) => ({ default: mod.Testimonials }));
const loadLocationHours = () =>
  import("@/components/home/LocationHours").then((mod) => ({ default: mod.LocationHours }));
const loadCtaBanner = () =>
  import("@/components/home/CtaBanner").then((mod) => ({ default: mod.CtaBanner }));

export function HomeBody() {
  return (
    <div className="page-bottom">
      {/* Above the fold only — everything else waits for scroll */}
      <Hero />

      <LazyReveal minHeight={360} load={loadCategoryStrip} />
      <LazyReveal minHeight={340} load={loadAboutSection} />
      <LazyReveal minHeight={280} load={loadHowItWorks} />
      <LazyReveal minHeight={280} load={loadWhyWokora} />
      <LazyReveal minHeight={320} load={loadChefGallery} />
      <LazyReveal minHeight={240} load={loadTestimonials} />
      <LazyReveal minHeight={280} load={loadLocationHours} />
      <LazyReveal minHeight={200} load={loadCtaBanner} />
    </div>
  );
}
