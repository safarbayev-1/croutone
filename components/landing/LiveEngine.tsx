"use client"

import { useEffect, useRef, useState } from "react"
import { animate, motion, useInView } from "motion/react"
import { useLang } from "@/components/i18n"
import { engine, fmtMoney, type Result } from "@/lib/engine"

/* Not a mock-up: the real engine runs here, in the visitor's browser,
   the moment this section scrolls into view. The histogram then fills
   bin by bin so the 12,000 months visibly pile up. */
const BINS = 40

export function LiveEngine() {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-20% 0px" })
  const [res, setRes] = useState<Result | null>(null)
  const [ms, setMs] = useState(0)
  const [fill, setFill] = useState(0)

  useEffect(() => {
    if (!inView) return
    const t0 = performance.now()
    const r = engine.simulate(structuredClone(engine.original), 20261220)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMs(performance.now() - t0)
    setRes(r)
    const c = animate(0, 1, { duration: 2.4, ease: [0.22, 1, 0.36, 1], onUpdate: setFill })
    return () => c.stop()
  }, [inView])

  const allow = engine.allowance(99.9)
  const max = res ? Math.max(allow * 2.2, res.p95 * 1.15) : 1
  const bins = Array.from({ length: BINS }, () => 0)
  if (res) for (const r of res.rows) bins[Math.min(BINS - 1, Math.floor((r.down / max) * BINS))]++
  const top = Math.max(1, ...bins)
  const allowBin = res ? (allow / max) * BINS : 0

  const pass = res ? res.passed / engine.trials : 0

  return (
    <section id="engine" className="relative mx-auto max-w-6xl px-6 py-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ duration: 0.8 }}
        >
          <div className="lx-mono mb-5 text-[11px] uppercase tracking-[0.25em] text-[var(--lx-mars)]">04 · {t("Prediction", "Bashorat")}</div>
          <h2 className="lx-display text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[1.02]">
            {t("This chart was just computed. In your browser.", "Bu grafik hozirgina hisoblandi. Brauzeringizda.")}
          </h2>
          <p className="mt-5 text-[var(--lx-mute)]">
            {t(
              "MiraPay, a fictional checkout company, wants to promise a bank 99.9%. Croutone simulated every month of 1,000 years, with no server and no API key. Same seed, same answer, every time.",
              "Faraziy to‘lov kompaniyasi MiraPay bankka 99,9% va’da bermoqchi. Croutone 1 000 yilning har oyini server va API kalitisiz sinab chiqdi. Bir xil boshlang‘ich son har doim bir xil javob beradi.",
            )}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Stat label={t("Months on target", "Maqsadga yetgan oylar")} value={res ? `${(pass * 100 * fill).toFixed(1)}%` : "—"} />
            <Stat label={t("Suggested SLA", "Tavsiya etilgan SLA")} value={res ? `${res.offer.toFixed(2)}%` : "—"} hue="#5ee6ff" />
            <Stat label={t("Avg uncovered credit", "O‘rtacha qoplanmagan summa")} value={res ? fmtMoney(res.mean * fill, 2) : "—"} hue="#ff5a5f" />
            <Stat label={t("Engine time", "Hisoblash vaqti")} value={res ? `${Math.max(1, Math.round(ms))} ms` : "—"} hue="#ffca13" />
          </div>
        </motion.div>

        <div ref={ref} className="lx-glass relative rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="lx-mono text-[11px] uppercase tracking-[0.2em] text-[var(--lx-mute)]">{t("Monthly downtime · 12,000 months", "Oylik uzilish · 12 000 oy")}</span>
            <span className="lx-mono text-[11px] text-[var(--lx-faint)]">seed 20261220</span>
          </div>
          <div className="relative mt-6 flex h-64 items-end gap-[3px]">
            {bins.map((b, i) => {
              const late = i >= allowBin
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-[3px]"
                  style={{
                    height: `${Math.max(res ? 1 : 0, (b / top) * 100 * Math.min(1, Math.max(0, fill * 1.6 - i / BINS)))}%`,
                    background: late ? "linear-gradient(#ff7a7e,#e5484d)" : "linear-gradient(#9cf0ff,#3db7d4)",
                    boxShadow: late ? "0 0 12px rgba(229,72,77,.35)" : "0 0 12px rgba(94,230,255,.25)",
                  }}
                />
              )
            })}
            {res && (
              <div className="absolute inset-y-0 border-l border-dashed border-white/50" style={{ left: `${(allowBin / BINS) * 100}%` }}>
                <span className="lx-mono absolute -top-1 left-2 whitespace-nowrap text-[10px] text-white/80">
                  {t("99.9% limit", "99,9% chegara")} · {Math.round(allow / 60)} min
                </span>
              </div>
            )}
          </div>
          <div className="lx-mono mt-2 flex justify-between text-[10px] text-[var(--lx-faint)]">
            <span>0 min</span>
            <span>{Math.round(max / 60)} min</span>
          </div>
          <div className="mt-4 flex gap-4 text-[11px] text-[var(--lx-mute)]">
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-sm bg-[#3db7d4]" />{t("Promise kept", "Va’da bajarildi")}</span>
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-sm bg-[#e5484d]" />{t("Credit owed to the bank", "Bankka kompensatsiya")}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value, hue = "#f4f1ec" }: { label: string; value: string; hue?: string }) {
  return (
    <div className="lx-glass rounded-2xl p-4">
      <div className="lx-display text-2xl font-medium tabular-nums" style={{ color: hue }}>{value}</div>
      <div className="mt-1 text-[11px] text-[var(--lx-mute)]">{label}</div>
    </div>
  )
}
