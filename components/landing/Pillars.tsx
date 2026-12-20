"use client"

import { motion } from "motion/react"
import { useLang } from "@/components/i18n"

const reveal = {
  initial: { opacity: 0, y: 50, filter: "blur(10px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: true, margin: "-15% 0px" },
}

/* Law, money, simulation: what Croutone reads, what it counts, what it predicts. */
export function Pillars() {
  const { t } = useLang()

  return (
    <section id="platform" className="relative mx-auto max-w-6xl px-6 py-32">
      <motion.div {...reveal} transition={{ duration: 0.8 }} className="max-w-3xl">
        <div className="lx-mono mb-5 text-[11px] uppercase tracking-[0.25em] text-[var(--lx-mars)]">02 · {t("The platform", "Platforma")}</div>
        <h2 className="lx-display text-[clamp(2rem,4.6vw,3.8rem)] font-medium leading-[1.02]">
          {t("Contracts, money and probability", "Shartnomalar, pul va ehtimollik")} <span className="text-[var(--lx-mute)]">{t("in one place.", "bir joyda.")}</span>
        </h2>
      </motion.div>

      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {/* LAW */}
        <motion.article {...reveal} transition={{ duration: 0.8, delay: 0 }} className="lx-glass group relative overflow-hidden rounded-3xl p-6">
          <Tag n="A" label={t("Law", "Huquq")} hue="#a689ff" />
          <h3 className="lx-display mt-5 text-2xl font-medium">{t("Reads the fine print", "Mayda shriftni o‘qiydi")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--lx-mute)]">
            {t(
              "Pulls the uptime, price and credit out of every supplier clause, quotes the source sentence and flags terms for legal review.",
              "Har bir provayder bandidan uzluksizlik, narx va kompensatsiyani ajratadi, manba gapni keltiradi va yuristga ko‘rsatish uchun belgilaydi.",
            )}
          </p>
          <div className="lx-mono mt-6 rounded-2xl bg-black/40 p-4 text-[12px] leading-relaxed text-[var(--lx-mute)]">
            {t("Aster AI guarantees ", "Aster AI oylik ")}
            <Mark delay={0.3} c="#a689ff">99.8%</Mark>
            {t(" monthly uptime for ", " uzluksizlikni ")}
            <Mark delay={0.6} c="#ffca13">$1,500</Mark>
            {t(" a month. A missed month earns a ", " oylik to‘lov evaziga kafolatlaydi. Buzilgan oy uchun ")}
            <Mark delay={0.9} c="#5ee6ff">10%</Mark>
            {t(" service credit.", " kompensatsiya beriladi.")}
          </div>
        </motion.article>

        {/* MONEY */}
        <motion.article {...reveal} transition={{ duration: 0.8, delay: 0.12 }} className="lx-glass relative overflow-hidden rounded-3xl p-6">
          <Tag n="B" label={t("Finance", "Moliya")} hue="#ffca13" />
          <h3 className="lx-display mt-5 text-2xl font-medium">{t("Follows every dollar", "Har bir dollarni kuzatadi")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--lx-mute)]">
            {t(
              "Bills, currency swings, price shocks and credits, netted month by month so the uncovered gap is never a surprise.",
              "To‘lovlar, valyuta tebranishlari, narx zarbalari va kompensatsiyalar oyma-oy hisoblanadi, qoplanmagan farq kutilmagan bo‘lmaydi.",
            )}
          </p>
          <div className="mt-6 flex h-[132px] items-end gap-3 rounded-2xl bg-black/40 p-4">
            {[
              { v: 100, l: t("Owed", "Qarz"), c: "#ffffff", s: "$1,000" },
              { v: 13, l: t("Covered", "Qoplangan"), c: "#5ee6ff", s: "−$130", off: 87 },
              { v: 87, l: t("Gap", "Farq"), c: "#ff5a5f", s: "$870" },
            ].map((b, i) => (
              <div key={b.l} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="lx-mono text-[10px] text-[var(--lx-mute)]">{b.s}</span>
                <div className="relative flex h-[70px] w-full items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${b.v}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.4 + i * 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full rounded-md"
                    style={{ background: b.c, marginBottom: b.off ? `${(b.off / 100) * 70}px` : 0, opacity: 0.9 }}
                  />
                </div>
                <span className="text-[10px] text-[var(--lx-faint)]">{b.l}</span>
              </div>
            ))}
          </div>
        </motion.article>

        {/* SIMULATION */}
        <motion.article {...reveal} transition={{ duration: 0.8, delay: 0.24 }} className="lx-glass relative overflow-hidden rounded-3xl p-6">
          <Tag n="C" label={t("Simulation", "Simulyatsiya")} hue="#ff6b35" />
          <h3 className="lx-display mt-5 text-2xl font-medium">{t("Lives the deal 12,000 times", "Bitimni 12 000 marta yashaydi")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--lx-mute)]">
            {t(
              "Monte Carlo over 1,000 years of months, drawing on real 2025 cloud incidents and 18 years of ECB exchange rates.",
              "Monte-Karlo usulida 1 000 yillik oylar sinaladi: 2025-yilgi haqiqiy bulut uzilishlari va 18 yillik ECB valyuta kurslari asosida.",
            )}
          </p>
          <div className="mt-6 grid h-[132px] grid-cols-[repeat(24,1fr)] items-end gap-[3px] rounded-2xl bg-black/40 p-4">
            {Array.from({ length: 24 }, (_, i) => {
              const h = Math.round(100 * Math.exp(-((i - 6) ** 2) / 18) + 8 * Math.exp(-((i - 17) ** 2) / 6))
              return (
                <motion.span
                  key={i}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(4, h)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.4 + i * 0.03 }}
                  className="rounded-sm"
                  style={{ background: i > 13 ? "#ff5a5f" : "linear-gradient(#ff9b70,#ff6b35)" }}
                />
              )
            })}
          </div>
        </motion.article>
      </div>
    </section>
  )
}

function Tag({ n, label, hue }: { n: string; label: string; hue: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="lx-mono grid size-7 place-items-center rounded-lg text-[11px] font-semibold text-black" style={{ background: hue }}>{n}</span>
      <span className="lx-mono text-[11px] uppercase tracking-[0.2em] text-[var(--lx-mute)]">{label}</span>
    </div>
  )
}

function Mark({ children, c, delay }: { children: React.ReactNode; c: string; delay: number }) {
  return (
    <motion.span
      initial={{ backgroundColor: "rgba(0,0,0,0)", color: "#9a978f" }}
      whileInView={{ backgroundColor: c + "33", color: c }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: delay + 0.4 }}
      className="rounded px-1 font-semibold"
    >
      {children}
    </motion.span>
  )
}
