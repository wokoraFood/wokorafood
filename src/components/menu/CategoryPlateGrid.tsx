"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatINR } from "@/lib/constants";
import type { MenuPlate } from "@/lib/menuView";

export function CategoryPlateGrid({
  plates,
  hrefFor,
  children,
}: {
  plates: MenuPlate[];
  hrefFor: (slug: string) => string;
  children?: ReactNode;
}) {
  return (
    <div className="menu-dish-grid mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
      {plates.map(({ category, featured, count, fromPrice, image }, index) => (
        <Link
          key={category.slug}
          id={category.slug}
          href={hrefFor(category.slug)}
          style={{ animationDelay: `${Math.min(index, 12) * 80}ms` }}
          className="menu-dish-card group flex overflow-hidden rounded-[20px] border border-[#2C2C2C] bg-[#181818] sm:flex-col"
        >
          <div className="relative h-[112px] w-[112px] shrink-0 overflow-hidden bg-[#2C2C2C]/40 sm:h-[200px] sm:w-full lg:h-[190px]">
            {image ? (
              <Image
                src={image}
                alt={category.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 112px, (max-width: 1024px) 50vw, 33vw"
                className="menu-dish-image object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center px-2 text-center text-xs text-[#A8A59E]">
                No photo
              </div>
            )}
            {count > 0 ? (
              <span
                className={`absolute left-2 top-2 h-3 w-3 ring-2 ring-white sm:left-3 sm:top-3 ${
                  featured.isVeg ? "rounded-full bg-green-500" : "bg-red-500"
                }`}
                title={featured.isVeg ? "Vegetarian" : "Non-vegetarian"}
              />
            ) : null}
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3 pr-4 sm:gap-2 sm:p-4">
            <h2 className="min-w-0 font-wall text-[1.35rem] font-normal uppercase leading-[1.05] tracking-[0.04em] text-[#F5F3EE] line-clamp-2 sm:text-[1.7rem]">
              {category.name}
            </h2>
            {count > 0 && fromPrice > 0 ? (
              <p className="font-display text-sm font-semibold text-[#FFC50A]">
                from {formatINR(fromPrice)}
              </p>
            ) : null}
            <p className="menu-dish-copy line-clamp-3 font-menu text-[13px] font-semibold leading-snug tracking-[0.01em] text-[#EDEAE3] sm:line-clamp-2 sm:text-[15px] sm:leading-relaxed">
              {count === 0
                ? featured.description
                : `${count} ${count === 1 ? "dish" : "dishes"}. ${featured.description}`}
            </p>
            <span className="mt-1 hidden w-full items-center justify-center rounded-full bg-[#FFC50A] px-4 py-2.5 font-display text-sm font-semibold text-[#140C02] sm:inline-flex">
              Open {category.name}
            </span>
          </div>
        </Link>
      ))}
      {children}
    </div>
  );
}
