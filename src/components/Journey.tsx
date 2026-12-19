"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { setScrollLocked } from "@/lib/animations";

type Step = { dates: string; role: string; company: string; text: string; location?: string; client?: string; bullets?: string[]; tech?: string[]; focus?: string[]; year: string; logo: string; fit: { w: number; h: number }; colors: [string, string] };

// Career history, oldest first. `colors` = the card's colours when it is "on" (inactive cards are black & white).
const steps: Step[] = [
  {
    dates: "August 2007 – January 2010",
    role: "Software Engineer",
    company: "CGI",
    year: "2007",
    logo: "/images/logos/cgi.png",
    fit: { w: 44, h: 52 },
    colors: ["#E31937", "#3A0710"],
    location: "Bengaluru, India",
    text: "Developed enterprise Java/J2EE applications for a BELL Canada telecommunications client.",
    bullets: [
      "Built interfaces for the Max+ module using JSP, HTML, CSS, and JavaScript.",
      "Implemented business logic using Java, WebFlows, and Page Flows.",
      "Supported automated builds and deployments using Ant and Jenkins.",
      "Performed unit testing, defect fixes, code reviews, and system/UAT support.",
    ],
  },
  {
    dates: "September 2010 – August 2012",
    role: "Senior Software Engineer",
    company: "ACI Worldwide",
    year: "2010",
    logo: "/images/logos/aci.png",
    fit: { w: 40, h: 62 },
    colors: ["#2E6BFF", "#0A1A4A"],
    location: "Bengaluru, India",
    text: "Worked on enterprise banking and enrollment applications, contributing to secure, high-performance transaction processing.",
    bullets: [
      "Designed and developed Java/J2EE and Spring-based components.",
      "Built enterprise integrations using CXF Web Services.",
      "Performed JUnit and Mockito testing.",
      "Supported IBM WebSphere deployments and production defect resolution.",
    ],
  },
  {
    dates: "August 2012 – January 2015",
    role: "Senior Developer",
    company: "Standard Chartered Bank",
    year: "2012",
    logo: "/images/logos/standard-chartered.png",
    fit: { w: 64, h: 50 },
    colors: ["#0BA360", "#0B3D91"],
    location: "Singapore · On-site",
    text: "Developed AML compliance applications supporting transaction monitoring, customer screening, and regulatory reporting.",
    bullets: [
      "Built Java/J2EE applications using Java 6/7, Spring Framework, and Hibernate.",
      "Developed SOAP and REST web services.",
      "Implemented security, auditing, logging, and access-control frameworks.",
      "Worked with Oracle/DB2 databases and optimized high-volume transaction processing.",
    ],
  },
  {
    dates: "March 2015 – September 2018",
    role: "Technology Lead",
    company: "Infosys",
    year: "2015",
    logo: "/images/logos/infosys.png",
    fit: { w: 48, h: 44 },
    colors: ["#1AA3E8", "#062E4F"],
    location: "United States · On-site",
    client: "Apple",
    text: "Led technology delivery and enterprise application development for global Apple Retail initiatives.",
    bullets: [
      "Architected cloud-ready Java/J2EE and Spring Boot microservices.",
      "Supported product lookup, reservations, and appointment scheduling.",
      "Led application modernization and relational-to-NoSQL data migration.",
      "Improved API response times by approximately 30%.",
      "Led engineering teams, Agile delivery, CI/CD, and DevOps practices.",
      "Contributed to approximately 25% fewer production defects.",
    ],
  },
  {
    dates: "December 2018 – February 2024",
    role: "Technology Lead",
    company: "Wells Fargo",
    year: "2018",
    logo: "/images/logos/wells-fargo.png",
    fit: { w: 30, h: 70 },
    colors: ["#D71E28", "#5A0A10"],
    text: "",
    bullets: [
      "Led commercial lending banking technology initiatives.",
      "Modernized legacy applications into cloud-native Java microservices.",
      "Designed distributed systems and API-first architectures.",
      "Led engineering teams, architecture decisions, CI/CD, and DevSecOps.",
      "Focused on scalability, security, reliability, and enterprise integration.",
    ],
    tech: ["Java", "Spring Boot", "Microservices", "Pivotal Cloud Foundry (PCF)", "REST APIs", "Distributed Systems", "Agile", "CI/CD", "DevSecOps"],
  },
  {
    dates: "February 2024 – Present",
    role: "Executive Director",
    company: "Wells Fargo",
    year: "2024",
    logo: "/images/logos/wells-fargo.png",
    fit: { w: 30, h: 70 },
    colors: ["#FFCD41", "#D71E28"],
    location: "Bengaluru, India · Hybrid",
    text: "Technology strategy, architecture, and transformation across mission-critical banking platforms in regulated financial services.",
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

/* One card per company: back-to-back roles at the same company share a card (e.g. Wells Fargo). */
type Group = { company: string; logo: string; fit: Step["fit"]; colors: Step["colors"]; year: string; dates: string; entries: Step[] };
const groups: Group[] = steps.reduce<Group[]>((acc, s) => {
  const last = acc[acc.length - 1];
  if (last && last.company === s.company) {
    last.entries.push(s);
    last.colors = s.colors;                                   // use the latest role's colours
    last.dates = `${last.entries[0].dates.split(" – ")[0]} – ${s.dates.split(" – ")[1]}`;
  } else {
    acc.push({ company: s.company, logo: s.logo, fit: s.fit, colors: s.colors, year: s.year, dates: s.dates, entries: [s] });
  }
  return acc;
}, []);

/* ---------- Tuning ---------- */
const CARD_H = 0.3; // card height, as a share of the column height
const GAP = 0.035; // gap between cards, as a share of the column height
const SCROLL_PER_CARD = 55; // vh of page scrolling per card
const BEND = 0.55; // how strongly the column bends with scroll speed (0 = never bends)
const BEND_SPEED = 2.4; // scroll speed (px per ms) that gives the full bend

/* ---------- Detail window: opens when a card (or an index entry) is clicked ---------- */
function Tags({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded-full border border-teal-mist px-2.5 py-1 text-[11px] text-ink/80">{t}</li>
      ))}
    </ul>
  );
}

function DetailWindow({ index, onClose, onGo }: { index: number; onClose: () => void; onGo: (i: number) => void }) {
  const g = groups[index];
  const n = groups.length;
  const panel = useRef<HTMLDivElement>(null);

  // keyboard: Esc closes, arrows browse; lock the page behind it
  useEffect(() => {
    setScrollLocked(true);
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onGo((index + 1) % n);
      if (e.key === "ArrowLeft") onGo((index - 1 + n) % n);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, n, onClose, onGo]);
  useEffect(() => () => setScrollLocked(false), []);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-offwhite/80 p-4 backdrop-blur-md sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${g.company} details`}
        tabIndex={-1}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-surface shadow-[0_40px_120px_rgba(0,0,0,0.8)] outline-none"
      >
        {/* Header: logo panel + colour band (same look as the card) */}
        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="relative flex h-44 items-center justify-center bg-[radial-gradient(120%_100%_at_50%_0%,#FFFFFF_0%,#F1F2F6_100%)] sm:h-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.logo} alt={`${g.company} logo`} className="object-contain drop-shadow-[0_8px_14px_rgba(15,20,40,0.14)]" style={{ maxWidth: `${Math.min(70, g.fit.w * 1.1)}%`, maxHeight: `${g.fit.h}%` }} />
              <p className="absolute left-5 top-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C8AA5]">
                {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </p>
            </div>
            <div className="flex items-end justify-between gap-4 px-6 py-5 text-white" style={{ background: `linear-gradient(120deg, ${g.colors[1]} 0%, ${g.colors[0]} 100%)` }}>
              <div className="min-w-0">
                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{g.company}</h3>
                <p className="mt-0.5 text-sm text-white/85">{g.entries.map((e) => e.role).join(" → ")}</p>
              </div>
              <p className="shrink-0 text-right text-xs font-semibold uppercase tracking-[0.14em] text-white/80">{g.dates}</p>
            </div>

            {/* Body: every role at this company, latest first */}
            <div className="space-y-8 px-6 py-7 sm:px-8">
              {[...g.entries].reverse().map((e, k) => (
                <section key={e.dates} className={g.entries.length > 1 ? `border-l-2 pl-5 ${k === 0 ? "border-teal" : "border-teal-mist"}` : ""}>
                  {k > 0 && <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Previous role at {g.company}</p>}
                  <h4 className="text-xl font-semibold">{e.role}</h4>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">{e.dates}</p>
                  {(e.location || e.client) && (
                    <p className="mt-1 text-sm text-slate-400">
                      {e.location}
                      {e.location && e.client && " · "}
                      {e.client && <>Client: <span className="text-ink/90">{e.client}</span></>}
                    </p>
                  )}
                  {e.text && <p className="mt-3 leading-relaxed text-slate-500">{e.text}</p>}
                  {e.bullets && (
                    <ul className="mt-3 space-y-1.5 text-[15px] leading-snug text-slate-500">
                      {e.bullets.map((t) => (
                        <li key={t} className="relative pl-4 before:absolute before:left-0 before:top-[0.55em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-teal">{t}</li>
                      ))}
                    </ul>
                  )}
                  {e.tech && (<><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Key technologies</p><Tags items={e.tech} /></>)}
                  {e.focus && (<><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Key focus areas</p><Tags items={e.focus} /></>)}
                </section>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer: browse */}
        <div className="sticky bottom-0 flex items-center justify-between border-t border-white/10 bg-surface/95 px-6 py-3 backdrop-blur">
          <button onClick={() => onGo((index - 1 + n) % n)} className="rounded-full border border-teal-mist px-4 py-2 text-xs font-medium text-ink transition hover:border-white/40">
            ← {groups[(index - 1 + n) % n].company}
          </button>
          <button onClick={() => onGo((index + 1) % n)} className="rounded-full border border-teal-mist px-4 py-2 text-xs font-medium text-ink transition hover:border-white/40">
            {groups[(index + 1) % n].company} →
          </button>
        </div>

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-offwhite/70 text-lg leading-none text-ink backdrop-blur transition hover:bg-offwhite"
        >
          ×
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Phones & tablets: compact vertical timeline, tap a card for the details ---------- */
function MobileTimeline() {
  const [shown, setShown] = useState<number | null>(null);
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 lg:hidden">
      <p className="eyebrow">Career</p>
      <h2 className="mt-3 text-4xl font-extrabold tracking-tight">Professional Journey</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-500">
        Nearly two decades across banking, financial services, retail, and telecommunications.
      </p>

      <ol className="relative mt-8 space-y-4 before:absolute before:bottom-6 before:left-[7px] before:top-6 before:w-px before:bg-gradient-to-b before:from-teal before:to-teal-mist">
        {steps.map((s, i) => {
          const isOpen = shown === i;
          return (
            <motion.li key={s.dates} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.5 }} className="relative pl-7">
              <span aria-hidden className={`absolute left-0 top-7 h-[15px] w-[15px] rounded-full border-4 border-offwhite ${isOpen ? "bg-teal shadow-[0_0_12px_2px_rgba(45,212,191,0.6)]" : "bg-teal-deep"}`} />
              <div className={`rounded-2xl border bg-surface transition-colors ${isOpen ? "border-teal" : "border-teal-mist"}`}>
                <button type="button" onClick={() => setShown(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-4 text-left">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.logo} alt="" className="max-h-full max-w-full object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-tight">{s.role}</span>
                    <span className="block text-xs text-slate-500">{s.company}</span>
                    <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-teal">{s.dates}</span>
                  </span>
                  <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                      <div className="border-t border-teal-mist px-4 py-4 text-[13px] leading-relaxed text-slate-500">
                        {s.location && <p className="text-xs text-slate-400">{s.location}</p>}
                        {s.client && <p className="mt-0.5 text-xs text-ink/80">Client: {s.client}</p>}
                        {s.text && <p className="mt-2">{s.text}</p>}
                        {s.bullets && (
                          <ul className="mt-2 list-disc space-y-1 pl-4 marker:text-teal">
                            {s.bullets.map((t) => <li key={t}>{t}</li>)}
                          </ul>
                        )}
                        {s.tech && <Tags items={s.tech} />}
                        {s.focus && <Tags items={s.focus} />}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Journey() {
  const reduce = useReducedMotion() ?? false;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const activeRef = useRef(0);

  // Scroll-driven, looping card column that bends with scroll speed
  useEffect(() => {
    const sec = section.current, col = column.current;
    if (!sec || !col) return;
    const n = groups.length;
    let raf = 0, visible = false, lastOff = NaN, lastT = 0, bend = 0, bendTarget = 0;

    const frame = (now: number) => {
      raf = 0;
      const H = col.clientHeight;
      const ch = H * CARD_H, pitch = ch + H * GAP, L = n * pitch;
      const r = sec.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight);
      const prog = Math.min(1, Math.max(0, -r.top / travel));
      // progress 0 -> first job in the middle, 1 -> current role in the middle
      const off = prog * (n - 1) * pitch - (H / 2 - ch / 2);

      // bend follows the scroll speed, eased
      if (!Number.isNaN(lastOff) && now > lastT) {
        const v = (off - lastOff) / (now - lastT);
        bendTarget = reduce ? 0 : Math.max(-1, Math.min(1, v / BEND_SPEED));
      }
      lastOff = off;
      lastT = now;
      bend += (bendTarget - bend) * 0.14;
      bendTarget *= 0.85; // relaxes back to straight when scrolling stops

      let best = 0, bestD = Infinity;
      for (let i = 0; i < n; i++) {
        const el = cards.current[i];
        if (!el) continue;
        // wrap around so the column never ends
        let y = (((i * pitch - off) % L) + L) % L;
        if (y > H + pitch * 0.5) y -= L;
        const dC = Math.abs(y + ch / 2 - H / 2);
        if (dC < bestD) { bestD = dC; best = i; }
        // width at the card's top and bottom edge: >1 wider, <1 narrower (hourglass / barrel)
        const w = (yy: number) => { const d = (yy - H / 2) / (H / 2); return 1 + bend * BEND * (d * d - 0.35); };
        const wt = w(y), wb = w(y + ch), m = Math.max(wt, wb, 0.2);
        const lt = ((1 - wt / m) / 2) * 100, lb = ((1 - wb / m) / 2) * 100;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scaleX(${m.toFixed(4)})`;
        el.style.clipPath = `polygon(${lt.toFixed(2)}% 0, ${(100 - lt).toFixed(2)}% 0, ${(100 - lb).toFixed(2)}% 100%, ${lb.toFixed(2)}% 100%)`;
        el.style.height = `${ch}px`;
      }
      if (best !== activeRef.current) { activeRef.current = best; setActive(best); }
      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(sec);
    raf = requestAnimationFrame(frame);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [reduce]);

  const cur = groups[active];

  return (
    <section
      id="journey"
      ref={section}
      className="relative border-t border-teal-mist bg-offwhite lg:[height:var(--journey-h)]"
      style={{ ["--journey-h" as string]: `calc(100vh + ${(groups.length - 1) * SCROLL_PER_CARD}vh)` }}
    >
      {/* ===== Desktop: pinned stage ===== */}
      <div ref={stage} className="sticky top-0 hidden h-screen overflow-hidden pt-20 lg:block">
        <div className="relative mx-auto grid h-full max-w-[1400px] grid-cols-[1.45fr_minmax(250px,28vw)_minmax(170px,0.55fr)] gap-10 px-8 pb-8 pt-6">
          {/* Left: title, intro, current role */}
          <div className="flex min-w-0 flex-col">
            <p className="text-[11px] font-medium text-slate-400">Jayaprakash · Career</p>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 text-[clamp(2rem,3.3vw,3.6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em]"
            >
              Professional
              <br />
              Journey
            </motion.h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500 [@media(max-height:820px)]:hidden">
              Nearly two decades in enterprise technology, software engineering, architecture, and digital transformation, across global
              banking, financial services, retail, and telecommunications.
            </p>

            <div className={`mt-auto pb-8 ${cur.entries.length > 1 ? "max-w-[40rem]" : cur.entries.some((e) => e.bullets) ? "max-w-[30rem]" : "max-w-sm"}`}>
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
                  <p className="text-lg font-semibold leading-snug">{cur.company}</p>
                  <div className={`mt-3 grid gap-x-8 gap-y-4 ${cur.entries.length > 1 ? "grid-cols-2" : ""}`}>
                    {[...cur.entries].reverse().map((e, k) => (
                      <div key={e.dates} className={cur.entries.length > 1 ? `border-l pl-3 ${k === 0 ? "border-teal" : "border-teal-mist"}` : ""}>
                        {k > 0 && <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">Previous role at {cur.company}</p>}
                        <p className={`font-semibold ${k === 0 ? "text-[15px]" : "text-[13px]"}`}>{e.role}</p>
                        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-teal">{e.dates}</p>
                        {e.location && <p className="mt-0.5 text-[11px] text-slate-400">{e.location}</p>}
                        {e.client && <p className="mt-1 text-[11px] text-ink/80"><span className="text-slate-400">Client:</span> {e.client}</p>}
                        {e.text && <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{e.text}</p>}
                        {e.bullets && (
                          <ul className="mt-2 space-y-1 text-[12px] leading-snug text-slate-500">
                            {e.bullets.map((t) => (
                              <li key={t} className="relative pl-3 before:absolute before:left-0 before:top-[0.55em] before:h-1 before:w-1 before:rounded-full before:bg-teal">{t}</li>
                            ))}
                          </ul>
                        )}
                        {(e.focus ?? e.tech) && (
                          <>
                            {e.tech && <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">Key technologies</p>}
                            <ul className="mt-1.5 flex flex-wrap gap-1">
                              {(e.focus ?? e.tech)!.map((f) => (
                                <li key={f} className="rounded-full border border-teal-mist px-2 py-0.5 text-[10px] text-ink/80">{f}</li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex gap-12 pb-16 text-[10px] leading-relaxed">
              <div><p className="text-slate-400">Started</p><p className="font-medium">August 2007</p></div>
              <div><p className="text-slate-400">Today</p><p className="font-medium">Executive Director, Wells Fargo</p></div>
            </div>
          </div>

          {/* Centre: the looping, bending card column */}
          <div ref={column} className="relative h-full">
            {groups.map((s, i) => {
              const on = i === active;
              return (
                <div
                  key={i}
                  ref={(el) => { cards.current[i] = el; }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${s.company} details`}
                  onClick={() => setOpen(i)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(i); } }}
                  className="group absolute inset-x-0 top-0 origin-center cursor-pointer outline-none will-change-transform focus-visible:[&>div]:ring-2 focus-visible:[&>div]:ring-teal"
                >
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[4px] bg-white transition-[filter] duration-500 [filter:grayscale(1)_brightness(0.55)_contrast(1.05)] group-hover:[filter:none]"
                    style={on ? { filter: "none" } : undefined}
                  >
                    {/* The company logo is the card's image, on a soft white panel */}
                    <div className="absolute inset-x-0 bottom-[30%] top-0 bg-[radial-gradient(120%_100%_at_50%_0%,#FFFFFF_0%,#F1F2F6_100%)]">
                      <span aria-hidden className="absolute inset-0 opacity-[0.5] [background-image:radial-gradient(#D9DCE5_1px,transparent_1.2px)] [background-size:14px_14px] [mask-image:radial-gradient(70%_70%_at_50%_50%,transparent_35%,#000_100%)]" />
                      <span aria-hidden className="absolute inset-[6px] rounded-[3px]" style={{ boxShadow: "inset 0 0 0 1px rgba(15,20,40,0.06)" }} />
                      <div className="absolute inset-0 flex items-center justify-center pt-[4%]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={s.logo}
                          alt={`${s.company} logo`}
                          draggable={false}
                          className="object-contain drop-shadow-[0_6px_10px_rgba(15,20,40,0.12)] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                          style={{ maxWidth: `${s.fit.w}%`, maxHeight: `${s.fit.h}%` }}
                        />
                      </div>
                    </div>
                    <p className="absolute left-[5%] top-[7%] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C8AA5]">
                      {String(i + 1).padStart(2, "0")} / {String(groups.length).padStart(2, "0")}
                    </p>
                    {/* hover hint */}
                    <span className="absolute right-[4%] top-[6%] translate-y-1 rounded-full bg-[#0A0F1E]/80 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      View details ↗
                    </span>
                    {/* Info band in the company's colours */}
                    <div
                      className="absolute inset-x-0 bottom-0 flex h-[30%] items-center justify-between gap-3 overflow-hidden px-[5%] text-white shadow-[0_-1px_0_rgba(255,255,255,0.25)_inset]"
                      style={{ background: `linear-gradient(120deg, ${s.colors[1]} 0%, ${s.colors[0]} 100%)` }}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[clamp(0.95rem,1.35vw,1.35rem)] font-extrabold leading-tight tracking-tight">{s.company}</p>
                        <p className="truncate text-[11px] font-medium text-white/80">{s.entries.map((e) => e.role).join(" → ")}</p>
                      </div>
                      <span className="shrink-0 text-[clamp(1.6rem,2.6vw,2.8rem)] font-extrabold leading-none tracking-[-0.04em] text-white/35">{s.year}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: index + preview */}
          <div className="flex min-w-0 flex-col items-end text-right">
            <p className="text-[11px] font-medium text-slate-400">Index</p>
            <div className="mb-auto mt-auto flex flex-col items-end gap-4">
              <ol className="space-y-1.5 text-[12px]">
                {groups.map((s, i) => (
                  <li key={i}>
                    <button
                      onClick={() => setOpen(i)}
                      className={`whitespace-nowrap transition-colors duration-300 hover:text-ink ${i === active ? "font-semibold text-ink" : "text-slate-400"}`}
                    >
                      {s.company}
                      <span className="ml-2 tabular-nums text-[10px] text-slate-400">{s.year}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-[3px] bg-surface">
                <AnimatePresence>
                  <motion.span key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0 flex items-center justify-center bg-white p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cur.logo} alt="" className="max-h-full max-w-full object-contain" />
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
            <p className="text-[10px] text-slate-400">2007 — Today</p>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {open !== null && <DetailWindow index={open} onClose={() => setOpen(null)} onGo={setOpen} />}
      </AnimatePresence>

      {/* ===== Phones & tablets: vertical timeline ===== */}
      <MobileTimeline />
    </section>
  );
}
