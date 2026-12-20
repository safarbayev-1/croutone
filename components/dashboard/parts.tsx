"use client"

import { useMemo, useRef, useState } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

/* ── Card shell, Sela-style: white slab, hairline, soft radius ── */
export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]", className)}>
      {children}
    </div>
  )
}

export function CardHead({ title, hint, right }: { title: string; hint?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-4">
      <div>
        <h3 className="text-[15px] font-medium tracking-tight">{title}</h3>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {right}
    </div>
  )
}

export function Delta({ value, good, suffix = "" }: { value: number; good: boolean; suffix?: string }) {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-9)
    return <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">±0{suffix}</span>
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
        good ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/12 text-rose-600 dark:text-rose-400",
      )}
    >
      {value > 0 ? "▲" : "▼"} {Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 2 })}
      {suffix}
    </span>
  )
}

/* ── Dot-matrix sparkline: columns of dots, filled to the value.
   Dots read as "counted", which suits a Monte Carlo. ── */
export function DotSpark({ values, rows = 7, color = "currentColor" }: { values: number[]; rows?: number; color?: string }) {
  const min = Math.min(...values), max = Math.max(...values)
  const span = max - min || 1
  return (
    <svg viewBox={`0 0 ${values.length * 9} ${rows * 9}`} className="h-12 w-full" preserveAspectRatio="xMaxYMax meet" aria-hidden>
      {values.map((v, c) => {
        const lit = Math.max(1, Math.round(((v - min) / span) * (rows - 1)) + 1)
        return Array.from({ length: rows }, (_, r) => {
          const on = rows - r <= lit
          return (
            <motion.circle
              key={`${c}-${r}`}
              cx={c * 9 + 4.5}
              cy={r * 9 + 4.5}
              r={on ? 2 : 1.1}
              fill={color}
              initial={false}
              animate={{ opacity: on ? 0.25 + 0.75 * (c / values.length) : 0.12 }}
              transition={{ duration: 0.4, delay: c * 0.012 }}
            />
          )
        })
      })}
    </svg>
  )
}

/* ── Line chart: monthly downtime against the allowance.
   Paths stretch with the card (non-scaling strokes), labels stay HTML. ── */
export function DowntimeChart({
  series,
  allowance,
  labels,
  formatY,
  limitLabel,
  monthLabel,
}: {
  series: { down: number; ok: boolean; gap: number }[]
  allowance: number
  labels: [string, string]
  formatY: (s: number) => string
  limitLabel: string
  monthLabel: string
}) {
  const VW = 600, VH = 220
  const ref = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const max = useMemo(() => Math.max(allowance * 1.6, ...series.map((s) => s.down)) * 1.08, [series, allowance])
  const x = (i: number) => (i / (series.length - 1)) * VW
  const y = (v: number) => VH - (v / max) * VH
  const path = series.map((s, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(s.down).toFixed(1)}`).join(" ")
  const area = `${path} L ${VW} ${VH} L 0 ${VH} Z`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)

  const onMove = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect()
    const i = Math.round(((e.clientX - b.left) / b.width) * (series.length - 1))
    setHover(Math.max(0, Math.min(series.length - 1, i)))
  }

  return (
    <div className="flex gap-3">
      <div className="flex h-[220px] flex-col justify-between py-0 text-right text-[10px] tabular-nums text-muted-foreground">
        {[...ticks].reverse().map((t) => <span key={t}>{formatY(t)}</span>)}
      </div>
      <div className="relative flex-1">
        <div ref={ref} className="relative h-[220px] cursor-crosshair" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="dt-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#6366f1" stopOpacity=".22" />
                <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
              <pattern id="dt-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity=".07" strokeWidth="2" />
              </pattern>
            </defs>
            {ticks.map((t) => (
              <line key={t} x1="0" x2={VW} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity=".08" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            <rect x="0" y={y(max)} width={VW} height={y(allowance) - y(max)} fill="url(#dt-hatch)" className="text-rose-500" />
            <motion.path d={area} fill="url(#dt-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />
            <motion.path
              key={path}
              d={path}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />
            <line x1="0" x2={VW} y1={y(allowance)} y2={y(allowance)} stroke="#e5484d" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
            {series.map((s, i) =>
              s.ok ? null : <circle key={i} cx={x(i)} cy={y(s.down)} r="3.5" fill="#e5484d" vectorEffect="non-scaling-stroke" />,
            )}
            {hover !== null && (
              <line x1={x(hover)} x2={x(hover)} y1="0" y2={VH} stroke="currentColor" strokeOpacity=".25" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          <span className="absolute right-1 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400" style={{ top: `calc(${(y(allowance) / VH) * 100}% - 20px)` }}>
            {limitLabel}
          </span>
          {hover !== null && (
            <div
              className="pointer-events-none absolute top-2 z-10 rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-md"
              style={{ left: `min(calc(${(x(hover) / VW) * 100}% + 10px), calc(100% - 150px))` }}
            >
              <div className="text-muted-foreground">{monthLabel} {hover + 1}</div>
              <div className="font-medium tabular-nums">{formatY(series[hover].down)}</div>
              {!series[hover].ok && <div className="text-rose-600 dark:text-rose-400">−${series[hover].gap.toFixed(0)}</div>}
            </div>
          )}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      </div>
    </div>
  )
}

/* ── Histogram of all 12,000 months ── */
export function Histogram({ downs, allowance, formatY, limitLabel }: { downs: number[]; allowance: number; formatY: (s: number) => string; limitLabel: string }) {
  const BINS = 48
  /* the axis stops at the 99th percentile; the rare longer months pile into the last bin */
  const p99 = downs.slice().sort((a, b) => a - b)[Math.floor(downs.length * 0.99)] ?? 0
  const max = Math.max(allowance * 2.4, p99)
  const bins = Array.from({ length: BINS }, () => 0)
  for (const d of downs) bins[Math.min(BINS - 1, Math.floor((d / max) * BINS))]++
  const top = Math.max(...bins)
  const cut = (allowance / max) * BINS
  return (
    <div>
      <div className="relative flex h-[220px] items-end gap-[3px]">
        {bins.map((b, i) => (
          <motion.div
            key={i}
            className={cn("flex-1 rounded-t-[3px]", i >= cut ? "bg-rose-500/85" : "bg-indigo-500/80")}
            initial={{ height: 0 }}
            animate={{ height: `${Math.max(b ? 1.5 : 0, (b / top) * 100)}%` }}
            transition={{ duration: 0.6, delay: i * 0.008 }}
          />
        ))}
        <div className="absolute inset-y-0 border-l border-dashed border-rose-500" style={{ left: `${(cut / BINS) * 100}%` }}>
          <span className="absolute left-1.5 top-0 whitespace-nowrap rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">{limitLabel}</span>
        </div>
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        <span>0</span>
        <span>{formatY(max)}</span>
      </div>
    </div>
  )
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-lg border bg-muted/60 p-0.5 text-xs">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={cn(
            "relative rounded-md px-2.5 py-1 font-medium transition-colors",
            value === o.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {value === o.id && <motion.span layoutId={`seg-${options.map((x) => x.id).join("")}`} className="absolute inset-0 rounded-md bg-background shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
