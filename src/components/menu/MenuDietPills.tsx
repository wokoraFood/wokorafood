"use client";

import type { CoreDietPreference } from "@/components/menu/DietToggle";

const PILLS: { id: CoreDietPreference; label: string }[] = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "nonveg", label: "Non-veg" },
];

export function MenuDietPills({
  value,
  onChange,
}: {
  value: CoreDietPreference;
  onChange: (next: CoreDietPreference) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Diet filter"
      className="no-scrollbar flex h-11 min-w-0 items-stretch gap-1.5 overflow-x-auto"
    >
      {PILLS.map((pill) => {
        const active = value === pill.id;
        return (
          <button
            key={pill.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(pill.id)}
            className={`inline-flex h-11 shrink-0 items-center justify-center rounded-full border px-4 font-display text-sm font-semibold !transform-none transition-colors ${
              active
                ? pill.id === "veg"
                  ? "border-green-500 bg-green-500 text-[#140C02]"
                  : pill.id === "nonveg"
                    ? "border-[#FFC50A] bg-[#FFC50A] text-[#140C02]"
                    : "border-white bg-white text-[#140C02]"
                : "border-[#2C2C2C] bg-[#181818] text-[#F5F3EE] hover:border-[#FFC50A]/50"
            }`}
          >
            {pill.id === "veg" ? (
              <span className="mr-1.5 grid h-3.5 w-3.5 place-items-center rounded-[3px] border-2 border-current">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            ) : pill.id === "nonveg" ? (
              <span className="mr-1.5 grid h-3.5 w-3.5 place-items-center rounded-[3px] border-2 border-current">
                <span className="h-1.5 w-1.5 bg-current" />
              </span>
            ) : null}
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}
