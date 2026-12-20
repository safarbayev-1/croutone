"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"

export type Lang = "en" | "uz"

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string, uz: string) => string }

const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (en) => en })

/* English and Uzbek, like the classic pages. ?lang=uz wins, then the last choice. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en")

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("lang")
    const saved = localStorage.getItem("croutone-lang")
    const next = q === "uz" || q === "en" ? q : saved === "uz" ? "uz" : "en"
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem("croutone-lang", l)
  }, [])

  const t = useCallback((en: string, uz: string) => (lang === "uz" ? uz : en), [lang])

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang()
  return (
    <div className={"inline-flex rounded-full p-0.5 text-xs font-medium " + className} role="radiogroup" aria-label="Language / Til">
      {(["en", "uz"] as const).map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={
            "rounded-full px-2.5 py-1 transition-colors " +
            (lang === l ? "bg-current/15 opacity-100" : "opacity-55 hover:opacity-90")
          }
        >
          {l === "en" ? "EN" : "UZ"}
        </button>
      ))}
    </div>
  )
}
