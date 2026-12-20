"use client"

import { useEffect, useRef } from "react"

/* Three depths of stars on one canvas. Nearer layers drift more with
   scroll, so the page reads as moving through space, not over a picture. */
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0, h = 0, raf = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    type Star = { x: number; y: number; r: number; z: number; tw: number; hue: number }
    let stars: Star[] = []

    const seed = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round((w * h) / 2600)
      stars = Array.from({ length: n }, () => {
        const z = Math.random()
        return { x: Math.random() * w, y: Math.random() * h * 3, r: 0.3 + z * 1.3, z, tw: Math.random() * Math.PI * 2, hue: Math.random() < 0.12 ? 20 : Math.random() < 0.2 ? 200 : 0 }
      })
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const sy = window.scrollY
      for (const s of stars) {
        const y = (((s.y - sy * (0.05 + s.z * 0.25)) % (h * 3)) + h * 3) % (h * 3)
        if (y > h) continue
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 900 + s.tw)) * (0.4 + s.z * 0.6)
        ctx.fillStyle = s.hue ? `hsla(${s.hue}, 90%, 80%, ${a})` : `rgba(255,255,255,${a})`
        ctx.beginPath()
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }

    seed()
    raf = requestAnimationFrame(draw)
    const onResize = () => seed()
    const onScroll = () => { if (reduce) draw(0) }
    window.addEventListener("resize", onResize)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
