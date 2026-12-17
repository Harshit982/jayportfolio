"use client";

import { useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Hero = the standalone "portfolio" hero (intro animation + particle portrait),
 * served from /public/portfolio and shown full-screen in an iframe.
 * Edit the name / role in public/portfolio/index.html.
 *
 * Vertical reveal: the hero stays pinned (sticky) while the About section slides up over it
 * like a new page. As it gets covered, the hero shrinks a little and darkens.
 */

type HeroWindow = Window & { __heroCovered?: boolean; heroResume?: () => void };

export default function Hero() {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const covered = useRef(false);

  // 0 at the top of the page -> 1 once About has slid all the way over the hero (one screen of scrolling)
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (y) => {
    const h = typeof window === "undefined" ? 1 : window.innerHeight;
    return Math.min(1, Math.max(0, y / h));
  });
  const scale = useTransform(progress, [0, 1], [1, reduce ? 1 : 0.9]);
  const radius = useTransform(progress, [0, 1], [0, reduce ? 0 : 32]);
  const shade = useTransform(progress, [0, 1], [0, 0.75]);

  // Pause the hero's animation while it is completely hidden behind About
  useMotionValueEvent(progress, "change", (p) => {
    const now = p >= 0.995;
    if (now === covered.current) return;
    covered.current = now;
    try {
      const w = frameRef.current?.contentWindow as HeroWindow | null;
      if (!w) return;
      w.__heroCovered = now;
      if (!now) w.heroResume?.();
    } catch {
      /* ignore */
    }
  });

  return (
    <section id="home" className="sticky top-0 z-0 bg-offwhite pt-20">
      <div className="relative" style={{ height: "calc(100svh - 5rem)", minHeight: 480 }}>
        <motion.div style={{ scale, borderRadius: radius }} className="absolute inset-0 origin-top overflow-hidden will-change-transform">
          <iframe
            ref={frameRef}
            src="/portfolio/index.html"
            title="Portfolio hero"
            loading="eager"
            className="block h-full w-full border-0"
          />
          {/* Darkens the hero as the next page covers it */}
          <motion.div aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-offwhite" />
        </motion.div>
      </div>
    </section>
  );
}
