"use client";

import { Leaf, Sparkles, UtensilsCrossed } from "lucide-react";
import { VegMarkSwitch } from "@/components/menu/VegMarkSwitch";

export type CoreDietPreference = "all" | "veg" | "nonveg";
export type PlateFilter = "combo" | "special";
export type DietPreference = CoreDietPreference | PlateFilter;

export function isPlateFilter(value: DietPreference): value is PlateFilter {
  return value === "combo" || value === "special";
}

export function DietToggle({
  value,
  onChange,
  plateMark = true,
  onPlateMarkChange,
  showPlates = true,
}: {
  value: DietPreference;
  onChange: (value: DietPreference) => void;
  plateMark?: boolean;
  onPlateMarkChange?: (next: boolean) => void;
  showPlates?: boolean;
}) {
  const plateOn = isPlateFilter(value);
  const showMark = showPlates && plateOn && onPlateMarkChange;

  const pickPlate = (next: PlateFilter) => {
    onChange(value === next ? "all" : next);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      {showPlates ? (
        <div
          role="group"
          aria-label="Combo or Special"
          className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-2xl border border-brand-yellow/50 bg-brand-yellow/10 p-1.5"
        >
          <button
            type="button"
            aria-pressed={value === "combo"}
            onClick={() => pickPlate("combo")}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 font-display text-sm font-bold !transform-none ${
              value === "combo"
                ? "bg-brand-yellow text-brand-black"
                : "bg-brand-black/50 text-brand-yellow hover:bg-brand-yellow/15"
            }`}
          >
            <UtensilsCrossed className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            Combo
          </button>
          <button
            type="button"
            aria-pressed={value === "special"}
            onClick={() => pickPlate("special")}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 font-display text-sm font-bold !transform-none ${
              value === "special"
                ? "bg-brand-yellow text-brand-black"
                : "bg-brand-black/50 text-brand-yellow hover:bg-brand-yellow/15"
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            Special
          </button>
        </div>
      ) : null}

      {/* Combo/Special: only veg mark — hide diet row so yellow glow can't wash Non-veg */}
      {showMark ? (
        <VegMarkSwitch checked={plateMark} onChange={onPlateMarkChange} className="w-full" />
      ) : (
        <div
          role="group"
          aria-label="Diet preference"
          className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-1.5"
        >
          <button
            type="button"
            aria-pressed={value === "veg"}
            onClick={() => onChange("veg")}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 font-display text-xs font-bold !transform-none sm:text-sm ${
              value === "veg"
                ? "bg-green-500 text-brand-black"
                : "text-white hover:bg-white/10"
            }`}
          >
            <span className="grid h-3.5 w-3.5 place-items-center rounded-[3px] border-2 border-current">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            Veg
          </button>
          <button
            type="button"
            aria-pressed={value === "nonveg"}
            onClick={() => onChange("nonveg")}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 font-display text-xs font-bold !transform-none sm:text-sm ${
              value === "nonveg"
                ? "bg-brand-yellow text-brand-black"
                : "text-white hover:bg-white/10"
            }`}
          >
            <span className="grid h-3.5 w-3.5 place-items-center rounded-[3px] border-2 border-current">
              <span className="h-1.5 w-1.5 bg-current" />
            </span>
            Non-veg
          </button>
          <button
            type="button"
            aria-pressed={value === "all"}
            onClick={() => onChange("all")}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 font-display text-xs font-bold !transform-none sm:text-sm ${
              value === "all" ? "bg-white text-brand-black" : "text-white hover:bg-white/10"
            }`}
          >
            <Leaf className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
            Both
          </button>
        </div>
      )}
    </div>
  );
}
