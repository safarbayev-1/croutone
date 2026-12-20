import { useId } from "react"

/* The Croutone cube from the classic pages, with ids made unique per instance. */
export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  const u = useId().replace(/:/g, "")
  return (
    <svg width={size} height={(size * 56) / 48} viewBox="10 8 260 300" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`g${u}`} x2=".75" y2="1">
          <stop stopColor="#ffdf48" />
          <stop offset=".5" stopColor="#ffca13" />
          <stop offset="1" stopColor="#f5ba03" />
        </linearGradient>
        <linearGradient id={`s${u}`} x1="0" y1=".3" x2="1" y2=".65">
          <stop stopColor="#d99000" />
          <stop offset=".08" stopColor="#f5b705" />
          <stop offset=".62" stopColor="#ffca0b" />
          <stop offset="1" stopColor="#edac00" />
        </linearGradient>
        <linearGradient id={`f${u}`} x1="0" x2="1" y2=".65">
          <stop stopColor="#393837" />
          <stop offset=".045" stopColor="#1c1b1e" />
          <stop offset=".92" stopColor="#141315" />
          <stop offset="1" stopColor="#252326" />
        </linearGradient>
        <linearGradient id={`e${u}`} x2=".2" y2="1">
          <stop stopColor="#ffde61" />
          <stop offset=".45" stopColor="#fff1a7" />
          <stop offset="1" stopColor="#ffe38a" />
        </linearGradient>
      </defs>
      <path fill={`url(#g${u})`} d="M18 111Q17 99 26 91L108 21Q116 13 129 17L248 55Q262 59 261 75L258 197Q258 207 250 216L183 294Q175 304 163 300L30 257Q19 254 19 242Z" />
      <path fill={`url(#s${u})`} d="M176 161Q176 152 183 145L254 68Q259 61 261 74L258 197Q258 207 250 216L183 294Q178 300 169 301Q175 300 175 290Z" />
      <path fill={`url(#f${u})`} d="M18 110Q18 99 27 104L166 149Q176 152 175 165L174 290Q174 304 162 300L30 257Q19 254 19 242Z" />
      <path fill="none" stroke={`url(#e${u})`} strokeLinejoin="round" strokeLinecap="round" strokeWidth="3" d="M103 28 29 92Q21 100 32 103L168 147Q176 150 182 143L252 68Q258 61 248 57" />
      <path fill="none" stroke="#fff4c0" strokeOpacity=".46" strokeWidth="2" d="M30 106 166 150Q176 152 176 165L175 287" />
      <path fill="#ffca14" d="M141 170V193L87 178C72 174 63 181 63 198C63 213 71 222 84 226L141 242V266L82 249C56 241 40 222 40 194C40 161 60 146 86 154Z" />
      <path fill="#171619" transform="matrix(1 -1.1 -.016 1 218 181)" d="M-29 -47H-15V13C-15 27 -10 33 0 33S15 27 15 13V-47H29V13C29 38 18 52 0 52S-29 38 -29 13Z" />
    </svg>
  )
}
