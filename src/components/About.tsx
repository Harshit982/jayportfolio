"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { fadeUp, formatCount, revealWord, stagger, useCountUp, viewport, type CountUp } from "@/lib/animations";

/* ---------- Reveal animations ---------- */

const easeOut = [0.22, 1, 0.36, 1] as const;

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

const WORD = "ABOUT";
const letterRise: Variants = {
  hidden: { y: "105%" },
  show: (i: number) => ({ y: "0%", transition: { duration: 1.1, ease: easeOut, delay: i * 0.07 } }),
};
const polaroidIn: Variants = {
  hidden: { opacity: 0, y: 90, rotate: 7 },
  show: { opacity: 1, y: 0, rotate: -3, transition: { duration: 1.2, ease: easeOut, delay: 0.25 } },
};

const facts = [
  { k: "Name", v: "Jayaprakash" },
  { k: "Role", v: "Zensia Advisory" },
  { k: "Location", v: "India" },
];

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // 0 when the section's top enters at the bottom of the screen -> 1 when it has passed the top
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const wordY = useTransform(scrollYProgress, [0, 0.45], reduce ? [0, 0] : [70, -50]);
  const photoY = useTransform(scrollYProgress, [0.1, 0.8], reduce ? [0, 0] : [60, -60]);
  // Leaving (0 = bottom edge reaches the bottom of the screen -> 1 = gone): ease back and fade while Expertise comes in
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ["end end", "end start"] });
  const leaveScale = useTransform(leave, [0.1, 1], [1, reduce ? 1 : 0.9]);
  const leaveOpacity = useTransform(leave, [0.3, 0.85], [1, reduce ? 1 : 0]);

  return (
    <section
      id="about"
      ref={ref}
      className="relative z-10 overflow-hidden rounded-t-[2rem] border-t border-white/10 bg-offwhite sm:shadow-[0_-40px_80px_rgba(0,0,0,0.7)] sm:rounded-t-[3rem]"
    >
      <motion.div style={{ scale: leaveScale, opacity: leaveOpacity }} className="origin-bottom">
      {/* Giant word: letters rise from below, then it drifts up with the scroll */}
      <motion.h2
        aria-label="About"
        style={{ y: wordY }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        className="flex select-none justify-center px-4 pt-10 text-[clamp(3.5rem,16vw,14.5rem)] font-extrabold leading-[0.82] tracking-[-0.04em] sm:pt-14"
      >
        {WORD.split("").map((c, i) => (
          <span key={i} aria-hidden className="-mx-[0.05em] inline-block overflow-hidden px-[0.05em] pb-[0.06em] pt-[0.04em]">
            <motion.span
              custom={i}
              variants={letterRise}
              className="inline-block text-white [-webkit-text-stroke:0.035em_currentColor] [paint-order:stroke_fill]"
            >
              {c}
            </motion.span>
          </span>
        ))}
      </motion.h2>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={viewport}
        className="mx-auto grid max-w-6xl gap-10 px-6 pb-10 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:pb-24"
      >
        {/* Small label */}
        <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-[0.2em] text-teal lg:col-span-2 lg:pt-3">
          (Zensia Advisory)
        </motion.p>

        {/* Headline + story */}
        <div className="lg:col-span-6">
          <h3 className="text-3xl font-semibold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">
            <SplitWords text="Transforming Technology." delay={0.1} step={0.06} />{" "}
            <SplitWords text="Leading Innovation." delay={0.25} step={0.06} wordClass="text-teal" />
          </h3>

          <div className="mt-10 space-y-5 text-base leading-relaxed text-slate-500 sm:text-[1.05rem]">
            <motion.p variants={fadeUp} custom={5} className="text-lg leading-relaxed text-ink">
              As a <strong className="font-semibold text-teal">Technology &amp; Engineering Leader</strong>, I bring{" "}
              <strong className="font-semibold text-teal">20+ years of experience</strong> driving digital transformation across banking, financial
              services, and telecommunications.
            </motion.p>
            <motion.p variants={fadeUp} custom={6}>
              I specialize in enterprise architecture, cloud-native engineering, microservices, legacy modernization, and DevSecOps, delivering
              scalable solutions aligned with business objectives.
            </motion.p>
            <motion.p variants={fadeUp} custom={7}>
              My initiatives have delivered{" "}
              <strong className="font-semibold text-ink">30% lower infrastructure costs, 40% faster deployments, and 25–35% fewer production incidents.</strong>
            </motion.p>
            <motion.p variants={fadeUp} custom={8} className="border-l-2 border-teal pl-4">
              I focus on leveraging <strong className="font-semibold text-teal">Generative AI, Agentic AI, and intelligent automation</strong> to
              accelerate innovation, strengthen operational efficiency, and advance enterprise technology.
            </motion.p>
          </div>
        </div>

        {/* Polaroid + facts */}
        <motion.div style={{ y: photoY }} className="mx-auto w-full max-w-[300px] lg:col-span-4 lg:mx-0 lg:ml-auto lg:mt-24">
          <motion.figure
            variants={polaroidIn}
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="rounded-sm bg-white p-3 pb-14 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="relative aspect-square overflow-hidden bg-surface">
              <Image src="/images/jayaprakash.jpg" alt="Jayaprakash" fill sizes="300px" className="object-cover grayscale contrast-125" />
              {/* blue duotone tint */}
              <div aria-hidden className="absolute inset-0 bg-[#9DB1F3] mix-blend-multiply opacity-60" />
            </div>
          </motion.figure>

          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {facts.map((f, i) => (
              <motion.div key={f.k} variants={fadeUp} custom={9 + i} className="flex items-baseline gap-4 py-2.5">
                <dt className="w-20 shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">{f.k}</dt>
                <dd className="font-script text-3xl leading-none text-ink">{f.v}</dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
      </motion.div>

      {/* Stats bar */}
      <motion.dl
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewport}
        className="relative z-10 mx-4 mt-2 grid max-w-6xl grid-cols-2 gap-x-3 gap-y-7 rounded-[2rem] border border-teal-mist bg-surface px-3 py-7 max-lg:mb-10 sm:mx-6 sm:gap-y-6 sm:px-10 sm:py-6 md:-mt-10 lg:mx-auto lg:grid-cols-4 lg:rounded-full"
      >
        {stats.map((s, i) => (
          <motion.div key={s.v} variants={fadeUp} custom={i} className={`flex flex-col items-center gap-3 text-center sm:flex-row sm:gap-4 sm:text-left lg:px-6 ${i > 0 ? "lg:border-l lg:border-slate-400" : ""}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-teal-mist bg-offwhite">{s.i}</span>
            <div>
              <Counter c={s.count} />
              <dd className="text-sm text-slate-500">{s.v}</dd>
            </div>
          </motion.div>
        ))}
      </motion.dl>
      </motion.div>
    </section>
  );
}
