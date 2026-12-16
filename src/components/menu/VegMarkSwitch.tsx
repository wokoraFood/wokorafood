"use client";

/** Clicked / on = Veg. Unclicked / off = Non-veg. */
export function VegMarkSwitch({
  checked,
  onChange,
  className = "",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={checked ? "Vegetarian" : "Non-vegetarian"}
      onClick={() => onChange(!checked)}
      className={`inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition sm:w-auto sm:min-w-[14rem] ${
        checked
          ? "border-green-400 bg-green-500/15"
          : "border-red-500/70 bg-red-500/10"
      } ${className}`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`grid h-4 w-4 place-items-center rounded-[3px] border ${
            checked ? "border-green-500" : "border-red-500"
          }`}
        >
          <span className={`h-2 w-2 ${checked ? "rounded-full bg-green-500" : "bg-red-500"}`} />
        </span>
        <span className="font-display text-sm font-semibold">{checked ? "Veg" : "Non-veg"}</span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-green-500" : "bg-white/20"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "left-[1.35rem]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
