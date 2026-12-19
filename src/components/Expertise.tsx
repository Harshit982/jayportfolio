"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { fadeUp, revealWord, smoothScrollTo, viewport } from "@/lib/animations";

const items = [
  {
    title: "Enterprise Architecture",
    text: "Designing scalable enterprise ecosystems, defining architectural roadmaps, and aligning technology decisions with long-term business objectives.",
    stats: [["Scalable", "Ecosystems"], ["Roadmaps", "Architectural"], ["Aligned", "Business goals"]],
    icon: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />,
  },
  {
    title: "Engineering Leadership",
    text: "Leading high-performing engineering teams, establishing technical standards, and driving engineering excellence across complex initiatives.",
    stats: [["High-performing", "Teams"], ["Technical", "Standards"], ["Engineering", "Excellence"]],
    icon: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6" />,
  },
  {
    title: "Cloud & Digital Transformation",
    text: "Modernizing legacy platforms through cloud-native architectures, containerization, microservices, and API-first integration.",
    stats: [["Cloud-native", "Architectures"], ["Microservices", "& containers"], ["API-first", "Integration"]],
    icon: <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4.8 4.8 0 0 1-.5 9.5z" />,
  },
  {
    title: "Enterprise AI & Agentic AI",
    text: "Exploring intelligent agents, RAG architectures, context engineering, AI orchestration, and enterprise knowledge platforms.",
    stats: [["Agentic", "AI"], ["RAG", "Architectures"], ["Context", "Engineering"]],
    icon: <path d="M12 2l1.8 5.7L19.5 9.5l-5.7 1.8L12 17l-1.8-5.7L4.5 9.5l5.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />,
  },
  {
    title: "Platform Engineering & DevSecOps",
    text: "Building reliable engineering platforms through CI/CD, automation, observability, security, and operational excellence.",
    stats: [["CI/CD", "Automation"], ["Observability", "& security"], ["Operational", "Excellence"]],
    icon: <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />,
  },
  {
    title: "Resilience & Reliability Engineering",
    text: "Designing systems that can withstand failures, recover intelligently, and maintain business continuity.",
    stats: [["Fault", "Tolerance"], ["Intelligent", "Recovery"], ["Business", "Continuity"]],
    icon: <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM9 12l2.2 2.2L15.5 10" />,
  },
];

// Ring geometry (SVG viewBox 600 x 600). The ring is centred on the right edge,
// so only its left half is visible. Balls sit 60deg apart; the active one rests at 180deg (far left).
const C = 300;
const R = 240;
const GAP = 360 / items.length;
const FOCUS = 180;
// Phones (no ring): how long each expertise stays, and how long the text takes to change.
const STEP_MS = 3200;
const SPIN_S = 0.85;
const pct = (v: number) => `${(v / 600) * 100}%`;

function Ball({ i, rot, blur, isActive, onClick }: { i: number; rot: MotionValue<number>; blur: MotionValue<number>; isActive: boolean; onClick: () => void }) {
  const angle = useTransform(rot, (r) => ((FOCUS + i * GAP + r) * Math.PI) / 180);
  const left = useTransform(angle, (a) => pct(C + R * Math.cos(a)));
  const top = useTransform(angle, (a) => pct(C + R * Math.sin(a)));
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  return (
    <motion.button
      onClick={onClick}
      aria-label={items[i].title}
      style={{ left, top }}
      className="absolute z-10 h-[14%] w-[14%] -translate-x-1/2 -translate-y-1/2"
    >
      <motion.span
        style={{ filter }}
        animate={{ scale: isActive ? 1 : 0.72, backgroundColor: isActive ? "#0F9D8C" : "#16233A" }}
        transition={{ duration: 0.6 }}
        className="grid h-full w-full place-items-center rounded-full text-white"
      >
        <svg viewBox="0 0 24 24" className="h-[40%] w-[40%]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          {items[i].icon}
        </svg>
      </motion.span>
    </motion.button>
  );
}

// Desktop: the section is pinned and page scroll turns the ring, this much scrolling (vh) per expertise.
const SCROLL_PER_ITEM = 50;
// Share of each step the ring rests on an item before turning to the next (0 = never rests).
const HOLD = 0.6;

/** Scroll progress (0..1) -> position in items (0..n-1) that rests on each item, then turns smoothly to the next. */
function restAndTurn(p: number, n: number) {
  const x = Math.min(n - 1, Math.max(0, p * (n - 1)));
  const i = Math.floor(x);
  const t = x - i;
  const lo = HOLD / 2, hi = 1 - HOLD / 2;
  const u = Math.min(1, Math.max(0, (t - lo) / (hi - lo)));
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return i + e;
}

export default function Expertise() {
  const sec = useRef<HTMLElement>(null);
  const n = items.length;
  const [active, setActive] = useState(0);
  const [desktop, setDesktop] = useState(false);
  const rot = useMotionValue(0);
  const blur = useMotionValue(0);

  // Is the pinned, scroll-driven ring in use? (it is only shown from the lg breakpoint)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Desktop: page scroll turns the ring
  const { scrollYProgress } = useScroll({ target: sec, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!desktop) return;
    const v = restAndTurn(p, n);
    rot.set(-v * GAP);
    blur.set(4 * Math.sin(Math.PI * (v - Math.floor(v)))); // blurs a little only while turning
    const a = Math.round(v);
    setActive((cur) => (cur === a ? cur : a));
  });

  // Arriving from About: the text glides up and the ring rolls in from the right.
  // Finished at 0.88, so a menu click (which stops just below the navbar) lands on the settled section.
  const reduce = useReducedMotion();
  const { scrollYProgress: enter } = useScroll({ target: sec, offset: ["start end", "start start"] });
  const textY = useTransform(enter, [0.2, 0.88], [reduce || !desktop ? 0 : 110, 0]); // no offset on phones: it left a gap
  const enterOpacity = useTransform(enter, [0.2, 0.8], [reduce ? 1 : 0, 1]);
  const ringX = useTransform(enter, [0.1, 0.88], [reduce ? "0%" : "32%", "0%"]);
  useMotionValueEvent(enter, "change", (e) => {
    if (!desktop || reduce || scrollYProgress.get() > 0) return;
    rot.set(Math.max(0, 1 - e / 0.88) * 80);
  });

  // Phones/tablets (no ring): keep the gentle auto-rotation of the text
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (desktop) return;
    const t = setTimeout(() => setStep((x) => x + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [step, desktop]);
  useEffect(() => {
    if (desktop) return;
    setActive(step % n);
    const a = animate(rot, -step * GAP, { duration: SPIN_S, ease: [0.65, 0, 0.35, 1] });
    const b = animate(blur, [0, 4, 0], { duration: SPIN_S, ease: "easeInOut" });
    return () => { a.stop(); b.stop(); };
  }, [step, desktop, n, rot, blur]);

  // Clicking a ball or a focus area: desktop scrolls to that item, phones jump straight to it
  const goTo = (i: number) => {
    const el = sec.current;
    if (desktop && el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = el.offsetHeight - window.innerHeight;
      smoothScrollTo(top + (i / (n - 1)) * travel);
    } else {
      setStep((x) => x + ((i - (x % n) + n) % n));
    }
  };
  const cur = items[active];

  const stats = (
    <AnimatePresence mode="wait">
      <motion.div key={active} className="space-y-6">
        {cur.stats.map(([big, small], i) => (
          <motion.div
            key={big}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <p className="text-base font-semibold leading-none xl:text-xl">{big}</p>
            <p className="mt-1 text-[10px] text-slate-500">{small}</p>
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <section
      id="expertise"
      ref={sec}
      className="relative overflow-x-clip bg-offwhite lg:[height:var(--expertise-h)]"
      style={{ ["--expertise-h" as string]: `calc(100vh + ${(n - 1) * SCROLL_PER_ITEM}vh)` }}
    >
      {/* Soft mint glow across the join with About, instead of a hard line */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-56 z-20 h-[28rem] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(45,212,191,0.10),rgba(45,212,191,0.035)_50%,transparent)]" />
      {/* Pinned stage (desktop): stays on screen while the scroll turns the ring */}
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden">
        <motion.div style={{ x: ringX, opacity: enterOpacity }} className="pointer-events-none absolute inset-0">
          {/* Half ring on the right edge */}
          <div className="pointer-events-none absolute right-0 top-1/2 hidden h-[min(820px,94vh)] w-[min(820px,94vh)] -translate-y-1/2 translate-x-1/2 lg:block">
            <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
              <circle cx={C} cy={C} r={R} fill="none" stroke="#131D33" strokeWidth="90" />
            </svg>
            <div className="pointer-events-auto">
              {items.map((it, i) => (
                <Ball key={it.title} i={i} rot={rot} blur={blur} isActive={i === active} onClick={() => goTo(i)} />
              ))}
            </div>

            {/* Keywords inside the ring's hollow, placed relative to the ring so they clear the active ball at any size */}
            <div className="absolute left-[22%] top-1/2 z-20 w-[27%] -translate-y-1/2">{stats}</div>
          </div>
        </motion.div>

        <div className="relative z-10 mx-auto flex max-w-6xl items-center px-6 pb-14 pt-10 lg:h-full lg:py-14 lg:pt-20">
          <motion.div style={{ y: textY, opacity: enterOpacity }} className="max-w-[520px]">
            <motion.span variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="inline-block rounded bg-teal-mist px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-deep">
              Expertise · 0{active + 1} / 0{n}
            </motion.span>

            <div className="mt-4 min-h-[190px] lg:min-h-[200px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                  transition={{ duration: 0.35 }}
                >
                  <h2 className="max-w-md text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-[42px]">{cur.title}</h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed">{cur.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mb-6 lg:hidden">{stats}</div>

            <p className="mt-2 text-[11px] text-slate-400">Focus areas</p>
            <div className="mt-1.5 max-w-xs rounded-md border border-teal-mist bg-surface p-2.5">
              <ul className="space-y-0.5">
                {items.map((it, i) => (
                  <li key={it.title}>
                    <button
                      onClick={() => goTo(i)}
                      className={`flex w-full items-center gap-3 rounded px-2 py-1 text-left text-[11px] font-bold uppercase tracking-wide transition ${i === active ? "bg-teal-mist text-teal-deep" : "text-slate-500 hover:text-teal"}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${i === active ? "bg-teal" : "bg-slate-400"}`} />
                      {it.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* scroll cue (desktop) */}
            <p className="mt-5 hidden text-[10px] uppercase tracking-[0.18em] text-slate-400 lg:block">Scroll to turn ↓</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   Technology Ecosystem: tabs + a framed row of cards (rendered after Expertise)
   ===================================================================== */

const ecosystem: { cat: string; short: string; items: [string, string][] }[] = [
  {
    cat: "Backend & Engineering",
    short: "Backend",
    items: [
      ["Java", "Strongly typed, battle-tested language for mission-critical enterprise services."],
      ["Spring Boot", "Production-ready Java services with convention over configuration."],
      ["Python", "Automation, data tooling and AI workloads backed by a vast ecosystem."],
      ["REST APIs", "Clean, versioned contracts that let systems integrate predictably."],
      ["Microservices", "Independently deployable services that scale and evolve on their own."],
    ],
  },
  {
    cat: "Frontend",
    short: "Frontend",
    items: [["React", "Component-driven interfaces for responsive, maintainable web applications."]],
  },
  {
    cat: "Cloud & Infrastructure",
    short: "Cloud",
    items: [
      ["Microsoft Azure", "Enterprise cloud platform for scalable, secure, managed services."],
      ["Docker", "Consistent, portable containers from a developer laptop to production."],
      ["Kubernetes", "Orchestration for resilient, self-healing containerized workloads."],
      ["PCF", "Pivotal Cloud Foundry: an opinionated platform for shipping apps to production fast."],
      ["OpenShift", "Enterprise Kubernetes with built-in security, CI/CD and governance."],
    ],
  },
  {
    cat: "Data & Integration",
    short: "Data",
    items: [
      ["Apache Kafka", "Event-streaming backbone for real-time, decoupled data flows."],
      ["Distributed Systems", "Designing for consistency, partitioning and failure at scale."],
      ["API-First Architecture", "Designing the contract first so every capability is reusable."],
    ],
  },
  {
    cat: "AI & Intelligent Systems",
    short: "AI",
    items: [
      ["Generative AI", "Large language models applied to real enterprise workflows."],
      ["RAG", "Retrieval-augmented generation that grounds answers in trusted knowledge."],
      ["AI Agents", "Tool-using agents that plan and act across enterprise systems."],
      ["MCP", "Model Context Protocol: a standard way to connect models to tools and data."],
      ["Google ADK", "Google's Agent Development Kit for building and orchestrating agents."],
      ["Vector Search", "Semantic retrieval over embeddings for context-aware AI."],
    ],
  },
  {
    cat: "Engineering Practices",
    short: "Practices",
    items: [
      ["DevSecOps", "Security built into every stage of the delivery pipeline."],
      ["CI/CD", "Automated build, test and release for fast, reliable delivery."],
      ["Observability", "Logs, metrics and traces that make production systems understandable."],
      ["Agile Engineering", "Short feedback loops, iterative delivery and continuous improvement."],
      ["System Design", "Architecting scalable, resilient systems from first principles."],
    ],
  },
];

// One card per category, listing every technology in it.
const ecoCards = ecosystem;
const LAST = ecoCards.length - 1;

// "Frosted photo" look for the featured card, built from palette colours only.
// Cards move this many px sideways per px of page scroll (higher = shorter pinned section).
const H_SPEED = 0.9;

const FEATURED_BG =
  "radial-gradient(85% 60% at 50% 100%, #000000 0%, transparent 80%), radial-gradient(60% 45% at 20% 15%, #14B8A6 0%, transparent 100%), linear-gradient(180deg, #1F3A5C 0%, #131D33 100%)";

export function TechEcosystem() {
  const outer = useRef<HTMLElement>(null);
  const viewportEl = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dist = useMotionValue(0); // how far the track travels sideways (px)
  const [height, setHeight] = useState<string | undefined>(undefined);
  const [cat, setCat] = useState(0);
  const tabsEl = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabsEl.current;
    const btn = bar?.querySelector<HTMLElement>(`[data-tab="${cat}"]`);
    if (!bar || !btn || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [cat]);
  const [lead, setLead] = useState(0); // left-most visible card
  const [hover, setHover] = useState<number | null>(null);
  const featured = hover ?? lead;

  // The pinned section is tall enough to cover the sideways travel at H_SPEED.
  useEffect(() => {
    const measure = () => {
      const t = track.current;
      const v = viewportEl.current;
      if (!t || !v) return;
      const d = Math.max(0, t.scrollWidth - v.clientWidth);
      dist.set(d);
      setHeight(`calc(100vh + ${Math.round(d / H_SPEED)}px)`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    if (viewportEl.current) ro.observe(viewportEl.current);
    return () => ro.disconnect();
  }, [dist]);

  const { scrollYProgress: p } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const x = useTransform([p, dist], ([a, d]: number[]) => -a * d);

  const sectionTop = () => (outer.current ? outer.current.getBoundingClientRect().top + window.scrollY : 0);

  useMotionValueEvent(p, "change", (v) => {
    const ci = Math.min(Math.max(Math.round(v * LAST), 0), LAST);
    setLead((l) => (l === ci ? l : ci));
    setCat((c) => (c === ci ? c : ci));
  });

  // Category ci sits at scroll progress ci / LAST.
  const goToCategory = (ci: number) => smoothScrollTo(sectionTop() + (ci / LAST) * (dist.get() / H_SPEED));
  const step = (d: number) => goToCategory(Math.min(Math.max(cat + d, 0), LAST));

  return (
    <section ref={outer} id="ecosystem" style={{ height }} className="relative border-t border-teal-mist bg-surface">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
      <div className="mx-auto w-full max-w-6xl border-x border-teal-mist">
        {/* Header */}
        <motion.div initial="hidden" whileInView="show" viewport={viewport} className="border-b border-teal-mist px-4 pb-5 pt-5 text-center sm:px-6 sm:pb-8 sm:pt-8">
          <motion.span variants={fadeUp} className="inline-block rounded-full border border-teal-mist px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
            Technology Ecosystem
          </motion.span>

          <h2 className="mt-4 text-3xl font-normal leading-[1.15] tracking-tight sm:mt-6 sm:text-5xl">
            {[
              [["The", "ink"], ["Technologies", "ink"]],
              [["Behind", "ink"], ["Enterprise", "mute"], ["Innovation.", "mute"]],
            ].map((line, li) => (
              <span key={li} className="block">
                {line.map(([w, tone], wi) => (
                  <span key={w} className="inline-block overflow-hidden pb-[0.12em] align-top">
                    <motion.span
                      variants={revealWord}
                      custom={0.15 + li * 0.2 + wi * 0.08}
                      className={`inline-block ${tone === "mute" ? "text-slate-400" : ""}`}
                    >
                      {w}
                      {wi < line.length - 1 ? "\u00A0" : ""}
                    </motion.span>
                  </span>
                ))}
              </span>
            ))}
          </h2>

          {/* Tabs */}
          <motion.div variants={fadeUp} custom={3} className="mx-auto mt-5 flex max-w-full justify-center sm:mt-8">
            <div ref={tabsEl} className="flex gap-1 overflow-x-auto rounded-xl border border-teal-mist bg-surface p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {ecosystem.map((c, ci) => (
                <button
                  key={c.cat}
                  data-tab={ci}
                  onClick={() => goToCategory(ci)}
                  className={`relative shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs transition-colors ${ci === cat ? "text-offwhite" : "text-slate-500 hover:text-ink"}`}
                >
                  {ci === cat && <motion.span layoutId="eco-tab" className="absolute inset-0 rounded-lg bg-teal" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{c.cat}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Card row */}
        <div ref={viewportEl} className="overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex will-change-transform">
          {ecoCards.map((c, i) => {
            const isF = i === featured;
            return (
              <motion.article
                key={c.cat}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: Math.min(i, 3) * 0.08 }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="w-[86%] shrink-0 border-r border-teal-mist p-3 sm:w-1/2 lg:w-1/3"
              >
                <motion.div
                  animate={{ y: isF ? -6 : 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative flex h-[clamp(240px,calc(100vh_-_410px),320px)] flex-col overflow-hidden rounded-xl border p-5 transition-[box-shadow,border-color] duration-500 lg:h-[clamp(240px,calc(100vh_-_460px),320px)] ${
                    isF ? "border-transparent shadow-[0_34px_40px_-26px_#000000]" : "border-offwhite bg-offwhite"
                  }`}
                >
                  <motion.div aria-hidden className="absolute inset-0" style={{ background: FEATURED_BG }} initial={false} animate={{ opacity: isF ? 1 : 0 }} transition={{ duration: 0.5 }} />
                  <div className="relative flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors duration-500 ${isF ? "bg-slate-400 text-white" : "bg-teal-mist text-teal-deep"}`}>
                        {c.short}
                      </span>
                      <span className={`font-mono text-[11px] transition-colors duration-500 ${isF ? "text-ink/70" : "text-slate-400"}`}>
                        {String(i + 1).padStart(2, "0")} / {String(ecoCards.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className={`mt-4 text-xl font-medium tracking-tight transition-colors duration-500 sm:text-2xl ${isF ? "text-white" : "text-ink"}`}>{c.cat}</h3>

                    {/* Every technology in this category */}
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {c.items.map(([name, desc]) => (
                        <li
                          key={name}
                          title={desc}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-500 ${
                            isF ? "border-slate-400 bg-surface text-ink" : "border-teal-mist bg-surface text-teal-deep"
                          }`}
                        >
                          {name}
                        </li>
                      ))}
                    </ul>

                    <div className={`mt-auto flex items-center gap-2 pt-4 transition-colors duration-500 ${isF ? "text-ink/70" : "text-slate-500"}`}>
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                        <path d="M7 3h7l5 5v13H7zM14 3v5h5" />
                      </svg>
                      <p className="text-[10px] leading-snug">
                        {c.items.length} {c.items.length === 1 ? "technology" : "technologies"} · Technology Ecosystem
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.article>
            );
          })}
        </motion.div>
        </div>

        {/* Row controls */}
        <div className="relative flex items-center justify-between border-t border-teal-mist px-6 py-4">
          <motion.span aria-hidden style={{ scaleX: p, originX: 0 }} className="absolute inset-x-0 -top-px h-0.5 bg-teal" />
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
            {ecosystem[cat].cat} · {ecosystem[cat].items.length} {ecosystem[cat].items.length === 1 ? "technology" : "technologies"}
          </p>
          <div className="flex gap-2">
            <button onClick={() => step(-1)} aria-label="Previous" className="grid h-9 w-9 place-items-center rounded-full border border-teal-mist text-ink transition hover:border-ink">←</button>
            <button onClick={() => step(1)} aria-label="Next" className="grid h-9 w-9 place-items-center rounded-full bg-teal text-offwhite transition hover:bg-teal-deep">→</button>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
