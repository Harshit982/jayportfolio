"use client";

import Image from "next/image";
import { createContext, useContext, useRef, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { fadeUp, scaleIn, stagger } from "@/lib/animations";

const tags = [
  { t: "Strategy", cls: "right-[6%] top-[22%]", dark: true },
  { t: "Leadership", cls: "right-[-2%] top-[30%]", dark: false },
  { t: "Mentoring", cls: "right-[4%] top-[41%]", dark: true },
  { t: "Execution", cls: "right-[-4%] top-[52%]", dark: false, accent: true },
  { t: "Growth Planning", cls: "right-[2%] top-[62%]", dark: true },
];

const ticker = ["Strategy", "Leadership", "Execution", "Mentoring", "Growth"];

const social = [
  <path key="f" d="M14 8h2V5h-2.5C11 5 10 6.5 10 8.5V10H8v3h2v6h3v-6h2.2l.5-3H13V8.7c0-.5.3-.7 1-.7z" />,
  <path key="x" d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" fill="none" />,
  <g key="i" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="5" width="14" height="14" rx="4" /><circle cx="12" cy="12" r="3.2" /></g>,
  <g key="w" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 19l1.2-3.6A7 7 0 1 1 9 18z" /></g>,
];

/* ---------- Parallax ---------- */

type Ctx = { p: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; off: boolean };
const ParallaxCtx = createContext<Ctx | null>(null);

/**
 * A layer that moves with scroll and with the pointer.
 * speed: px moved by the time the hero has scrolled away (+ = slower than the page / farther, - = faster / nearer).
 * depth: px moved at the pointer's edge (negative moves against the pointer, reading as background).
 * slide: horizontal px moved over the scroll.
 */
function Layer({
  speed = 0,
  depth = 0,
  slide = 0,
  spin = 0,
  fade = false,
  className,
  children,
}: {
  speed?: number;
  depth?: number;
  slide?: number;
  spin?: number;
  fade?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { p, mx, my, off } = useContext(ParallaxCtx)!;
  const y = useTransform([p, my], ([s, m]: number[]) => (off ? 0 : s * speed + m * depth));
  const x = useTransform([p, mx], ([s, m]: number[]) => (off ? 0 : s * slide + m * depth));
  const rotate = useTransform(p, (s) => (off ? 0 : s * spin));
  const opacity = useTransform(p, [0, 0.9], [1, fade && !off ? 0.15 : 1]);
  return (
    <motion.div style={{ x, y, rotate, opacity }} className={`will-change-transform ${className ?? ""}`}>
      {children}
    </motion.div>
  );
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 1c.6 6.4 4.6 10.4 11 11-6.4.6-10.4 4.6-11 11-.6-6.4-4.6-10.4-11-11 6.4-.6 10.4-4.6 11-11z" />
    </svg>
  );
}

const dots = "bg-[radial-gradient(#ACD8D5_1.6px,transparent_1.6px)] [background-size:22px_22px] [mask-image:radial-gradient(closest-side,#000,transparent)]";

/* ---------- Hero ---------- */

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mouseSpring = { stiffness: 35, damping: 24, mass: 1 };
  const mx = useSpring(rawX, mouseSpring);
  const my = useSpring(rawY, mouseSpring);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rawX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    rawY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <ParallaxCtx.Provider value={{ p, mx, my, off: reduce }}>
      <section id="home" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="relative overflow-hidden pt-20">
        {/* ===== Background layers (far) ===== */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Layer speed={80} depth={-8} className="absolute inset-x-0 bottom-[-340px] flex justify-center">
            <div className="h-[980px] w-[980px] rounded-full border border-dashed border-teal-mist" />
          </Layer>
          <Layer speed={55} depth={-4} className="absolute inset-x-0 bottom-[-200px] flex justify-center">
            <div className="h-[700px] w-[700px] rounded-full border border-teal-mist" />
          </Layer>

          <Layer speed={70} depth={-10} className="absolute left-[3%] top-[16%]">
            <div className={`h-48 w-64 ${dots}`} />
          </Layer>

          <Layer speed={40} depth={12} spin={40} className="absolute left-[12%] top-[58%] text-teal">
            <Sparkle className="h-5 w-5" />
          </Layer>
          <Layer speed={-25} depth={14} spin={-40} className="absolute right-[18%] top-[16%] text-teal-deep">
            <Sparkle className="h-4 w-4" />
          </Layer>
        </div>

        {/* ===== Heading ===== */}
        <Layer speed={90} depth={4} fade className="relative z-10">
          <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-6xl px-6 pt-8 text-center">
            <motion.p variants={fadeUp} className="text-lg font-semibold"></motion.p>
            <motion.h1 variants={fadeUp} custom={1} className="relative mt-2 inline-block text-[2.6rem] font-extrabold leading-none min-[400px]:text-5xl sm:text-7xl lg:text-8xl">
              I&apos;m <span className="text-teal">Jayaprakash</span>
              <span className="absolute -right-12 -top-6 hidden h-24 w-24 sm:block lg:-right-20">
                <motion.svg viewBox="0 0 100 100" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: "linear" }} className="h-full w-full">
                  <defs><path id="c" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
                  <circle cx="50" cy="50" r="30" fill="#03A594" />
                  <text fontSize="9.5" fontWeight="700" fill="#070909" letterSpacing="2.2"><textPath href="#c">AVAILABLE FOR WORK • AVAILABLE FOR WORK •</textPath></text>
                </motion.svg>
                <span className="absolute inset-0 grid place-items-center text-2xl text-white">↗</span>
              </span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="mt-4 text-sm text-slate-500">
              Professional based in India
            </motion.p>
            <motion.ul variants={fadeUp} custom={3} className="mx-auto mt-5 flex max-w-sm flex-wrap justify-center gap-2 md:hidden">
              {tags.map((g) => (
                <li
                  key={g.t}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${g.dark ? "bg-ink text-white" : "border border-ink bg-white text-ink"}`}
                >
                  {g.accent && <span className="text-teal">◆</span>}
                  {g.t}
                </li>
              ))}
            </motion.ul>
          </motion.div>
        </Layer>

        {/* ===== Stage ===== */}
        <div className="relative z-10 mx-auto -mt-2 h-[340px] max-w-6xl px-6 sm:h-[520px] md:h-[560px]">
          {/* Review block (near) */}
          <Layer speed={-35} depth={8} className="absolute left-6 top-[34%] z-10 hidden max-w-[220px] md:block">
            <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4}>
              <span className="text-5xl font-black leading-none text-teal">&ldquo;</span>
              <p className="mt-1 text-sm font-semibold leading-snug">
                Jayaprakash&apos;s remarkable work transformed our vision — highly recommended!
              </p>
              <div className="mt-6 flex -space-x-2">
                {["bg-teal", "bg-teal-deep", "bg-teal-mist", "bg-slate-400"].map((c) => (
                  <span key={c} className={`h-8 w-8 rounded-full border-2 border-offwhite ${c}`} />
                ))}
              </div>
              <p className="mt-3 text-xl font-extrabold text-teal">150+ <span className="text-base text-ink">Reviews (4.9 of 5)</span></p>
              <p className="text-xs text-slate-500">Reviews from valued clients</p>
            </motion.div>
          </Layer>

          {/* Teal circle (behind portrait) */}
          <Layer speed={45} depth={-4} className="absolute inset-x-0 bottom-0 flex justify-center">
            <motion.div variants={scaleIn} initial="hidden" animate="show" className="aspect-square w-[250px] rounded-full bg-teal sm:w-[380px]" />
          </Layer>

          {/* Portrait */}
          <Layer speed={20} depth={6} className="absolute inset-x-0 bottom-0 mx-auto h-full w-[250px] sm:w-[380px]">
            <motion.div variants={scaleIn} initial="hidden" animate="show" className="relative h-full w-full">
              <Image src="/images/avatar.svg" alt="Portrait of Jayaprakash" fill priority className="object-contain object-bottom" />
            </motion.div>
          </Layer>

          {/* Floating tags (nearest) */}
          <div className="absolute inset-0 hidden md:block">
            {tags.map((g, i) => (
              <Layer key={g.t} speed={-45 - i * 10} depth={10 + i * 2} className={`absolute ${g.cls}`}>
                <motion.span
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold ${g.dark ? "bg-ink text-white" : "border border-ink bg-white text-ink"}`}
                >
                  {g.accent && <span className="text-teal">◆</span>}
                  {g.t}
                </motion.span>
              </Layer>
            ))}
          </div>

          {/* Social */}
          <Layer speed={-25} depth={6} className="absolute bottom-24 right-6 hidden text-right md:block">
            <p className="text-xs font-medium text-slate-500">Follow Us On</p>
            <div className="mt-2 flex gap-2">
              {social.map((s, i) => (
                <a key={i} href="#contact" aria-label="social" className="grid h-9 w-9 place-items-center rounded-full border border-ink bg-white transition hover:bg-teal hover:text-white">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">{s}</svg>
                </a>
              ))}
            </div>
          </Layer>

        </div>

        {/* Ticker */}
        <div className="relative z-20 overflow-hidden bg-ink py-4 text-sm font-semibold text-white">
          <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 22, ease: "linear" }} className="flex w-max gap-10">
            {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                {t} <span className="text-teal">✦</span>
              </span>
            ))}
          </motion.div>
        </div>
      </section>
    </ParallaxCtx.Provider>
  );
}
