import { noStore, refuse } from "@/lib/guard"
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { explain, gemini, statusFor } = require("../../../lib/adapter.js")

export async function POST(req: Request) {
  const blocked = refuse(req)
  if (blocked) return blocked
  try {
    const text = await explain(await req.json(), gemini)
    return Response.json({ text }, { headers: noStore })
  } catch (error) {
    return new Response(null, { status: statusFor(error), headers: noStore })
  }
}
