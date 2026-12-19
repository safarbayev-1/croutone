# Croutone

[Live demo](https://croutone.vercel.app/) · [Open planner](https://croutone.vercel.app/planner.html) · [O‘zbekcha](https://croutone.vercel.app/planner.html?lang=uz) · [Data sources](docs/data-sources.md)

Croutone helps IT agencies compare backup options against a business customer's monthly budget and remaining downtime. The planner is public and available in English and Uzbek. No account or client infrastructure is needed.

## Try the decision in one minute

1. Start with the hypothetical bank. At 99.99% availability, a 30-day month allows 259.2 seconds of downtime. With none used, a modeled 184-second recovery leaves 75.2 seconds.
2. The $4,600 standalone backup fits the $5,000 budget. A cheaper standby depends on the same failed service and would be unavailable for the full hour.
3. Turn off the shared failure and the cheaper standby wins. Reset and set the budget to $4,000 with the failure enabled to get **No match**.
4. Choose a numbered workload to compare published storage rates. Change the failure switch on preset 04 to see why a cheaper design can drop out.
5. Compare the fictional draft and revised agreements. The local check quotes source sentences and flags pricing, privacy, recovery and incident-response terms for professional review. Use synthetic text only.

## Run locally

Use Node.js 22 or newer. No installation step, API keys or database are needed.

```sh
node tests/run.js
node server.js
```

Visit http://127.0.0.1:8791/ and stop the server with Ctrl+C. You can also open public/index.html directly.

## How it works

- [Model](public/model.js) computes remaining seconds as `2,592,000 × (1 − SLA / 100) − used`. With no time left, all candidates fail. Downtime is the entire outage for an affected shared dependency, otherwise the shorter of the outage and assumed recovery.
- [Planner](public/app.js) ranks options that fit both limits by 12 monthly payments plus upfront cost. The monthly cap excludes upfront charges. The headline amount is a modeled comparison, never an SLA guarantee.
- [Agreement checks](public/review.js) use keywords and numbers locally. They can miss exceptions, negation and context. No document upload, storage, legal determination or automated recovery is provided.
- [Optional explanation](lib/adapter.js) can ask Gemini to select one of two verified phrasings for the fictional pitch. The browser and server both reject other text. Five storage presets always use local explanations. The tests use mocks.
- [Architecture and safety](docs/architecture.md) covers the deployment boundary, limitations and test cases.

This is a hackathon prototype developed with AI coding assistance. It does not monitor providers, access customer systems or execute failover.
