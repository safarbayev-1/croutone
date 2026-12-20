"use client"

import Link from "next/link"
import { MotionConfig } from "motion/react"
import { LangSwitch, useLang } from "@/components/i18n"
import { Logo } from "@/components/logo"
import { Starfield } from "./Starfield"
import { Hero } from "./Hero"
import { Drain } from "./Drain"
import { Pillars } from "./Pillars"
import { Circuit } from "./Circuit"
import { LiveEngine } from "./LiveEngine"
import { Evidence, FinalCta } from "./Finale"
import "./landing.css"

export function Landing() {
  const { t, lang } = useLang()
  return (
    <MotionConfig reducedMotion="user">
    <div className="lx relative min-h-screen">
      <Starfield />
      <div className="lx-progress fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#ffca13] via-[#ffd21c] to-[#10685e]" />

      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-full px-3 py-2 lx-glass sm:mx-4 lg:mx-auto">
          <Link href="/" className="flex items-center gap-2 pl-1 font-semibold tracking-tight">
            <Logo size={22} />
            Croutone
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-[var(--lx-mute)] md:flex">
            <a href="#drain" className="hover:text-[#735600]">{t("Problem", "Muammo")}</a>
            <a href="#platform" className="hover:text-[#735600]">{t("Platform", "Platforma")}</a>
            <a href="#engine" className="hover:text-[#735600]">{t("Engine", "Dvigatel")}</a>
            <a href={"/stack.html?lang="+lang} className="hover:text-[#735600]">{t("Lab", "Laboratoriya")}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch className="text-[#222d33]" />
            <Link href="/dashboard" className="lx-cta rounded-full px-4 py-1.5 text-xs font-semibold">
              {t("Dashboard", "Panel")} →
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <Hero />
        <Drain />
        <Pillars />
        <Circuit />
        <LiveEngine />
        <Evidence />
        <FinalCta />
      </main>
    </div>
    </MotionConfig>
  )
}
