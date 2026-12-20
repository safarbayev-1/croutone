"use client"

import Link from "next/link"
import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { useLang } from "@/components/i18n"
import { TextShimmerWave } from "@/components/fx/TextShimmerWave"
import { SUPPLIERS } from "@/lib/engine"

/* Five suppliers on tilted orbits. The ellipses are drawn once; each
   satellite rides its own with animateMotion, so no JS runs per frame. */
const ORBITS = [
  { rx: 330, ry: 92, tilt: -14, dur: 26 },
  { rx: 400, ry: 118, tilt: 8, dur: 34 },
  { rx: 470, ry: 136, tilt: -4, dur: 42 },
  { rx: 545, ry: 150, tilt: 15, dur: 52 },
  { rx: 620, ry: 172, tilt: -10, dur: 64 },
]

export function Hero() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const planetY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"])
  const planetScale = useTransform(scrollYProgress, [0, 1], [1, 1.55])
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-45%"])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const orbitFade = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  const words = t("Know the cost of every promise.", "Har bir va’daning narxini biling.").split(" ")

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24">
      <div className="lx-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      {/* planet + orbits */}
      <motion.div style={{ y: planetY, scale: planetScale }} className="pointer-events-none absolute left-1/2 top-[92%] -translate-x-1/2">
        <div className="relative grid place-items-center">
          <div className="mars-halo absolute size-[min(170vw,1500px)]" />
          <motion.svg style={{ opacity: orbitFade }} viewBox="-700 -260 1400 520" className="absolute w-[min(190vw,2100px)] max-w-none overflow-visible" aria-hidden>
            {ORBITS.map((o, i) => (
              <g key={i} transform={`rotate(${o.tilt})`}>
                <ellipse id={`orbit-${i}`} className={"orbit-path" + (i === 2 ? " on" : "")} rx={o.rx} ry={o.ry} />
                <g>
                  <circle r="5" fill={SUPPLIERS[i].hue}>
                    <animateMotion dur={`${o.dur}s`} repeatCount="indefinite" rotate="0" path={`M ${o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${-o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${o.rx} 0`} />
                  </circle>
                  <circle r="14" fill={SUPPLIERS[i].hue} opacity=".18">
                    <animateMotion dur={`${o.dur}s`} repeatCount="indefinite" path={`M ${o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${-o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${o.rx} 0`} />
                  </circle>
                  <text fontSize="11" fill="rgba(255,255,255,.55)" className="lx-mono" dy="-14" textAnchor="middle">
                    {SUPPLIERS[i].vendor}
                    <animateMotion dur={`${o.dur}s`} repeatCount="indefinite" path={`M ${o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${-o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${o.rx} 0`} />
                  </text>
                </g>
              </g>
            ))}
          </motion.svg>
          <div className="mars size-[min(130vw,1150px)]">
            <div className="mars-surface" />
            <div className="mars-shade" />
          </div>
        </div>
      </motion.div>

      {/* words */}
      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto -mt-[6vh] max-w-5xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="lx-glass lx-mono mx-auto mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--lx-mute)]"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-[var(--lx-mars)]" />
          {t("Financial risk platform · Live demo", "Moliyaviy xavf platformasi · Jonli demo")}
        </motion.div>
        <h1 className="lx-display text-[clamp(2.6rem,7.4vw,6.6rem)] font-medium leading-[0.95]">
          {words.map((w, i) => (
            <motion.span
              key={w + i}
              className={"mr-[0.22em] inline-block " + (i >= words.length - 2 ? "lx-grad" : "")}
              initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.25 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-[clamp(1rem,1.6vw,1.2rem)] leading-relaxed text-[var(--lx-mute)]"
        >
          {t(
            "Croutone turns supplier contracts, uptime promises and money into 12,000 simulated months, so tech companies know what a deal really costs before they sign it.",
            "Croutone provayder shartnomalari, uzluksizlik va’dalari va pulni 12 000 ta sinov oyiga aylantiradi. Texnologiya kompaniyalari bitim haqiqiy narxini imzolashdan oldin biladi.",
          )}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.35, duration: 0.7 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/dashboard" className="lx-cta rounded-full px-6 py-3 text-sm font-semibold">
            {t("Launch the dashboard", "Boshqaruv paneliga o‘tish")} →
          </Link>
          <a href="#drain" className="lx-ghost rounded-full px-6 py-3 text-sm font-medium">
            {t("See how it works", "Qanday ishlaydi")}
          </a>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} className="mt-10 text-sm">
          <TextShimmerWave className="lx-mono tracking-[0.25em] text-[var(--lx-mute)]" duration={1.2} spread={1.4} zDistance={6} scaleDistance={1.05} rotateYDistance={8} shimmerColor="#ff9b70">
            {t("LAW · FINANCE · SIMULATION", "HUQUQ · MOLIYA · SIMULYATSIYA")}
          </TextShimmerWave>
        </motion.div>
      </motion.div>

      <div className="scroll-cue lx-mono absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-[var(--lx-faint)]">
        {t("Scroll", "Pastga")} ↓
      </div>
    </section>
  )
}
