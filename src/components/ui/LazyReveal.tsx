"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

type LoadResult = { default: ComponentType };

type LazyRevealProps = {
  minHeight?: number;
  className?: string;
  children?: ReactNode;
  /** Import only when the section scrolls into view */
  load?: () => Promise<LoadResult>;
};

export function LazyReveal({
  children,
  load,
  minHeight = 280,
  className = "",
}: LazyRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [Comp, setComp] = useState<ComponentType | null>(null);
  const [ready, setReady] = useState(false);
  const reduceMotion = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let near = false;
    let scrolled = window.scrollY > 12;
    let done = false;

    const activate = () => {
      if (done || !near || !scrolled) return;
      done = true;
      setVisible(true);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("wheel", onScroll);
    };

    const onScroll = () => {
      if (window.scrollY <= 8 && !scrolled) return;
      scrolled = true;
      activate();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near = true;
        activate();
      },
      { root: null, rootMargin: "80px 0px", threshold: 0.06 }
    );

    io.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("wheel", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("wheel", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    if (!load) {
      setReady(true);
      return;
    }

    let cancelled = false;
    load()
      .then((mod) => {
        if (cancelled) return;
        setComp(() => mod.default);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [visible, load]);

  return (
    <div ref={ref} className={className} style={ready ? undefined : { minHeight }}>
      {ready ? (
        <div className={reduceMotion.current ? undefined : "home-reveal"}>
          {Comp ? <Comp /> : children}
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-hidden>
          <div className="h-3 w-28 animate-pulse rounded-full bg-brand-gold/20" />
          <div className="mt-3 h-8 w-52 animate-pulse rounded-full bg-white/10" />
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className="h-36 animate-pulse rounded-2xl bg-white/[0.07] sm:h-48" />
            <div className="h-36 animate-pulse rounded-2xl bg-white/[0.07] sm:h-48" />
            <div className="hidden h-48 animate-pulse rounded-2xl bg-white/[0.07] md:block" />
          </div>
        </div>
      )}
    </div>
  );
}
