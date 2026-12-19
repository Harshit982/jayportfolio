"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { scrollToSection, useSmoothScroll } from "@/lib/animations";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "journey", label: "Journey" },
  { id: "impact", label: "Impact" },
  { id: "ecosystem", label: "Technology" },
];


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

  // Close the phone menu with Escape, by scrolling, or when the screen gets wide.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && close();
    const start = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - start) > 40 && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setOpen(false);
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
          <a href="#home" onClick={go("home")} className="flex shrink-0 items-center gap-2.5 text-base font-bold sm:text-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/zensia-icon.png" alt="" width={256} height={256} className="h-8 w-8 rounded-[22%] shadow-[0_0_18px_rgba(45,212,191,0.35)] sm:h-9 sm:w-9" />
            Zensia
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

          {/* Menu button: the glowing orb (phones / tablets) */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative grid h-12 w-12 place-items-center rounded-full lg:hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              src="/images/menu-orb.png"
              alt=""
              width={256}
              height={256}
              draggable={false}
              animate={{ rotate: open ? 90 : 0, scale: open ? 1.12 : 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="h-12 w-12 select-none drop-shadow-[0_0_14px_rgba(99,102,241,0.55)]"
            />
          </button>
        </nav>
      </motion.header>

      {/* Mobile / tablet menu: a compact panel under the orb */}
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-offwhite/60 backdrop-blur-[2px] lg:hidden"
            />
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              initial={{ opacity: 0, scale: 0.85, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed right-4 top-[84px] z-50 w-60 origin-top-right rounded-2xl border border-white/10 bg-surface/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(45,212,191,0.12)] backdrop-blur-xl lg:hidden"
            >
              <ul>
                {links.map((l, i) => {
                  const on = active === l.id;
                  return (
                    <li key={l.id}>
                      <a
                        href={`#${l.id}`}
                        onClick={go(l.id)}
                        aria-current={on ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors active:bg-white/10 ${on ? "bg-teal/[0.14] text-teal" : "text-ink"}`}
                      >
                        <span className={`font-mono text-[10px] ${on ? "text-teal" : "text-slate-400"}`}>{String(i + 1).padStart(2, "0")}</span>
                        {l.label}
                        {on && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal shadow-[0_0_10px_2px_rgba(45,212,191,0.7)]" />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
