"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { animate, motion, useInView } from "motion/react"
import { useLang } from "@/components/i18n"

function Count({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: setV })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref} className="tabular-nums">
      {v.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

/* The receipts: every number below is in the repository and the tests. */
export function Evidence() {
  const { t, lang } = useLang()
  const items = [
    { n: 12000, s: "", en: "simulated months per run", uz: "har sinovda simulyatsiya oylari" },
    { n: 217, s: "", en: "monthly ECB USD/EUR rates", uz: "ECB oylik USD/EUR kurslari" },
    { n: 6, s: "", en: "Google Cloud products’ 2025 incident histories", uz: "Google Cloud mahsulotlarining 2025-yil uzilish tarixi" },
    { n: 0, s: "", en: "API keys needed to run the demo", uz: "demo uchun kerakli API kalitlari" },
  ]
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-24">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-4">
        {items.map((x, i) => (
          <motion.div
            key={x.en}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.08 }}
            className="bg-[var(--lx-bg)] p-6 sm:p-8"
          >
            <div className="lx-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-none">
              <Count to={x.n} suffix={x.s} />
            </div>
            <div className="mt-3 text-sm text-[var(--lx-mute)]">{t(x.en, x.uz)}</div>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-[var(--lx-faint)]">
        {t(
          "Company figures are fictional and illustrative. Public sources are linked in the dashboard. This is a planning tool, not an SLA guarantee or legal advice.",
          "Kompaniya ko‘rsatkichlari faraziy. Ochiq manbalar boshqaruv panelida keltirilgan. Bu rejalash vositasi, SLA kafolati yoki yuridik maslahat emas.",
        )}
      </p>
    </section>
  )
}

export function FinalCta() {
  const { t, lang } = useLang()
  return (
    <section className="relative overflow-hidden px-6 pb-16 pt-40">
      {/* the horizon again, from the other side: the planet rises behind the button */}
      <div className="pointer-events-none absolute -bottom-[62vw] left-1/2 size-[110vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_0%,#ff8a5c_0%,#c4471d_18%,#5a1806_42%,transparent_62%)] opacity-70 blur-[2px]" />
      <div className="pointer-events-none absolute -bottom-[64vw] left-1/2 size-[112vw] -translate-x-1/2 rounded-full shadow-[0_-30px_120px_20px_rgba(255,107,53,.35)]" />
      <motion.div
        initial={{ opacity: 0, y: 50, filter: "blur(12px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9 }}
        className="relative z-10 mx-auto max-w-4xl text-center"
      >
        <div className="lx-mono mb-6 text-[11px] uppercase tracking-[0.3em] text-[var(--lx-mars)]">05 · {t("Your turn", "Navbat sizda")}</div>
        <h2 className="lx-display text-[clamp(2.6rem,7vw,6rem)] font-medium leading-[0.95]">
          {t("Sign deals you", "Imzolagan bitimlaringizni")} <span className="lx-grad">{t("can keep.", "bajara olasiz.")}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[var(--lx-mute)]">
          {t(
            "Pick a scenario, turn the uptime dial and watch 12,000 months recompute in real time.",
            "Ssenariyni tanlang, uzluksizlik dastagini buring va 12 000 oy real vaqtda qayta hisoblanishini kuzating.",
          )}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard" className="lx-cta rounded-full px-8 py-4 text-base font-semibold">
            {t("Open the dashboard", "Boshqaruv panelini ochish")} →
          </Link>
          <a href={"/stack.html?lang="+lang} className="lx-ghost rounded-full px-6 py-4 text-sm font-medium">
            {t("Classic simulation lab", "Klassik simulyatsiya laboratoriyasi")}
          </a>
        </div>
      </motion.div>
      <footer className="relative z-10 mx-auto mt-40 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[var(--lx-mute)]">
        <span>© 2026 Croutone · {t("Hackathon prototype", "Xakaton prototipi")}</span>
        <div className="flex gap-5">
          <a className="hover:text-white" href={"/planner.html?lang="+lang}>{t("Backup planner", "Zaxira rejasi")}</a>
          <a className="hover:text-white" href={"/risk.html?lang="+lang}>{t("Contract risk", "Shartnoma xavfi")}</a>
          <a className="hover:text-white" href="https://github.com/safarbayev-1/croutone" rel="noreferrer">GitHub ↗</a>
        </div>
      </footer>
    </section>
  )
}
