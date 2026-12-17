"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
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

  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(links.map((l) => l.id));

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className={`fixed inset-x-0 top-0 z-50 border-b bg-offwhite transition-colors duration-300 ${scrolled ? "border-teal-mist" : "border-transparent"}`}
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

          {/* ZENSIA logo (phones / tablets) */}
          <a href="#home" onClick={go("home")} aria-label="Zensia" className="flex items-center rounded-full bg-white px-3 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.35)] lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/zensia-logo.png" alt="Zensia" width={900} height={164} className="h-5 w-auto sm:h-6" />
          </a>
        </nav>
      </motion.header>
    </>
  );
}
