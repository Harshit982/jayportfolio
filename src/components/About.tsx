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
    <dt ref={ref} className="whitespace-nowrap text-[clamp(1.75rem,8vw,2.5rem)] sm:text-[clamp(1.25rem,3.4vw,2.5rem)] font-bold leading-tight tabular-nums text-teal">
      {formatCount(0, c)}
    </dt>
  );
}

const stats = [
  { count: { to: 30, suffix: "%" }, v: "Cost Reduction" },
  { count: { to: 40, suffix: "%" }, v: "Faster Deployments" },
  { count: { prefix: "25–", to: 35, suffix: "%" }, v: "Fewer Incidents" },
  { count: { to: 18, suffix: "+" }, v: "Years Experience" },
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

      {/* Stats: four cards in one row */}
      <motion.dl
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewport}
        className="relative z-10 mx-auto mb-10 grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:gap-4 sm:px-6 lg:mb-16"
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.v}
            variants={fadeUp}
            custom={i}
            className="flex flex-col items-center justify-start rounded-2xl border border-teal-mist bg-surface px-2 py-6 text-center sm:rounded-2xl sm:py-7"
          >
            <Counter c={s.count} />
            <dd className="mt-1 text-[clamp(0.75rem,3.4vw,0.95rem)] font-medium leading-tight text-slate-500">{s.v}</dd>
          </motion.div>
        ))}
      </motion.dl>
      </motion.div>
    </section>
  );
}
