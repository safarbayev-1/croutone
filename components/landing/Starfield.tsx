"use client"

import { useEffect, useRef } from "react"

export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Paint once per viewport size. Scrolling moves the layer without repainting stars.
    function paint() {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const ratio = Math.min(1.5, window.devicePixelRatio)
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      let seed = 17
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < w * h / 7800; i++) {
        const shade = random()
        ctx!.fillStyle = shade < 0.12 ? "#a38316" : shade < 0.3 ? "#458376" : "#796a26"
        ctx!.globalAlpha = 0.14 + random() * 0.24
        ctx!.beginPath()
        ctx!.arc(random() * w, random() * h, 0.3 + random() * 1.3, 0, Math.PI * 2)
        ctx!.fill()
      }
    }
    const resize = new ResizeObserver(paint)
    resize.observe(canvas)
    return () => resize.disconnect()
  }, [])

  return <canvas ref={ref} aria-hidden className="lx-stars pointer-events-none fixed inset-x-0 top-0 z-0 h-[112lvh] w-full" />
}
