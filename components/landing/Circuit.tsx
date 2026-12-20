"use client"

import { motion } from "motion/react"
import { useLang } from "@/components/i18n"
import { Logo } from "@/components/logo"
import { SUPPLIERS } from "@/lib/engine"

/* The deal as a circuit board: five suppliers feed the engine, the
   engine feeds three answers. Wires draw themselves on first view,
   then pulses run along them forever (pathLength=1 dashes, CSS only). */
const W = 1000, H = 440
const left = SUPPLIERS.map((s, i) => ({ ...s, x: 120, y: 50 + i * 85 }))
const core = { x: 500, y: 220 }

export function Circuit() {
  const { t } = useLang()
  const right = [
    { key: "sla", en: "Safe SLA to offer", uz: "Taklif qilinadigan SLA", y: 120, hue: "#5ee6ff" },
    { key: "price", en: "Minimum price", uz: "Eng past narx", y: 220, hue: "#ffca13" },
    { key: "risk", en: "Uncovered credit risk", uz: "Qoplanmagan xavf", y: 320, hue: "#ff5a5f" },
  ].map((o) => ({ ...o, x: 880 }))

  const inWire = (y: number, x: number) => `M ${x + 70} ${y} C ${x + 220} ${y}, ${core.x - 200} ${core.y}, ${core.x - 70} ${core.y}`
  const outWire = (y: number) => `M ${core.x + 70} ${core.y} C ${core.x + 200} ${core.y}, ${780 - 140} ${y}, ${780} ${y}`

  return (
    <section className="relative mx-auto max-w-6xl px-6 py-28">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="lx-mono mb-5 text-[11px] uppercase tracking-[0.25em] text-[var(--lx-mars)]">03 · {t("The engine", "Dvigatel")}</div>
        <h2 className="lx-display text-[clamp(2rem,4.6vw,3.8rem)] font-medium leading-[1.02]">
          {t("Five suppliers in. Three answers out.", "Beshta provayder kiradi. Uchta javob chiqadi.")}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[var(--lx-mute)]">
          {t(
            "Shared regions, overlapping outages and currency shocks are merged before every SLA check, so one failure is never counted twice or missed.",
            "Umumiy hududlar, ustma-ust uzilishlar va valyuta zarbalari har bir SLA tekshiruvidan oldin birlashtiriladi. Bitta uzilish ikki marta hisoblanmaydi va e’tibordan chetda qolmaydi.",
          )}
        </p>
      </motion.div>

      <div className="lx-glass mt-14 overflow-hidden rounded-3xl p-2 sm:p-6">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t("Supplier to engine to answers diagram", "Provayderlardan dvigatelga va javoblarga sxema")}>
          <defs>
            <radialGradient id="coreGlow">
              <stop offset="0" stopColor="#ff6b35" stopOpacity=".45" />
              <stop offset="1" stopColor="#ff6b35" stopOpacity="0" />
            </radialGradient>
          </defs>

          {left.map((n, i) => (
            <g key={n.key}>
              <motion.path className="wire" d={inWire(n.y, n.x)} initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.2 + i * 0.1 }} />
              <path className="wire-pulse" d={inWire(n.y, n.x)} pathLength={1} stroke={n.hue} style={{ color: n.hue, animationDelay: `${i * 0.45}s` }} />
            </g>
          ))}
          {right.map((n, i) => (
            <g key={n.key}>
              <motion.path className="wire" d={outWire(n.y)} initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 1 + i * 0.12 }} />
              <path className="wire-pulse" d={outWire(n.y)} pathLength={1} stroke={n.hue} style={{ color: n.hue, animationDelay: `${1.3 + i * 0.5}s` }} />
            </g>
          ))}

          {/* suppliers */}
          {left.map((n) => (
            <g key={n.key} transform={`translate(${n.x} ${n.y})`}>
              <rect x="-70" y="-24" width="140" height="48" rx="14" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.12)" />
              <circle cx="-48" cy="0" r="5" fill={n.hue} />
              <circle cx="-48" cy="0" r="5" fill={n.hue} className="node-ping" />
              <text x="-34" y="-3" fill="#f4f1ec" fontSize="13" fontWeight="500">{n.vendor}</text>
              <text x="-34" y="13" fill="#9a978f" fontSize="10.5" className="lx-mono">{t(n.en, n.uz)}</text>
            </g>
          ))}

          {/* core */}
          <circle cx={core.x} cy={core.y} r="120" fill="url(#coreGlow)" />
          <g transform={`translate(${core.x} ${core.y})`}>
            <rect x="-70" y="-70" width="140" height="140" rx="32" fill="#0b0c11" stroke="rgba(255,107,53,.55)" strokeWidth="1.5" />
            <rect x="-70" y="-70" width="140" height="140" rx="32" fill="none" stroke="#ff6b35" strokeOpacity=".25" className="node-ping" />
            <foreignObject x="-26" y="-44" width="52" height="60">
              <Logo size={46} />
            </foreignObject>
            <text y="36" textAnchor="middle" fill="#f4f1ec" fontSize="13" fontWeight="600">Croutone</text>
            <text y="52" textAnchor="middle" fill="#9a978f" fontSize="9.5" className="lx-mono">12,000 {t("months", "oy")}</text>
          </g>

          {/* answers */}
          {right.map((n) => (
            <g key={n.key} transform={`translate(${n.x} ${n.y})`}>
              <rect x="-100" y="-24" width="200" height="48" rx="14" fill="rgba(255,255,255,.04)" stroke={n.hue} strokeOpacity=".4" />
              <circle cx="-78" cy="0" r="5" fill={n.hue} />
              <text x="-64" y="4.5" fill="#f4f1ec" fontSize="13" fontWeight="500">{t(n.en, n.uz)}</text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  )
}
