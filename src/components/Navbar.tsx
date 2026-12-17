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

      {/* Mobile / tablet menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease: [0.76, 0, 0.24, 1], delay: 0.1 } }}
            className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-offwhite px-6 pb-8 pt-24 lg:hidden"
          >
            {/* Atmosphere: mint + violet glows and a faint dot grid */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-teal/25 blur-3xl" />
              <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#6D4AFF]/25 blur-3xl" />
              <div className="absolute right-[-20%] top-[28%] h-64 w-64 rounded-full bg-[#2563EB]/15 blur-3xl" />
              <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(148,163,184,0.35)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(75%_60%_at_50%_45%,#000,transparent)]" />
            </div>

            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="relative text-[10px] font-semibold uppercase tracking-[0.32em] text-teal"
            >
              Menu
            </motion.p>

            <nav aria-label="Mobile" className="relative mt-5 flex-1">
              <ul>
                {links.map((l, i) => {
                  const on = active === l.id;
                  return (
                    <li key={l.id} className="overflow-hidden">
                      <motion.a
                        href={`#${l.id}`}
                        onClick={go(l.id)}
                        aria-current={on ? "page" : undefined}
                        initial={{ y: "110%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.22 + i * 0.06 } }}
                        exit={{ y: "110%", opacity: 0, transition: { duration: 0.25 } }}
                        className={`group relative flex items-center gap-4 rounded-2xl px-3 py-3.5 transition-colors active:bg-white/5 ${on ? "bg-gradient-to-r from-teal/[0.14] via-teal/[0.05] to-transparent" : ""}`}
                      >
                        <span
                          className={`font-mono text-[11px] tabular-nums transition-colors ${on ? "text-teal" : "text-slate-400"}`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-[2rem] font-semibold leading-none tracking-tight sm:text-4xl ${on ? "bg-gradient-to-r from-teal to-white bg-clip-text text-transparent" : "text-ink/90"}`}
                        >
                          {l.label}
                        </span>
                        <span className="ml-auto flex items-center">
                          {on ? (
                            <span className="h-2 w-2 rounded-full bg-teal shadow-[0_0_14px_3px_rgba(45,212,191,0.7)]" />
                          ) : (
                            <svg viewBox="0 0 24 24" className="h-4 w-4 -translate-x-1 text-slate-400 opacity-0 transition group-active:translate-x-0 group-active:opacity-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12h14M13 6l6 6-6 6" />
                            </svg>
                          )}
                        </span>
                      </motion.a>
                      <span aria-hidden className="mx-3 block h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/zensia-icon.png" alt="" width={256} height={256} className="h-11 w-11 rounded-[22%] shadow-[0_0_20px_rgba(45,212,191,0.35)]" />
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">Jayaprakash Mahankali</p>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">Zensia Advisory Council Member</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
