"use client"
import Script from "next/script"
import Link from "next/link"
import { useMemo, useState } from "react"
import { LangSwitch, useLang } from "@/components/i18n"
import { Logo } from "@/components/logo"
import { Card, CardHead, DowntimeChart } from "@/components/dashboard/parts"
import {
  engine,
  scenarioConfig,
  SCENARIOS,
  SUPPLIERS,
  fmtMoney,
  fmtDuration,
  type ScenarioId,
} from "@/lib/engine"

export default function Dashboard() {
  const { lang, t } = useLang()
  const [scenario, select] = useState<ScenarioId>("original")
  const [seed, setSeed] = useState(20261220)
  const [promise, setPromise] = useState<number>()
  const cfg = useMemo(
    () => scenarioConfig(scenario, promise),
    [scenario, promise]
  )
  const base = useMemo(
    () => engine.simulate(structuredClone(engine.original), seed),
    [seed]
  )
  const result = useMemo(() => engine.simulate(cfg, seed), [cfg, seed])
  const gap = result.mean - base.mean
  const target = Math.min(cfg.target, result.offer)
  return (
    <div className="min-h-screen bg-[#f6f6f3] text-zinc-900">
      <header className="bg-[#101117] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Logo size={26} />
            Croutone
          </Link>
          <LangSwitch className="bg-white/10" />
          <a
            href={"/stack.html?lang=" + lang}
            className="rounded-full bg-[#ffca13] px-4 py-2 text-sm font-bold text-black"
          >
            {t("Open lab", "Sinov")} ↗
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-zinc-600 uppercase">
              MiraPay / {t("Fictional bank deal", "Faraziy bank bitimi")}
            </p>
            <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
              {t(
                "Can we promise " + cfg.target + "%?",
                "Bankka " +
                  String(cfg.target).replace(".", ",") +
                  "% uzluksizlikni va’da qila olamizmi?"
              )}
            </h1>
          </div>
          <button
            onClick={() =>
              setSeed(crypto.getRandomValues(new Uint32Array(1))[0])
            }
            className="rounded-full bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-700"
          >
            {t("Run again", "Qayta sinash")} ↻
          </button>
        </div>
        <Script src="/tour.js" strategy="afterInteractive" />
        <button data-tour="dashboard" className="rounded-full border border-yellow-500 bg-yellow-100 px-4 py-2 text-sm font-semibold hover:bg-yellow-200">
          {t("Show me around", "Panel bilan tanishish")} →
        </button>
        <div id="choices" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              aria-pressed={scenario === s.id}
              onClick={() => {
                select(s.id)
                setPromise(undefined)
              }}
              className="rounded-2xl border bg-white p-4 text-left text-sm aria-pressed:border-black aria-pressed:bg-[#ffcf33]"
            >
              <strong>{s[lang]}</strong>
              <span className="mt-1 block text-xs">
                {t(s.taskEn, s.taskUz)}
              </span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-4 text-sm font-semibold">
          {t("Bank target", "Bank talabi")}{" "}
          <input
            className="min-w-0 flex-1 accent-black"
            type="range"
            min="98"
            max="100"
            step="0.01"
            value={cfg.target}
            onChange={(e) => setPromise(Number(e.target.value))}
          />
          {cfg.target}%
        </label>
        <div aria-live="polite" className="grid gap-3 sm:grid-cols-3">
          {[
            [
              t("Months on target", "Talabga mos oylar"),
              ((result.passed / engine.trials) * 100).toFixed(2) + "%",
              result.passed + " / 12,000",
            ],
            [
              t("Draft uptime", "Taklif etilgan SLA"),
              target + "%",
              fmtDuration(engine.allowance(target)) +
                " / " +
                t("30 days", "30 kun"),
            ],
            [
              t("Uncovered credit / month", "Oylik qoplanmagan summa"),
              fmtMoney(result.mean, 2),
              t("vs original ", "Asl bitimga nisbatan ") +
                (gap > 0 ? "+" : "") +
                fmtMoney(gap, 2),
            ],
          ].map(([title, value, hint]) => (
            <Card key={title} className="p-5">
              <h2 className="text-sm">{title}</h2>
              <strong className="my-2 block text-4xl tracking-tight">
                {value}
              </strong>
              <p className="text-sm text-zinc-500">{hint}</p>
            </Card>
          ))}
        </div>
        <div id="charts" className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card className="min-w-0">
            <CardHead
              title={t(
                "Downtime · first 60 months",
                "Uzilishlar · dastlabki 60 oy"
              )}
              hint={
                t("Monthly limit", "Oylik chegara") +
                " · " +
                fmtDuration(engine.allowance(cfg.target))
              }
            />
            <div className="p-5">
              <DowntimeChart
                series={result.rows.slice(0, 60)}
                allowance={engine.allowance(cfg.target)}
                labels={["1", "60"]}
                formatY={(s) => Math.round(s / 60) + " min"}
                limitLabel="SLA"
                monthLabel={t("Month", "Oy")}
              />
            </div>
          </Card>
          <Card>
            <CardHead title={t("Supplier promises", "Provayder va’dalari")} />
            <ul className="divide-y px-5 pb-3">
              {SUPPLIERS.map((s, i) => (
                <li
                  key={s.key}
                  className="flex items-center gap-2 py-3 text-sm"
                >
                  <span
                    style={{ background: s.hue }}
                    className="size-2 rounded-full"
                  />
                  {s.vendor}
                  <b className="ml-auto">{cfg.services[i].sla}%</b>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <section className="rounded-2xl bg-[#13141b] p-6 text-white">
          <h2 className="text-xl font-bold">
            {t("Before signing", "Imzolashdan oldin")}
          </h2>
          <p className="mt-2 max-w-3xl text-zinc-300">
            {scenario === "ai-drop"
              ? t(
                  "The AI terms change compensation, not outage frequency. ",
                  "AI shartlari qoplamani o‘zgartiradi, uzilishlar sonini emas. "
                )
              : ""}
            {t(
              "Test faster recovery or negotiate the draft target. This model uses assumed outages and sampled history. No guarantee. Engineering and legal review required.",
              "Tezroq tiklanishni sinang yoki SLA loyihasini kelishing. Model faraziy uzilishlar va tarixiy namunalarga asoslangan. Kafolat emas. Muhandis va yurist tekshiruvi zarur."
            )}
          </p>
          <a
            className="mt-4 inline-block font-semibold text-[#ffca13]"
            href={
              "/stack.html?lang=" +
              lang +
              "&scenario=" +
              scenario +
              "&seed=" +
              seed +
              "&target=" +
              cfg.target
            }
          >
            {t(
              "Edit assumptions & draft SLA",
              "Farazlarni o‘zgartirish va SLA tuzish"
            )}{" "}
            →
          </a>
        </section>
        <p className="text-xs text-zinc-600">
          {t(
            "1,000 simulated years · paired seed",
            "1 000 yillik sinov · umumiy boshlang‘ich son"
          )}{" "}
          {seed}
        </p>
      </main>
    </div>
  )
}
