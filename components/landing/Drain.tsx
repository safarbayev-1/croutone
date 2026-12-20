"use client"

import { useRef, useState } from "react"
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react"
import { useLang } from "@/components/i18n"

/* A pinned scene, two and a half screens tall. Scrolling spends the bank's
   monthly downtime allowance: at 99.99% over 30 days that is 259.2 s.
   Incidents land on a 30-day strip and each one eats into the bar. */
const ALLOW = 259.2
const INCIDENTS = [
  { day: 3, s: 41, who: "Aster AI", hue: "#ffd21c" },
  { day: 9, s: 28, who: "Delta DB", hue: "#3d7bff" },
  { day: 14, s: 63, who: "Halo Host", hue: "#c86ff0" },
  { day: 19, s: 37, who: "Keyway ID", hue: "#34c759" },
  { day: 24, s: 52, who: "Pico Pay", hue: "#ffb224" },
  { day: 28, s: 71, who: "Region A", hue: "#ac3853" },
]

export function Drain() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const [p, setP] = useState(0)
  // Re-render only when the story or incident count changes.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const stage = [0.75, 0.72, 0.63, 0.51, 0.4, 0.39, 0.27, 0.15].find(x => v >= x)
    setP(stage ?? 0)
  })

  /* incidents arrive between 15% and 85% of the scene */
  const shown = INCIDENTS.filter((_, i) => p >= (15 + i * 12) / 100)
  const used = shown.reduce((s, x) => s + x.s, 0)
  const left = ALLOW - used
  const over = left < 0

  const steps = [
    { at: 0, en: "A bank asks your company for 99.99% uptime.", uz: "Bank kompaniyangizdan 99,99% uzluksizlik so‘raydi." },
    { at: 0.15, en: "That leaves 4 minutes 19 seconds of downtime a month.", uz: "Bu oyiga atigi 4 daqiqa 19 soniya uzilish demakdir." },
    { at: 0.4, en: "Your five suppliers fail on their own schedules.", uz: "Beshta provayderingiz o‘z vaqtida ishdan chiqadi." },
    { at: 0.72, en: "Cross the line and the bank is owed $1,000. Who pays?", uz: "Chegaradan oshsangiz, bankka $1,000 qarzdorsiz. Kim to‘laydi?" },
  ]
  const step = [...steps].reverse().find((s) => p >= s.at) ?? steps[0]

  const glow = useTransform(scrollYProgress, [0.6, 0.9], [0, 1])

  return (
    <section id="drain" ref={ref} className="relative h-[250svh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <motion.div style={{ opacity: glow }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(243,209,48,.24),transparent_60%)]" />
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <motion.h2
              key={step.en}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lx-display text-[clamp(2rem,4.6vw,3.8rem)] font-medium leading-[1.02]"
            >
              {t(step.en, step.uz)}
            </motion.h2>
            <div className="mt-8 flex gap-2">
              {steps.map((s) => (
                <span key={s.at} className={"h-1 rounded-full transition-all duration-500 " + (p >= s.at ? "w-10 bg-[var(--lx-mars)]" : "w-4 bg-slate-800/15")} />
              ))}
            </div>
          </div>

          <div className="lx-glass rounded-3xl p-6 sm:p-8">
            <div className="flex items-baseline justify-between">
              <span className="lx-mono text-[11px] uppercase tracking-[0.2em] text-[var(--lx-mute)]">{t("Downtime left this month", "Oy uchun qolgan uzilish")}</span>
              <span className="lx-mono text-[11px] text-[var(--lx-faint)]">SLA 99.99%</span>
            </div>
            <div className={"lx-display mt-3 text-[clamp(3rem,7vw,5.2rem)] font-medium tabular-nums leading-none " + (over ? "text-[#a02a43]" : "")}>
              {over ? "−" : ""}
              {Math.abs(left).toFixed(1)}
              <span className="ml-1 text-[0.4em] text-[var(--lx-mute)]">s</span>
            </div>
            <div className="drain-track mt-6 h-2.5 overflow-hidden rounded-full">
              <motion.div
                className="drain-fill h-full rounded-full"
                data-low={left < ALLOW * 0.35 || undefined}
                animate={{ width: `${Math.max(0, (left / ALLOW) * 100)}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>

            {/* the month */}
            <div className="relative mt-8 h-24">
              <div className="absolute inset-x-0 top-1/2 h-px bg-slate-800/10" />
              {Array.from({ length: 31 }, (_, d) => (
                <span key={d} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-slate-800/15" style={{ left: `${(d / 30) * 100}%` }} />
              ))}
              {INCIDENTS.map((x, i) => {
                const on = shown.includes(x)
                return (
                  <motion.div
                    key={x.day}
                    className="absolute top-1/2"
                    style={{ left: `${(x.day / 30) * 100}%` }}
                    initial={false}
                    animate={{ opacity: on ? 1 : 0, y: on ? "-50%" : "-140%", scale: on ? 1 : 0.4 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  >
                    <span className="block size-3 -translate-x-1/2 rounded-full" style={{ background: x.hue, boxShadow: `0 0 18px ${x.hue}` }} />
                    <span className={"lx-mono absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-[var(--lx-mute)] " + (i % 2 ? "top-5" : "-top-8")}>
                      {x.who} · {x.s}s
                    </span>
                  </motion.div>
                )
              })}
            </div>
            <div className="lx-mono flex justify-between text-[10px] text-[var(--lx-faint)]">
              <span>{t("Day 1", "1-kun")}</span>
              <span>{t("Day 30", "30-kun")}</span>
            </div>

            <motion.div
              initial={false}
              animate={{ opacity: over ? 1 : 0, height: over ? "auto" : 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  { k: t("Bank credit", "Bank kompensatsiyasi"), v: "$1,000", c: "text-[#222d33]" },
                  { k: t("Suppliers cover", "Provayderlar qoplaydi"), v: "−$130", c: "text-[#10685e]" },
                  { k: t("You lose", "Siz yo‘qotasiz"), v: "$870", c: "text-[#a02a43]" },
                ].map((x) => (
                  <div key={x.k} className="rounded-xl bg-white/75 px-2 py-3">
                    <div className={"lx-display text-xl font-medium " + x.c}>{x.v}</div>
                    <div className="mt-1 text-[10px] text-[var(--lx-mute)]">{x.k}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
