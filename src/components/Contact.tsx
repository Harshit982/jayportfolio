"use client";

import { motion, type Variants } from "framer-motion";
import { Parallax, revealWord, viewport } from "@/lib/animations";

// Where the "Contact Zensia" button goes.
const ZENSIA_URL = "https://zensia.si";

const easeOut = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeOut, delay } },
});
const lineGrow = (origin: number): Variants => ({
  hidden: { scaleX: 0, originX: origin },
  show: { scaleX: 1, originX: origin, transition: { duration: 1, ease: easeOut } },
});
const trackIn: Variants = {
  hidden: { opacity: 0, letterSpacing: "0.9em" },
  show: { opacity: 1, letterSpacing: "0.45em", transition: { duration: 1.1, ease: easeOut } },
};
const writeOn: Variants = {
  hidden: { clipPath: "inset(-40% 105% -40% -10%)" },
  show: { clipPath: "inset(-40% -10% -40% -10%)", transition: { duration: 1.8, ease: "easeInOut", delay: 1.5 } },
};
const draw = (delay: number, duration = 2.2): Variants => ({
  hidden: { strokeDashoffset: 2400 },
  show: { strokeDashoffset: 0, transition: { duration, ease: easeOut, delay } },
});

const heading: [string, boolean][][] = [
  [["The", false], ["Future", false], ["Is", false], ["Not", false], ["Something", false], ["We", false], ["Wait", false], ["For.", false]],
  [["It's", false], ["Something", false], ["We", false], ["Architect.", true]],
];

/* Silk background: soft folds with thin teal edges (palette colours only). */
function Silk() {
  return (
    <svg aria-hidden viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="silk-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2A42" />
          <stop offset="55%" stopColor="#131D33" />
          <stop offset="100%" stopColor="#0A0F1E" />
        </linearGradient>
        <linearGradient id="silk-b" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#1B2A42" />
          <stop offset="60%" stopColor="#131D33" />
          <stop offset="100%" stopColor="#0A0F1E" />
        </linearGradient>
        <filter id="silk-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      {/* Soft folds */}
      <motion.g animate={{ y: [0, -14, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}>
        <path d="M0 0 H230 C180 70 110 125 0 200 Z" fill="url(#silk-a)" />
        <path d="M0 0 H140 C110 48 65 85 0 125 Z" fill="#131D33" filter="url(#silk-soft)" />
        <path d="M1280 0 C1370 110 1480 190 1600 220 V0 Z" fill="url(#silk-b)" />
      </motion.g>
      <motion.g animate={{ y: [0, 12, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}>
        <path d="M1600 900 H1240 C1350 850 1450 790 1510 720 C1555 668 1585 610 1600 570 Z" fill="url(#silk-b)" />
        <path d="M0 740 C90 770 150 830 180 900 H0 Z" fill="url(#silk-a)" />
        <path d="M200 900 C480 760 760 700 1100 760 C1300 795 1450 860 1520 900 Z" fill="#131D33" filter="url(#silk-soft)" />
      </motion.g>

      {/* Thin teal edges that draw in */}
      <g fill="none" strokeLinecap="round" strokeDasharray="2400">
        <motion.path variants={draw(0.2)} d="M230 0 C180 70 110 125 0 200" stroke="#2DD4BF" strokeWidth="1.6" />
        <motion.path variants={draw(0.35)} d="M140 0 C110 48 65 85 0 125" stroke="#1B2A42" strokeWidth="1.2" />
        <motion.path variants={draw(0.5)} d="M1280 0 C1370 110 1480 190 1600 220" stroke="#2DD4BF" strokeWidth="1.4" />
        <motion.path variants={draw(0.4)} d="M1240 900 C1350 850 1450 790 1510 720 C1555 668 1585 610 1600 570" stroke="#2DD4BF" strokeWidth="1.6" />
        <motion.path variants={draw(0.6)} d="M0 740 C90 770 150 830 180 900" stroke="#14B8A6" strokeWidth="1.2" />
        <motion.path variants={draw(0.75)} d="M0 805 C55 822 95 860 112 900" stroke="#1B2A42" strokeWidth="1" />
      </g>
    </svg>
  );
}

/* ---------- Contact Zensia ---------- */

function ContactZensia() {
  return (
    <div className="w-full rounded-3xl border border-teal-mist bg-surface p-8 text-center sm:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/zensia-icon.png" alt="" width={256} height={256} className="mx-auto h-16 w-16 rounded-[22%] shadow-[0_0_30px_rgba(45,212,191,0.35)]" />
      <p className="mt-5 font-serif text-2xl font-bold">Let&apos;s talk with Zensia</p>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
        Reach the Zensia team to discuss your idea, challenge or opportunity.
      </p>
      {/* soft mint glow under the button */}
      <div className="relative mt-7 inline-block">
        <span aria-hidden className="pointer-events-none absolute inset-x-4 -bottom-3 h-8 rounded-full bg-teal/25 blur-2xl" />
        <a
          href={ZENSIA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-btn group relative inline-flex items-center gap-4 rounded-full py-1.5 pl-7 pr-1.5 text-sm font-semibold text-white"
        >
          <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">Contact Zensia</span>
          <span className="glass-orb grid h-10 w-10 place-items-center rounded-full text-offwhite transition-transform duration-300 group-hover:translate-x-0.5">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>
      </div>
    </div>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden border-t border-teal-mist bg-offwhite">
      <motion.div initial="hidden" whileInView="show" viewport={viewport} className="relative">
        <Silk />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-24 lg:grid-cols-[1.05fr_1fr]">
          {/* Left: message */}
          <Parallax speed={20}>
            <div className="flex items-center gap-4">
              <motion.span variants={trackIn} className="text-xs font-medium uppercase text-ink">
                Let&apos;s Connect
              </motion.span>
              <motion.span variants={lineGrow(0)} className="h-px w-24 bg-teal" />
            </div>

            <h2 className="mt-5 font-serif text-4xl font-bold leading-[1.12] lg:text-[44px]">
              <span className="sr-only">The Future Is Not Something We Wait For. It&apos;s Something We Architect.</span>
              {heading.map((line, li) => (
                <span key={li} aria-hidden className="block">
                  {line.map(([w, accent], wi) => (
                    <span key={wi}>
                      <span className="inline-block overflow-hidden pb-[0.14em] align-top">
                        <motion.span
                          variants={revealWord}
                          custom={0.2 + li * 0.45 + wi * 0.06}
                          className={`inline-block ${accent ? "-mb-[0.2em] bg-gradient-to-r from-white to-slate-400 bg-clip-text pb-[0.2em] text-transparent" : ""}`}
                        >
                          {w}
                        </motion.span>
                      </span>
                      {wi < line.length - 1 && " "}
                    </span>
                  ))}
                </span>
              ))}
            </h2>

            <div className="mt-5 space-y-2 text-sm leading-relaxed text-slate-500">
              <motion.p variants={rise(0.9)}>
                Technology will continue to evolve. New paradigms will emerge. Intelligent systems will redefine how enterprises operate.
              </motion.p>
              <motion.p variants={rise(1)}>
                The opportunity lies in understanding these changes and turning them into meaningful, responsible, and scalable solutions.
              </motion.p>
              <motion.p variants={rise(1.1)}>
                I remain focused on exploring what comes next in enterprise engineering, intelligent architecture, and AI-driven transformation.
              </motion.p>
            </div>

            <motion.p variants={rise(1.3)} className="mt-6 text-sm text-slate-500">
              Let&apos;s exchange ideas. Let&apos;s challenge possibilities.
            </motion.p>
            <motion.p variants={writeOn} className="mt-3 font-script text-4xl leading-tight text-ink sm:text-5xl">
              Let&apos;s build what comes next.
            </motion.p>
            <svg viewBox="0 0 400 24" className="h-4 w-60 text-teal-deep" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <motion.path variants={draw(2.6, 1.2)} strokeDasharray="2400" d="M6 18C110 4 290 4 394 16" />
            </svg>

            <motion.div variants={rise(1.5)} className="mt-5">
              <p className="font-serif text-xl font-bold">Jayaprakash Mahankali</p>
              <p className="mt-0.5 text-xs text-slate-500">Technology &amp; Engineering Leader | Enterprise Architect | Enterprise AI &amp; Agentic AI</p>
            </motion.div>
          </Parallax>

          {/* Right: contact Zensia */}
          <motion.div variants={rise(1.1)}>
            <ContactZensia />
          </motion.div>
        </div>

        <p className="relative border-t border-teal-mist py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Jayaprakash Mahankali. All rights reserved.
        </p>
      </motion.div>
    </section>
  );
}
