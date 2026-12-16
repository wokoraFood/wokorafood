"use client";

import type { PlateFilter } from "@/components/menu/DietToggle";

function TicketNotches({ tone }: { tone: "yellow" | "coral" }) {
  const fill = tone === "yellow" ? "#FFC50A" : "#FF6A45";
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 z-[1] h-7 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "#0E0E0E", boxShadow: `inset 0 0 0 1px ${fill}33` }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 top-1/2 z-[1] h-7 w-3.5 translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "#0E0E0E", boxShadow: `inset 0 0 0 1px ${fill}33` }}
      />
    </>
  );
}

function TicketStar() {
  return (
    <svg
      className="menu-ticket-star hidden h-9 w-9 shrink-0 sm:block"
      viewBox="0 0 40 40"
      aria-hidden
    >
      <path
        fill="#140C02"
        d="M20 2.5l4.2 11.3L36 14l-9 7.4L30.5 34 20 27.2 9.5 34l3.5-12.6L4 14l11.8-.2L20 2.5z"
      />
    </svg>
  );
}

export function MenuTicketButtons({
  active,
  onToggle,
}: {
  active: PlateFilter | null;
  onToggle: (next: PlateFilter) => void;
}) {
  return (
    <div id="menu-tickets" className="grid grid-cols-2 gap-2.5 sm:gap-3">
      <button
        type="button"
        aria-pressed={active === "combo"}
        onClick={() => onToggle("combo")}
        className={`menu-ticket menu-ticket--yellow relative flex h-[76px] items-center gap-3 overflow-hidden rounded-[20px] px-4 text-left text-[#140C02] sm:h-[92px] sm:px-5 ${
          active === "combo" ? "menu-ticket--active" : ""
        }`}
      >
        <TicketNotches tone="yellow" />
        <span className="menu-ticket-shine" aria-hidden />
        <span className="relative z-[2] min-w-0 flex-1">
          <span className="block font-display text-lg font-extrabold leading-none sm:text-xl">Combo</span>
          <span className="mt-1 block text-xs font-medium leading-snug opacity-80 sm:text-sm">
            Meals bundled together
          </span>
        </span>
        <TicketStar />
      </button>

      <button
        type="button"
        aria-pressed={active === "special"}
        onClick={() => onToggle("special")}
        className={`menu-ticket menu-ticket--coral relative flex h-[76px] items-center gap-3 overflow-hidden rounded-[20px] px-4 text-left text-[#140C02] sm:h-[92px] sm:px-5 ${
          active === "special" ? "menu-ticket--active" : ""
        }`}
      >
        <TicketNotches tone="coral" />
        <span className="menu-ticket-shine menu-ticket-shine--delay" aria-hidden />
        <span className="relative z-[2] min-w-0 flex-1">
          <span className="block font-display text-lg font-extrabold leading-none sm:text-xl">Special</span>
          <span className="mt-1 block text-xs font-medium leading-snug opacity-80 sm:text-sm">
            Chef&apos;s picks
          </span>
        </span>
        <TicketStar />
      </button>
    </div>
  );
}
