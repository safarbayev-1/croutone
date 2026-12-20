// Same rules as the original Vercel functions: same-origin JSON POST only,
// and Gemini stays off unless both server-side opt-ins are set.
export function refuse(req: Request): Response | null {
  const host = req.headers.get("host")
  if (req.headers.get("content-type") !== "application/json" || req.headers.get("origin") !== "https://" + host)
    return new Response(null, { status: 403, headers: { "Cache-Control": "private, no-store" } })
  if (process.env.ENABLE_PUBLIC_GEMINI !== "true" || process.env.ENABLE_GEMINI !== "true")
    return new Response(null, { status: 503, headers: { "Cache-Control": "private, no-store" } })
  return null
}

export const noStore = { "Cache-Control": "private, no-store" }
