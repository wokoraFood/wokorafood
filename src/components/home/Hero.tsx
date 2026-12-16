"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/constants";

export function Hero() {
  return (
    <section className="dark-band relative isolate min-h-[78svh] overflow-hidden sm:min-h-[85svh] lg:min-h-[92vh]">
      <Image
        src="https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=1280"
        alt="Wokora Foods cafe night"
        fill
        priority
        quality={65}
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-brand-yellow/30 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-brand-gold/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-center page-pad py-14 xs:py-16 sm:min-h-[85svh] sm:py-24 lg:min-h-[92vh]">
        <p className="home-hero-in font-wall text-xl text-brand-gold sm:text-3xl lg:text-4xl">
          {BRAND.subTagline}
        </p>
        <h1 className="home-hero-in home-hero-in-d1 mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[0.95] text-white neon-red sm:text-5xl lg:text-7xl">
          {BRAND.tagline}
        </h1>
        <p className="home-hero-in home-hero-in-d2 mt-5 max-w-xl text-base text-white/80 sm:mt-6 sm:text-lg">
          Every table has its own rhythm — clinking glasses, sizzling woks, nights that stretch past midnight.
        </p>
        <div className="home-hero-in home-hero-in-d3 mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap">
          <Link href="/menu" className="btn-glow px-7 py-3 text-center">
            View Menu
          </Link>
          <Link
            href="/account"
            className="rounded-full border border-white/40 px-7 py-3 text-center font-display font-semibold text-white hover:border-brand-gold"
          >
            Order Now
          </Link>
          <Link
            href="/about"
            className="rounded-full border border-white/40 px-7 py-3 text-center font-display font-semibold text-white hover:border-brand-gold"
          >
            Our story
          </Link>
        </div>
      </div>
    </section>
  );
}
