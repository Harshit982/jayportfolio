"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { Parallax, fadeUp, formatCount, stagger, useCountUp, viewport, type CountUp } from "@/lib/animations";

type Stat = CountUp & { text: string; tag: string };

const stats: Stat[] = [
  { prefix: "~", to: 30, suffix: "%", text: "Infrastructure cost reduction.", tag: "Cost Efficiency" },
  { prefix: "~", to: 40, suffix: "%", text: "Faster deployment cycles.", tag: "Delivery Speed" },
  { prefix: "25–", to: 35, suffix: "%", text: "Reduction in high-severity production incidents.", tag: "Reliability" },
  { to: 99.9, decimals: 1, suffix: "%", text: "Uptime supported across mission-critical platform initiatives.", tag: "Availability" },
];

const icon = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const pillars = [
  { title: ["Sound", "Architecture"], icon: <path {...icon} d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" /> },
  { title: ["Engineering", "Discipline"], icon: <path {...icon} d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" /> },
  { title: ["Automation", ""], icon: <path {...icon} d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" /> },
  { title: ["Operational", "Excellence"], icon: <path {...icon} d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM9 12l2.2 2.2L15.5 10" /> },
];

// Composition geometry (viewBox 1100 x 640). HTML blocks are placed with the same coordinates as percentages.
const VW = 1100;
const VH = 640;
const C = { x: 560, y: 320 };
const ARC_R = 250;
const ROWS = [92, 243, 397, 548];
const LINE_START = 300;
const arcX = (y: number) => C.x - Math.sqrt(ARC_R ** 2 - (y - C.y) ** 2);
const px = (v: number) => `${(v / VW) * 100}%`;
const py = (v: number) => `${(v / VH) * 100}%`;

function Counter({ s }: { s: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  useCountUp(ref, s);
  return <span ref={ref}>{formatCount(0, s)}</span>;
}

function StatBlock({ s }: { s: Stat }) {
  return (
    <div>
      <p className="text-5xl font-medium leading-none tracking-tight tabular-nums">
        <Counter s={s} />
      </p>
      <p className="mt-3 max-w-[230px] text-xs leading-relaxed text-slate-500">{s.text}</p>
      <span className="mt-3 inline-block rounded-md bg-surface px-3 py-1.5 text-[11px] font-medium">{s.tag}</span>
    </div>
  );
}

function PillarCard({ p }: { p: (typeof pillars)[number] }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-3xl border border-surface bg-surface px-5 py-5">
      <p className="text-sm font-medium leading-snug">
        {p.title[0]}
        {p.title[1] && <br />}
        {p.title[1]}
      </p>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal text-offwhite">
        <svg viewBox="0 0 24 24" className="h-5 w-5">{p.icon}</svg>
      </span>
    </div>
  );
}

// 120 radial ticks around the centre.
const ticks = Array.from({ length: 120 }, (_, i) => {
  const a = (i * 3 * Math.PI) / 180;
  // Round so server and client serialize identical numbers (avoids hydration mismatch).
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return { x1: r(C.x + 124 * Math.cos(a)), y1: r(C.y + 124 * Math.sin(a)), x2: r(C.x + 180 * Math.cos(a)), y2: r(C.y + 180 * Math.sin(a)) };
});

export default function Impact() {
  return (
    <section id="impact" className="border-t border-teal-mist bg-offwhite">
      <div className="section">
        <Parallax speed={35}>
        {/* Header */}
        <div className="flex items-start justify-between">
          <h2 className="flex items-baseline gap-4">
            <span className="text-5xl font-light text-slate-400">04</span>
            <span className="text-4xl font-medium">Impact</span>
          </h2>
          <motion.svg viewBox="0 0 40 40" className="h-10 w-10" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}>
            <circle cx="20" cy="20" r="15" fill="none" stroke="#1B2A42" strokeWidth="5" />
            <path d="M20 5a15 15 0 0 1 15 15" fill="none" stroke="#F4F7FB" strokeWidth="5" strokeLinecap="round" />
          </motion.svg>
        </div>

        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="mt-8 max-w-2xl">
          <motion.p variants={fadeUp} className="text-2xl font-semibold leading-snug sm:text-3xl">
            Technology transformation should create <span className="text-teal">measurable outcomes.</span>
          </motion.p>
          <motion.p variants={fadeUp} custom={1} className="mt-3 text-sm text-slate-500">
            Selected outcomes from my modernization and engineering initiatives include:
          </motion.p>
        </motion.div>

        </Parallax>

        <Parallax speed={-35}>
        {/* Desktop composition */}
        <div className="relative mx-auto mt-10 hidden aspect-[1100/640] w-full max-w-[1100px] lg:block">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id="impact-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0A0F1E" />
                <stop offset="45%" stopColor="#1B2A42" />
                <stop offset="100%" stopColor="#2DD4BF" />
              </radialGradient>
              <radialGradient id="impact-glow" cx={C.x + 30} cy={C.y} r="260" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2DD4BF" />
                <stop offset="38%" stopColor="#2DD4BF" />
                <stop offset="68%" stopColor="#1B2A42" />
                <stop offset="100%" stopColor="#0A0F1E" />
              </radialGradient>
              <clipPath id="impact-right">
                <rect x={C.x} y={0} width={VW - C.x} height={VH} />
              </clipPath>
            </defs>

            {/* Dotted arc (left half) */}
            <path d={`M${C.x} ${C.y - ARC_R} A${ARC_R} ${ARC_R} 0 0 0 ${C.x} ${C.y + ARC_R}`} fill="none" stroke="#2DD4BF" strokeWidth="1.5" strokeDasharray="2 6" />

            {/* Disc: band, rotating ticks, core */}
            <circle cx={C.x} cy={C.y} r={188} fill="none" stroke="#1B2A42" strokeWidth="10" />
            <motion.g animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 80, ease: "linear" }}>
              {ticks.map((t, i) => (
                <line key={i} {...t} stroke="#2DD4BF" strokeWidth="3.2" strokeLinecap="round" />
              ))}
            </motion.g>
            <circle cx={C.x} cy={C.y} r={116} fill="url(#impact-core)" />

            {/* Glow covering the right half */}
            <motion.rect
              x={C.x}
              y={0}
              width={VW - C.x}
              height={VH}
              fill="url(#impact-glow)"
              clipPath="url(#impact-right)"
              animate={{ opacity: [0.92, 1, 0.92] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            />

            {/* Connector lines */}
            {ROWS.map((y, i) => {
              const x2 = arcX(y);
              const len = x2 - LINE_START;
              return (
                <g key={y}>
                  <motion.path
                    d={`M${LINE_START} ${y} L${x2} ${y}`}
                    stroke="#2DD4BF"
                    strokeWidth="1.5"
                    fill="none"
                    strokeDasharray={len}
                    initial={{ strokeDashoffset: len }}
                    whileInView={{ strokeDashoffset: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.3 + i * 0.15 }}
                  />
                  <motion.circle
                    cx={x2}
                    cy={y}
                    r="5"
                    fill="#2DD4BF"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.1 + i * 0.15 }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Stats */}
          {stats.map((s, i) => (
            <motion.div
              key={s.tag}
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="absolute left-0"
              style={{ top: py(ROWS[i] - 26) }}
            >
              <StatBlock s={s} />
            </motion.div>
          ))}

          {/* Pillar cards */}
          {pillars.map((p, i) => (
            <motion.div
              key={p.title[0]}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 + i * 0.12 }}
              className="absolute"
              style={{ left: px(800), width: px(270), top: py(ROWS[i] - 52) }}
            >
              <PillarCard p={p} />
            </motion.div>
          ))}
        </div>

        </Parallax>

        {/* Mobile / tablet layout: the four metrics as a 2x2 grid of cards */}
        <div className="mt-8 lg:hidden">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {stats.map((m) => (
              <div key={m.tag} className="flex flex-col rounded-2xl border border-teal-mist bg-surface p-4 sm:p-5">
                <p className="whitespace-nowrap text-[clamp(1.6rem,8vw,2.75rem)] font-semibold leading-none tracking-tight text-teal tabular-nums">
                  <Counter s={m} />
                </p>
                <p className="mt-3 text-xs leading-snug text-ink/90 sm:text-sm">{m.text}</p>
                <span className="mt-auto pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{m.tag}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4">
            {pillars.map((q) => (
              <div key={q.title[0]} className="flex items-center gap-2.5 rounded-2xl border border-teal-mist bg-surface p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal text-offwhite">
                  <svg viewBox="0 0 24 24" className="h-4 w-4">{q.icon}</svg>
                </span>
                <p className="text-xs font-medium leading-tight">{q.title.join(" ")}</p>
              </div>
            ))}
          </div>
        </div>

        <Parallax speed={20}>
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mx-auto mt-14 max-w-3xl border-l-2 border-teal pl-5 text-base leading-relaxed text-slate-500"
        >
          These outcomes reflect the importance of combining <span className="font-semibold text-ink">sound architecture</span>,{" "}
          <span className="font-semibold text-ink">engineering discipline</span>, <span className="font-semibold text-ink">automation</span>, and{" "}
          <span className="font-semibold text-ink">operational excellence</span>.
        </motion.p>
        </Parallax>
      </div>
    </section>
  );
}
