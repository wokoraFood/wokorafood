"use client";

type ChefAvatarProps = {
  onActivateCombo: () => void;
};

export function ChefAvatar({ onActivateCombo }: ChefAvatarProps) {
  return (
    <div className="pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-2 z-20 sm:bottom-5 sm:right-3 md:bottom-7 md:right-5">
      <button
        type="button"
        onClick={onActivateCombo}
        aria-label="Hungry? Try a Combo"
        className="menu-chef pointer-events-auto group relative flex items-end gap-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC50A]"
      >
        {/* Speech bubble — left of chef */}
        <span className="menu-chef-bubble relative mb-6 mr-[-6px] inline-flex max-w-[9.5rem] items-center rounded-2xl bg-[#F2F0EA] px-3 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:mb-8 sm:mr-[-8px] sm:max-w-none sm:rounded-[1.15rem] sm:px-4 sm:py-2.5">
          <span className="font-display text-[12px] font-bold leading-snug tracking-tight text-[#140C02] sm:text-[14px]">
            Hungry? Try a Combo!
          </span>
          <span
            aria-hidden
            className="absolute -right-1.5 bottom-3 h-3.5 w-3.5 rotate-45 rounded-[3px] bg-[#F2F0EA] sm:bottom-4"
          />
        </span>

        {/* Chef — no yellow background */}
        <span className="relative h-[88px] w-[88px] shrink-0 overflow-visible sm:h-[112px] sm:w-[112px] md:h-[124px] md:w-[124px]">
          <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]" aria-hidden>
            {/* Hat */}
            <ellipse cx="56" cy="34" rx="24" ry="12" fill="#F5F3EE" />
            <rect x="40" y="34" width="32" height="10" rx="3" fill="#F5F3EE" />
            <ellipse cx="56" cy="28" rx="8" ry="6.5" fill="#F5F3EE" />

            {/* Face */}
            <ellipse cx="56" cy="58" rx="18" ry="20" fill="#E8B89A" />

            {/* Eyes */}
            <g className="menu-chef-eyes" style={{ transformOrigin: "56px 56px" }}>
              <circle cx="49" cy="56" r="2.8" fill="#140C02" />
              <circle cx="63" cy="56" r="2.8" fill="#140C02" />
            </g>

            {/* Smile */}
            <path
              d="M48 66c3 4.2 13 4.2 16 0"
              fill="none"
              stroke="#140C02"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Jacket */}
            <path d="M34 86c5-11 14-16 22-16s17 5 22 16v18H34V86z" fill="#FF6A45" />
            <path d="M56 70v34" stroke="#140C02" strokeWidth="1.2" opacity="0.22" />

            {/* Fixed shoulder joint — keeps arm connected */}
            <circle cx="74" cy="82" r="6.5" fill="#E8B89A" />

            {/* Arm swings from shoulder (not wrist) */}
            <g className="menu-chef-wave">
              <line
                x1="74"
                y1="82"
                x2="92"
                y2="50"
                stroke="#E8B89A"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <ellipse cx="94" cy="44" rx="8" ry="9.5" fill="#E8B89A" />
              <path
                d="M90 36c0.8-3.5 2.4-5.5 4-6M95 35c0.4-3.6 1.8-5.8 3.5-6.4M99 38c1.2-3 2.8-4.6 4.4-4.8"
                fill="none"
                stroke="#E8B89A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </span>
      </button>
    </div>
  );
}
