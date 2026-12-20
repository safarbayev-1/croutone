import { noStore, refuse } from "@/lib/guard"
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { gemini, statusFor } = require("../../../lib/adapter.js")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { extract } = require("../../../lib/extract.js")

export async function POST(req: Request) {
  const blocked = refuse(req)
  if (blocked) return blocked
  try {
    const body = await req.json()
    return Response.json({ rows: await extract(body?.text, gemini) }, { headers: noStore })
  } catch (e) {
    const status = (e as { status?: number })?.status === 400 ? 400 : statusFor(e)
    return new Response(null, { status, headers: noStore })
  }
}
