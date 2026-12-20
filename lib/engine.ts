// Typed bridge to the original, tested simulation engine in public/stack-model.js.
// The math is not reimplemented here: tests/run.js and tests/stack.py still cover it.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const StackModel = require("../public/stack-model.js") as Engine

export type Service = {
  sla: number
  chance: number
  minutes: number
  units: number
  rate: number
  credit: number
  shared: boolean
  extraUnits: number
  extraRate: number
  standby: boolean
  switchTime: number
  standbyFee: number
}

export type Config = {
  jitter: number
  impact: number
  fx: number
  tariff: number
  target: number
  price: number
  penalty: number
  margin: number
  regionChance: number
  regionMinutes: number
  services: Service[]
}

export type Row = {
  down: number
  ok: boolean
  owed: number
  credits: number
  gap: number
  bill: number
  net: number
  sample: number
  fxYear: number
}

export type Result = {
  seed: number
  cost: number
  meanBill: number
  annual: { balance: number; good: number }[]
  negative: number
  quantiles: [number, number, number]
  historyMonths: number
  floor: number
  passed: number
  p95: number
  offer: number
  passAtOffer: number
  minPrice: number
  mean: number
  worst: number
  sharedMonths: number
  totals: number[]
  misses: number[]
  rows: Row[]
}

type Engine = {
  original: Config
  simulate: (cfg: Config, seed?: number) => Result
  fee: (p: Service, i: number, tariff: number) => number
  allowance: (sla: number) => number
  forecast: (bits: string) => { hits: number; prob: number; lo: number; hi: number; brier: number; naive: number }
  trials: number
  years: number
}

export const engine = StackModel

export const SUPPLIERS = [
  { key: "ai", en: "AI API", uz: "AI API", vendor: "Aster AI", hue: "#ff6b35" },
  { key: "db", en: "Database", uz: "Ma’lumotlar bazasi", vendor: "Delta DB", hue: "#3d7bff" },
  { key: "host", en: "Hosting", uz: "Hosting", vendor: "Halo Host", hue: "#c86ff0" },
  { key: "auth", en: "Authentication", uz: "Hisobga kirish", vendor: "Keyway ID", hue: "#34c759" },
  { key: "pay", en: "Payments", uz: "To‘lovlar", vendor: "Pico Pay", hue: "#ffb224" },
] as const

/* The same four presets as the classic lab (public/stack.js), plus a currency shock. */
export const SCENARIOS = [
  { id: "original", en: "Original deal", uz: "Asl bitim", taskEn: "Five suppliers as signed", taskUz: "Imzolangan shartlar", color: "#46bfa6" },
  { id: "ai-drop", en: "AI SLA → 99.5%", uz: "AI SLA → 99,5%", taskEn: "AI vendor lowers its promise", taskUz: "AI provayder va’dani pasaytiradi", color: "#a689ff" },
  { id: "storm", en: "Multiple changes", uz: "Bir nechta o‘zgarish", taskEn: "Longer incidents, shared region", taskUz: "Uzoq uzilishlar, umumiy hudud", color: "#fc995c" },
  { id: "regions", en: "Separate regions", uz: "Alohida hududlar", taskEn: "Database leaves region A", taskUz: "Baza A hududidan chiqadi", color: "#38bdf8" },
] as const

export type ScenarioId = (typeof SCENARIOS)[number]["id"]

export function scenarioConfig(id: ScenarioId, target?: number): Config {
  const cfg: Config = structuredClone(engine.original)
  const s = cfg.services
  if (id === "ai-drop" || id === "storm") s[0].sla = 99.5
  if (id === "storm") {
    Object.assign(s[0], { chance: 35, minutes: 180, rate: 4 })
    Object.assign(s[1], { minutes: 90, chance: 25 })
    s[3].shared = true
    cfg.regionChance = 15
    cfg.target = 99.95
  }
  if (id === "regions") s[1].shared = false
  if (target !== undefined) cfg.target = target
  return cfg
}

export const MONTH = 2592000
export const fmtMoney = (n: number, digits = 0) =>
  (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })
export const fmtDuration = (s: number) => {
  if (s < 60) return `${s.toFixed(1)} s`
  const m = Math.floor(s / 60)
  const r = s - m * 60
  if (m < 60) return `${m} min ${r.toFixed(0)} s`
  const h = Math.floor(m / 60)
  return `${h} h ${m % 60} min`
}
