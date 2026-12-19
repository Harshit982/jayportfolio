import { createElement, useEffect, useRef, type ReactNode, type RefObject } from "react";
import Lenis from "lenis";
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionStyle, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease, delay: i * 0.1 },
  }),
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, ease } },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

export const viewport = { once: true, margin: "-80px" } as const;

/**
 * Site-wide smooth scrolling (Lenis). Wheel steps are eased into one continuous glide,
 * so every scroll-linked animation moves smoothly too. Respects prefers-reduced-motion.
 */
let lenisInstance: Lenis | null = null;

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      autoRaf: true,
      // No `anchors` here: in-page links go through scrollToSection(). With both, "Home" ended up in About,
      // because #home is a pinned (sticky) section and its measured position moves with the scroll.
    });
    lenisInstance = lenis;
    return () => {
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);
}

/** Glide the page to a vertical position (through Lenis when it is running). */
export function smoothScrollTo(y: number) {
  if (lenisInstance) lenisInstance.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/** Glide to a section by id, landing just below the fixed navbar. */
export function scrollToSection(id: string, navOffset = 72) {
  const el = document.getElementById(id);
  if (!el) return;
  smoothScrollTo(id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY - navOffset);
}

/** Freeze or release page scrolling (used while the mobile menu is open). */
export function setScrollLocked(locked: boolean) {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export type CountUp = { to: number; prefix?: string; suffix?: string; decimals?: number; duration?: number };

export const formatCount = (v: number, c: CountUp) => `${c.prefix ?? ""}${v.toFixed(c.decimals ?? 0)}${c.suffix ?? ""}`;

/** Counts a number up from 0 the first time the element scrolls into view. */
export function useCountUp(ref: RefObject<HTMLElement | null>, c: CountUp) {
  const inView = useInView(ref, { once: true, margin: "-60px" });
  useEffect(() => {
    const el = ref.current;
    if (!inView || !el) return;
    const a = animate(0, c.to, {
      duration: c.duration ?? 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = formatCount(v, c)),
    });
    return () => a.stop();
  }, [inView, ref, c]);
}

/** Masked word reveal: the word rises from behind its line. custom = delay in seconds. */
export const revealWord: Variants = {
  hidden: { y: "115%", rotate: 5 },
  show: (delay: number = 0) => ({ y: "0%", rotate: 0, transition: { duration: 0.9, ease, delay } }),
};

/**
 * Scroll parallax for an element: returns a y offset that runs from +distance (entering at the bottom
 * of the screen) to -distance (leaving at the top). Positive = moves faster than the page (foreground),
 * negative = slower (background). Smoothed by Lenis; off when the user prefers reduced motion.
 */
export function useParallax(ref: RefObject<HTMLElement | null>, distance = 40) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const reduce = useReducedMotion();
  return useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [distance, -distance]);
}

/** Wrapper that applies useParallax to its children. */
export function Parallax({ speed = 40, className, style, children }: { speed?: number; className?: string; style?: MotionStyle; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const y = useParallax(ref, speed);
  return createElement(motion.div, { ref, style: { ...style, y }, className: `will-change-transform ${className ?? ""}` }, children);
}
