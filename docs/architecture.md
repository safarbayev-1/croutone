# Architecture and review guide

The landing page links directly to a public planner. Its JavaScript and CSS run in the browser. The former admin URL redirects to the planner. There are no user accounts or session cookies.

1. Validate numeric limits before calculating.
2. Recompute all options whenever a scenario changes. Show a reason for every rejected option, including ties at the budget and time boundaries as passing when time remains.
3. Use the same result for the local explanation and synthetic agreement checks. Changing language preserves edits.
4. For the hypothetical pitch only, an explicit click may request an explanation. The server accepts only the scenario fields, recomputes the result and offers two approved phrasings. Provider text must exactly match a choice. Text typed into the agreement editor stays local.

## Hosting

Vercel serves public/ and runs api/explain.js. The local server always returns offline for AI. The public release requires a separate server-side opt-in, ENABLE_PUBLIC_GEMINI=true, in addition to ENABLE_GEMINI=true and GEMINI_API_KEY. Leave public AI disabled unless abuse controls and cost limits are in place. An origin check alone cannot prevent abuse. Never commit a key. GEMINI_MODEL is optional.

The browser allows eight seconds, the server six seconds, and neither retries automatically. Input changes cancel pending requests. Offline, throttled, malformed or contradictory responses preserve the labeled rule-based explanation.

## Verification

Run node tests/run.js for the pitch, cost and time boundaries, no match, exhausted allowance, storage workloads and mocked provider responses. In a browser, switch languages, edit the monthly budget, try a failed shared service, and paste a synthetic clause. Confirm that the quoted text matches the original. No personal information or real agreement is needed.
