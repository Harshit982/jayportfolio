"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { scrollToSection, setScrollLocked, useSmoothScroll } from "@/lib/animations";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "journey", label: "Journey" },
  { id: "impact", label: "Impact" },
  { id: "ecosystem", label: "Technology" },
];

const SPARK = "M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z";

/** Which section is in the middle of the screen. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of [...ids, "contact"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export default function Navbar() {
  useSmoothScroll();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(links.map((l) => l.id));

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // Lock the page while the mobile menu is open; close it with Escape or when the screen gets wide.
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);
  useEffect(() => () => setScrollLocked(false), []);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    setScrollLocked(false);
    scrollToSection(id);
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className={`fixed inset-x-0 top-0 z-50 border-b bg-offwhite transition-colors duration-300 ${scrolled || open ? "border-teal-mist" : "border-transparent"}`}
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 transition-[height] duration-300 sm:px-6 ${scrolled ? "h-16" : "h-20"}`}
        >
          {/* Logo */}
          <a href="#home" onClick={go("home")} className="flex shrink-0 items-center gap-2 text-base font-bold sm:text-lg">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-offwhite sm:h-9 sm:w-9">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d={SPARK} /></svg>
            </span>
            Jayaprakash
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 text-sm font-medium lg:flex xl:gap-2">
            {links.map((l) => {
              const on = active === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={go(l.id)}
                    aria-current={on ? "page" : undefined}
                    className={`relative rounded-full px-3.5 py-2 transition-colors ${on ? "text-teal-deep" : "text-ink hover:text-teal"}`}
                  >
                    {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-teal-mist" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            {/* Contact (hidden on the smallest phones, where it lives in the menu) */}
            <a href="#contact" onClick={go("contact")} className="btn-dark hidden !px-5 !py-2.5 sm:inline-flex">
              Contact Me <span className="text-xs">↗</span>
            </a>

            {/* Hamburger */}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative grid h-11 w-11 place-items-center rounded-full border border-teal-mist bg-surface lg:hidden"
            >
              <span className="relative block h-3.5 w-5">
                <motion.span animate={open ? { top: 6, rotate: 45 } : { top: 0, rotate: 0 }} className="absolute left-0 block h-0.5 w-5 rounded bg-ink" />
                <motion.span animate={{ opacity: open ? 0 : 1 }} className="absolute left-0 top-1.5 block h-0.5 w-5 rounded bg-ink" />
                <motion.span animate={open ? { top: 6, rotate: -45 } : { top: 12, rotate: 0 }} className="absolute left-0 block h-0.5 w-5 rounded bg-ink" />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile / tablet menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)", transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] } }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease: [0.76, 0, 0.24, 1], delay: 0.1 } }}
            className="fixed inset-0 z-40 flex flex-col bg-offwhite px-6 pb-8 pt-28 lg:hidden"
          >
            <nav aria-label="Mobile" className="flex-1">
              <ul className="space-y-1">
                {links.map((l, i) => {
                  const on = active === l.id;
                  return (
                    <li key={l.id} className="overflow-hidden border-b border-teal-mist">
                      <motion.a
                        href={`#${l.id}`}
                        onClick={go(l.id)}
                        aria-current={on ? "page" : undefined}
                        initial={{ y: "100%" }}
                        animate={{ y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.2 + i * 0.05 } }}
                        exit={{ y: "100%", transition: { duration: 0.25 } }}
                        className={`flex items-center justify-between py-4 text-3xl font-semibold tracking-tight sm:text-4xl ${on ? "text-teal" : "text-ink"}`}
                      >
                        {l.label}
                        <span className={`text-sm font-medium ${on ? "text-teal" : "text-slate-400"}`}>{String(i + 1).padStart(2, "0")}</span>
                      </motion.a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.55 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="flex flex-wrap items-center justify-between gap-4 pt-8"
            >
              <a href="#contact" onClick={go("contact")} className="btn-dark">
                Contact Me <span className="text-xs">↗</span>
              </a>
              <p className="text-xs text-slate-500">Technology &amp; Engineering Leader</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
