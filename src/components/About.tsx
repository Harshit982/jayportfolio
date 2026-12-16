"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { Parallax, fadeUp, formatCount, revealWord, stagger, useCountUp, viewport, type CountUp } from "@/lib/animations";

/* ---------- Reveal animations ---------- */

const SPARKLE = "M12 1c.6 6.4 4.6 10.4 11 11-6.4.6-10.4 4.6-11 11-.6-6.4-4.6-10.4-11-11 6.4-.6 10.4-4.6 11-11z";
const PANELS = 4;
const SWOOSH_LEN = 290;
const easeOut = [0.22, 1, 0.36, 1] as const;
const easeInOut = [0.76, 0, 0.24, 1] as const;

// Image: four panels split away (alternating up / down) while the image settles from a zoom.
const panel: Variants = {
  hidden: { y: "0%" },
  show: (i: number) => ({ y: i % 2 ? "101%" : "-101%", transition: { duration: 1.1, ease: easeInOut, delay: 0.15 + i * 0.09 } }),
};
const imageSettle: Variants = {
  hidden: { scale: 1.3 },
  show: { scale: 1, transition: { duration: 1.8, ease: easeOut, delay: 0.15 } },
};
const archOutline: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: easeOut, delay: 0.5 } },
};
const sparkleIn: Variants = {
  hidden: { scale: 0, rotate: -120 },
  show: { scale: 1, rotate: 0, transition: { duration: 0.8, ease: easeOut, delay: 0.9 } },
};

// Text
const lineGrow: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: easeOut } },
};
const trackIn: Variants = {
  hidden: { opacity: 0, letterSpacing: "0.9em" },
  show: { opacity: 1, letterSpacing: "0.35em", transition: { duration: 1, ease: easeOut, delay: 0.1 } },
};
const drawSwoosh: Variants = {
  hidden: { strokeDashoffset: SWOOSH_LEN },
  show: { strokeDashoffset: 0, transition: { duration: 0.9, ease: easeOut, delay: 0.9 } },
};
const riseIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeOut, delay: 1.3 } },
};
const writeOn: Variants = {
  hidden: { clipPath: "inset(-40% 105% -40% -10%)" },
  show: { clipPath: "inset(-40% -10% -40% -10%)", transition: { duration: 1.6, ease: "easeInOut", delay: 0.4 } },
};

/** Splits text into words that each rise from behind a mask, one after another. */
function SplitWords({ text, delay = 0, step = 0.06, className = "", wordClass = "" }: { text: string; delay?: number; step?: number; className?: string; wordClass?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="-mb-[0.12em] inline-block overflow-hidden pb-[0.24em] align-top">
            <motion.span variants={revealWord} custom={delay + i * step} className={`inline-block ${wordClass}`}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </span>
  );
}

function Counter({ c }: { c: CountUp }) {
  const ref = useRef<HTMLElement>(null);
  useCountUp(ref, c);
  return (
    <dt ref={ref} className="text-3xl font-bold tabular-nums">
      {formatCount(0, c)}
    </dt>
  );
}

const icon = "h-6 w-6 text-teal-deep";
const stats = [
  {
    count: { to: 250, suffix: "+" },
    v: "Successful Projects",
    i: <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>,
  },
  {
    count: { to: 25, suffix: "+" },
    v: "Industry Covered",
    i: <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>,
  },
  {
    count: { to: 150, suffix: "+" },
    v: "Happy Customers",
    i: <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5v.5M15 9.5v.5" /></svg>,
  },
  {
    count: { to: 16, suffix: "+" },
    v: "Years of Experience",
    i: <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8" /></svg>,
  },
];

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-offwhite">
      <div className="mx-auto max-w-6xl px-6 pt-24">
        <div className="grid items-end gap-10 md:grid-cols-[0.9fr_1.1fr]">
          {/* Arch portrait: split-panel reveal */}
          <Parallax speed={-45} className="w-full">
          <motion.div initial="hidden" whileInView="show" viewport={viewport} className="relative mx-auto h-[460px] w-full max-w-[400px] md:h-[520px]">
            <motion.div variants={archOutline} className="absolute inset-x-0 bottom-0 top-0 rounded-t-[200px] border border-teal" />
            <motion.svg variants={sparkleIn} viewBox="0 0 24 24" className="absolute -left-4 top-1/3 z-10 h-7 w-7 text-teal" fill="currentColor"><path d={SPARKLE} /></motion.svg>
            <div className="absolute inset-x-5 bottom-0 top-5 overflow-hidden rounded-t-[180px] bg-teal-mist">
              <motion.div variants={imageSettle} className="absolute inset-0">
                <Image src="/images/avatar.svg" alt="Portrait of Jayaprakash" fill className="object-contain object-bottom" />
              </motion.div>
              <div className="absolute inset-0 flex">
                {Array.from({ length: PANELS }, (_, i) => (
                  <motion.div key={i} custom={i} variants={panel} className={`-mr-px h-full flex-1 ${i % 2 ? "bg-teal-deep" : "bg-teal"}`} />
                ))}
              </div>
            </div>
          </motion.div>
          </Parallax>

          {/* Copy: masked text reveal */}
          <Parallax speed={30}>
          <motion.div initial="hidden" whileInView="show" viewport={viewport} className="pb-16 md:pb-24">
            <div className="flex items-center gap-4 text-teal">
              <motion.span variants={lineGrow} style={{ originX: 1 }} className="h-px flex-1 bg-teal" />
              <motion.svg variants={sparkleIn} viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d={SPARKLE} /></motion.svg>
              <motion.span variants={trackIn} className="text-sm font-medium uppercase text-ink">About Me</motion.span>
              <motion.span variants={lineGrow} style={{ originX: 0 }} className="h-px flex-1 bg-teal" />
            </div>

            <h2 className="mt-8 font-serif text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
              <SplitWords text="Who is" delay={0.25} step={0.09} />
              <SplitWords text="Jayaprakash?" delay={0.45} className="block" wordClass="-mb-[0.2em] bg-gradient-to-r from-teal to-teal-deep bg-clip-text pb-[0.2em] text-transparent" />
            </h2>
            <svg viewBox="0 0 280 20" className="mt-1 h-5 w-64 text-teal-deep" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <motion.path variants={drawSwoosh} d="M4 16C70 4 160 2 276 12" strokeDasharray={SWOOSH_LEN} />
            </svg>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-500">
              <SplitWords
                text="Hey there, I'm Jayaprakash — a professional passionate about creating meaningful work that blends thoughtful strategy with reliable execution."
                delay={0.8}
                step={0.018}
              />
            </p>

            <motion.div variants={riseIn} className="mt-8 flex flex-wrap items-center justify-between gap-6">
              <a href="#contact" className="inline-flex items-center gap-6 rounded-full border-2 border-teal bg-ink py-2 pl-8 pr-2 text-base font-medium text-white transition hover:bg-teal-deep">
                Download CV
                <span className="grid h-11 w-11 place-items-center rounded-full bg-teal">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" /></svg>
                </span>
              </a>
              <motion.span variants={writeOn} className="font-script text-5xl leading-none text-ink sm:text-6xl">Jayaprakash</motion.span>
            </motion.div>
          </motion.div>
          </Parallax>
        </div>
      </div>

      {/* Stats bar */}
      <motion.dl
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewport}
        className="relative z-10 mx-4 mt-2 grid max-w-6xl grid-cols-2 gap-x-3 gap-y-6 rounded-[2rem] border border-teal-mist bg-white px-4 py-6 sm:mx-6 sm:px-10 md:-mt-10 lg:mx-auto lg:grid-cols-4 lg:rounded-full"
      >
        {stats.map((s, i) => (
          <motion.div key={s.v} variants={fadeUp} custom={i} className={`flex items-center gap-4 lg:px-6 ${i > 0 ? "lg:border-l lg:border-slate-400" : ""}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-teal-mist bg-offwhite">{s.i}</span>
            <div>
              <Counter c={s.count} />
              <dd className="text-sm text-slate-500">{s.v}</dd>
            </div>
          </motion.div>
        ))}
      </motion.dl>
      <div className="h-16" />
    </section>
  );
}
