"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Parallax, fadeUp, stagger, viewport } from "@/lib/animations";

type Step = { dates: string; role: string; company: string; text: string; focus?: string[] };

// Career history, oldest first.
const steps: Step[] = [
  {
    dates: "August 2007 – January 2010",
    role: "Software Engineer",
    company: "CGI",
    text: "Developed enterprise Java applications and telecommunications portals, contributing throughout the software development lifecycle.",
  },
  {
    dates: "September 2010 – August 2012",
    role: "Senior Software Engineer",
    company: "ACI Worldwide",
    text: "Contributed to enterprise banking and payment solutions, specializing in secure transaction processing and enterprise system integrations.",
  },
  {
    dates: "August 2012 – January 2015",
    role: "Senior Developer",
    company: "Standard Chartered Bank",
    text: "Developed enterprise banking and AML compliance applications, focusing on secure integrations, transaction monitoring, and regulatory reporting.",
  },
  {
    dates: "March 2015 – September 2018",
    role: "Technology Lead",
    company: "Infosys",
    text: "Led enterprise application development and technology delivery for Apple Retail initiatives, supporting a global technology ecosystem spanning 500+ stores.",
  },
  {
    dates: "December 2018 – February 2024",
    role: "Technology Lead",
    company: "Wells Fargo",
    text: "Led commercial lending technology modernization, architecting scalable Java-based microservices and cloud-native enterprise applications to support evolving business requirements.",
  },
  {
    dates: "February 2024 – Present",
    role: "Executive Director",
    company: "Wells Fargo",
    text: "Driving enterprise technology strategy, architecture, cloud modernization, and AI transformation across mission-critical banking platforms.",
    focus: [
      "Enterprise Technology Transformation",
      "Generative AI & Agentic AI Initiatives",
      "RAG-Powered Knowledge Platforms",
      "AI Governance & Orchestration",
      "Cloud-Native Modernization",
      "Engineering Strategy & Leadership",
    ],
  },
];

/* ---------- Ribbon chart geometry (viewBox 1100 x 560) ---------- */

const VW = 1100;
const VH = 560;
const RIBBON_H = 10;
const AXIS_Y = 532;
const DRAW = 2.6; // seconds for the ribbon to draw across

// One labelled vertex per role (same order as `steps`), with small folds in between like folded paper.
const points = [
  { x: 262, y: 372, label: "CGI", place: "above" },
  { x: 382, y: 330, label: "ACI Worldwide", place: "below", anchor: "start" },
  { x: 472, y: 290, label: "Standard Chartered", place: "above" },
  { x: 592, y: 240, label: "Infosys", place: "above" },
  { x: 714, y: 195, label: "Wells Fargo", place: "above" },
  { x: 956, y: 130, label: "Wells Fargo", place: "above" },
] as { x: number; y: number; label: string; place: "above" | "below"; anchor?: "start" | "end" }[];
const years = ["2007", "2010", "2012", "2015", "2018", "2024"];

const path: [number, number][] = [
  [262, 372], [306, 381], [382, 330], [412, 340], [472, 290], [516, 299], [592, 240], [634, 250],
  [714, 195], [772, 176], [828, 185], [956, 130], [992, 139], [1072, 112],
];

const px = (v: number) => `${(v / VW) * 100}%`;
const py = (v: number) => `${(v / VH) * 100}%`;
const delayAt = (x: number) => 0.15 + (x / VW) * DRAW;

// Rising faces catch the light, falling faces sit in shade.
const faceFill = (y1: number, y2: number) => (y2 < y1 ? "#FFFFFF" : y2 > y1 + 4 ? "#A0A1A0" : "#ACD8D5");

const band = [
  ...path.map(([x, y]) => `${x},${y}`),
  ...[...path].reverse().map(([x, y]) => `${x},${y + RIBBON_H}`),
].join(" ");

export default function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [active, setActive] = useState(steps.length - 1);
  const [paused, setPaused] = useState(false);

  // After the ribbon has drawn, step through the roles; hovering a point pauses on it.
  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), active === steps.length - 1 ? (DRAW + 3) * 1000 : 4000);
    return () => clearTimeout(t);
  }, [inView, paused, active]);

  const cur = steps[active];
  const show = inView ? "show" : "hidden";

  return (
    <section id="journey" className="border-t border-teal-mist bg-offwhite">
      {/* ===== Desktop: ribbon chart ===== */}
      <div className="section hidden md:block">
        <Parallax speed={30}>
        <div ref={ref} className="relative mx-auto aspect-[1100/560] w-full max-w-[1100px]">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <filter id="ribbon-shadow" x="-10%" y="-40%" width="120%" height="180%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
              <clipPath id="ribbon-draw">
                <motion.rect x="0" y="0" height={VH} initial={{ width: 0 }} animate={{ width: inView ? VW : 0 }} transition={{ duration: DRAW, ease: [0.65, 0, 0.35, 1] }} />
              </clipPath>
            </defs>

            <g clipPath="url(#ribbon-draw)">
              {/* Black starting band, tapering into the ribbon */}
              <polygon points="0,362 222,362 262,372 262,382 222,394 0,394" fill="#A0A1A0" filter="url(#ribbon-shadow)" transform="translate(4 14)" />
              <polygon points="0,350 222,350 262,372 262,382 222,386 0,386" fill="#070909" />
              <text x="14" y="365" fill="#FFFFFF" fontSize="8.5" fontWeight="600">Career path · 2007 – today</text>
              <text x="14" y="377" fill="#A0A1A0" fontSize="7.5">Banking · Finance · Retail · Telecom</text>

              {/* Cast shadow on the wall */}
              <polygon points={band} fill="#A0A1A0" opacity="0.55" filter="url(#ribbon-shadow)" transform="translate(6 18)" />

              {/* Folded ribbon faces */}
              {path.slice(0, -1).map(([x1, y1], i) => {
                const [x2, y2] = path[i + 1];
                return (
                  <polygon
                    key={i}
                    points={`${x1},${y1} ${x2},${y2} ${x2},${y2 + RIBBON_H} ${x1},${y1 + RIBBON_H}`}
                    fill={faceFill(y1, y2)}
                    stroke={faceFill(y1, y2)}
                    strokeWidth="0.6"
                  />
                );
              })}
            </g>

            {/* Points, labels and axis years */}
            {points.map((p, i) => {
              const isActive = i === active;
              const above = p.place === "above";
              return (
                <motion.g
                  key={i}
                  initial="hidden"
                  animate={show}
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, delay: delayAt(p.x) } } }}
                  onMouseEnter={() => { setActive(i); setPaused(true); }}
                  onMouseLeave={() => setPaused(false)}
                  className="cursor-pointer"
                >
                  <circle cx={p.x} cy={above ? p.y - 9 : p.y + RIBBON_H + 9} r="14" fill="transparent" />
                  <motion.circle
                    cx={p.x}
                    cy={above ? p.y - 9 : p.y + RIBBON_H + 9}
                    animate={{ r: isActive ? 6 : 3.5, fill: isActive ? "#03A594" : "#070909" }}
                    transition={{ duration: 0.3 }}
                  />
                  {isActive && (
                    <motion.circle
                      cx={p.x}
                      cy={above ? p.y - 9 : p.y + RIBBON_H + 9}
                      fill="none"
                      stroke="#03A594"
                      strokeWidth="1.5"
                      initial={{ r: 6, opacity: 1 }}
                      animate={{ r: 16, opacity: 0 }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    />
                  )}
                  <text x={p.anchor === "start" ? p.x - 10 : p.x + 10} y={above ? p.y - 38 : p.y + RIBBON_H + 42} textAnchor={p.anchor ?? "end"} fontSize="24" fontWeight="600" fill={isActive ? "#076164" : "#070909"} letterSpacing="-0.5">
                    {p.label}
                  </text>
                  <text x={p.anchor === "start" ? p.x - 10 : p.x + 10} y={above ? p.y - 22 : p.y + RIBBON_H + 58} textAnchor={p.anchor ?? "end"} fontSize="11" fill="#5F6161">
                    {steps[i].role}
                  </text>
                  <text x={p.x} y={AXIS_Y} textAnchor="middle" fontSize="13" fontWeight="600" fill={isActive ? "#03A594" : "#070909"}>
                    {years[i]}
                  </text>
                </motion.g>
              );
            })}
            <motion.text
              x={1072}
              y={AXIS_Y}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#070909"
              initial={{ opacity: 0 }}
              animate={{ opacity: inView ? 1 : 0 }}
              transition={{ delay: delayAt(1072) }}
            >
              Today
            </motion.text>
          </svg>

          {/* Title block (top left) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 16 }}
            transition={{ duration: 0.8 }}
            className="absolute left-0 grid grid-cols-2 gap-6"
            style={{ top: py(24), width: px(430) }}
          >
            <div>
              <h2 className="text-[22px] font-bold leading-tight">Professional Journey</h2>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                A journey of nearly two decades in enterprise technology, software engineering, architecture, and digital transformation —
              </p>
            </div>
            <div>
              <p className="text-[22px] font-light leading-tight">Two Decades of Building. Leading. Transforming.</p>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                driving innovation across global banking, financial services, retail, and telecommunications.
              </p>
            </div>
          </motion.div>

          {/* Selected role (bottom left, under the band) */}
          <div className="absolute left-0" style={{ top: py(412), width: px(330) }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: inView ? 1 : 0, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-deep">{cur.dates}</p>
                <p className="mt-1 text-sm font-semibold">
                  {cur.role} <span className="font-normal text-slate-500">· {cur.company}</span>
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{cur.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Legend (right): current focus areas */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: inView ? 1 : 0 }}
            transition={{ delay: delayAt(1000), duration: 0.6 }}
            className="absolute"
            style={{ left: px(878), top: py(228), width: px(222) }}
          >
            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Key focus areas · 2024 – today</p>
            <ul className="mt-2 space-y-1.5">
              {steps[steps.length - 1].focus?.map((f) => (
                <li key={f} className="flex items-center gap-2 text-[10px] text-slate-500">
                  <span className="h-2 w-2 shrink-0 bg-ink" />
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
        </Parallax>
      </div>

      {/* ===== Mobile: vertical timeline ===== */}
      <div className="section md:hidden">
        <p className="eyebrow">Professional Journey</p>
        <h2 className="mt-3 text-4xl font-extrabold">Two Decades of Building. Leading. Transforming.</h2>
        <p className="mt-5 text-lg leading-relaxed text-slate-500">
          A journey of nearly two decades in enterprise technology, software engineering, architecture, and digital
          transformation — driving innovation across global banking, financial services, retail, and telecommunications.
        </p>
        <motion.ol variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="mt-14 border-l-2 border-teal-mist">
          {steps.map((s, i) => (
            <motion.li key={s.dates} variants={fadeUp} custom={i} className="relative pb-12 pl-8 last:pb-0">
              <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-offwhite bg-teal" />
              <span className="text-sm font-bold text-teal-deep">{s.dates}</span>
              <h3 className="mt-1 text-xl font-bold">
                {s.role} <span className="font-medium text-slate-500">· {s.company}</span>
              </h3>
              <p className="mt-1 text-slate-500">{s.text}</p>
              {s.focus && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {s.focus.map((f) => (
                    <li key={f} className="rounded-full border border-teal-mist bg-white px-3 py-1 text-xs font-medium text-teal-deep">
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
