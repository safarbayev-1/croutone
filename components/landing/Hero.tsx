"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { motion } from "motion/react"
import { useLang } from "@/components/i18n"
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
  const orbits = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const sky = orbits.current!
    const hero = ref.current!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = true
    const sync = () => {
      const pause = !visible || reduce.matches
      if (pause) sky.pauseAnimations()
      else sky.unpauseAnimations()
      hero.classList.toggle("is-paused", pause)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(hero)
    reduce.addEventListener("change", sync)
    sync()
    return () => {
      observer.disconnect()
      reduce.removeEventListener("change", sync)
    }
  }, [])

  const words = t("Know the cost of every promise.", "Har bir va’daning narxini biling.").split(" ")

  return (
    <section ref={ref} className="lx-hero relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24">
      <div className="lx-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      {/* planet + orbits */}
      <div className="lx-planet pointer-events-none absolute left-1/2 top-[92%] -translate-x-1/2">
        <div className="relative grid place-items-center">
          <div className="mars-halo absolute size-[min(170vw,1500px)]" />
          <svg ref={orbits} viewBox="-700 -260 1400 520" className="absolute w-[min(190vw,2100px)] max-w-none overflow-visible" aria-hidden>
            {ORBITS.map((o, i) => (
              <g key={i} transform={`rotate(${o.tilt})`}>
                <ellipse id={`orbit-${i}`} className={"orbit-path" + (i === 2 ? " on" : "")} rx={o.rx} ry={o.ry} />
                <g>
                  <animateMotion dur={`${o.dur}s`} repeatCount="indefinite" rotate="0" path={`M ${o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${-o.rx} 0 A ${o.rx} ${o.ry} 0 1 1 ${o.rx} 0`} />
                  <circle r="5" fill={i === 0 ? "#e0b000" : SUPPLIERS[i].hue} />
                  <circle r="14" fill={i === 0 ? "#e0b000" : SUPPLIERS[i].hue} opacity=".18" />
                  <text fontSize="11" fill="rgba(38,53,49,.85)" className="lx-mono" dy="-14" textAnchor="middle">
                    {SUPPLIERS[i].vendor}
                  </text>
                </g>
              </g>
            ))}
          </svg>
          <div className="mars size-[min(130vw,1150px)]">
            <div className="mars-surface" />
            <div className="mars-shade" />
          </div>
        </div>
      </div>

      {/* words */}
      <div className="lx-headline relative z-10 mx-auto -mt-[6vh] max-w-5xl px-6 text-center">
        <h1 className="lx-display text-[clamp(2.6rem,7.4vw,6.6rem)] font-medium leading-[0.95]">
          {words.map((w, i) => (
            <motion.span
              key={w + i}
              className={"mr-[0.22em] inline-block " + (i >= words.length - 2 ? "lx-grad" : "")}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.04 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.45 }}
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
          transition={{ delay: 0.4, duration: 0.45 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/dashboard" className="lx-cta rounded-full px-6 py-3 text-sm font-semibold">
            {t("Launch the dashboard", "Boshqaruv paneliga o‘tish")} →
          </Link>
          <a href="#drain" className="lx-ghost rounded-full px-6 py-3 text-sm font-medium">
            {t("See how it works", "Qanday ishlaydi")}
          </a>
        </motion.div>
      </div>

      <div className="scroll-cue lx-mono absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-[var(--lx-faint)]">
        {t("Scroll", "Pastga")} ↓
      </div>
    </section>
  )
}
