# Croutone

[Live demo](https://croutone.vercel.app/) · [Open planner](https://croutone.vercel.app/planner.html) · [O‘zbekcha](https://croutone.vercel.app/planner.html?lang=uz) · [Data sources](docs/data-sources.md)

Croutone helps IT agencies compare backup options against a business customer's monthly budget and remaining downtime. The planner is public and available in English and Uzbek. No account or client infrastructure is needed.

## Unified workspace

Open /stack.html and choose Original or AI drops to 99.5%. Edit only the numbers in the five fictional clauses. Read locally, check the table, then confirm to reset the bank scenario and simulate. Open the backup tools for the earlier planner. The legacy planner link opens this section.

Optional extraction requires consent and a same-origin POST to /api/extract on Vercel with the same server settings as the public Gemini explanation. Only the sample format is accepted. Both sides check every value. The local preview uses offline rules. Run node tests/extract.js for mock tests. Do not paste real contracts. The draft is a planning example for engineering and legal review.

## Try the backup decision in one minute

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

## Five-provider stress lab

Open [the simulator](public/stack.html) or run `node server.js 8794` and visit http://127.0.0.1:8794/stack.html. This page performs local JavaScript calculations. No account, AI request or service integration is needed. Run `python tests/stack.py` with Python 3.10+ and Node to compare six scenarios with an independent Python implementation. No third-party packages required.

### Jury walkthrough

1. **Run** recomputes both deals with one new browser-generated unsigned 32-bit seed. No deliberate delays. Read elapsed engine time and the seed next to Run. Repeat to see sampling variation. Equal rounded results can occur.
2. Set the replay seed to 20261220 on Original and press **Replay**. Check 6,950 of 12,000 modeled months passed, with mean uncovered credit of $352.25. Select **AI SLA 99.8 → 99.5%** and replay with that seed. The count stays the same and average uncovered credit becomes $371.31. Contract thresholds affect credits independently of outages.
3. Try multiple supplier changes or change the historical impact, incident variability, price shock and currency exposure. Check annual balance percentiles. Download all 12,000 edited months with the seed and original downtime. Save the inputs alongside the CSV for reproduction. The separate three-provider contract page is an arithmetic example with manual steps.
4. A suggested target is for discussion. Test it with the same draws. A new target requires customer agreement. It does not change the existing contract.

### Methods

For each of 1,000 simulated years, choose a historical FX year with replacement. Every synthetic 30-day month picks one 2025 incident month with replacement, then draws one possible private incident for region A and for each supplier. Incidence is Bernoulli, private duration varies uniformly within the chosen percentage around the assumed duration, capped at one month, with a uniform start among valid whole seconds. Windows are merged before checking each SLA. All five suppliers are essential. No automatic failover. The seeded Mulberry32 stream consumes the same random draws in both deals.

If downtime exceeds the allowance, apply one credit on the affected monthly fee. Uncovered credit is the bank credit less supplier credits, floored at zero. Annual balance sums bank fees minus provider bills and uncovered credits. No taxes, labor, claim delays or cash value for excess credits. Percentiles are nearest-rank values. The suggested ceiling takes the lower of the equal-window nonoverlapping supplier allowance screen and uptime implied by the 95th percentile monthly downtime, rounded down to 0.01 percentage point. This is a chosen policy threshold, not a confidence bound. The gross-margin price uses mean supplier cost divided by one minus desired margin before credits and overhead.

### Evidence and limits

[Local observations](public/observations.js) contain public report dates, IDs, durations in minutes, and 217 monthly USD-per-EUR rates. The page links all six Google histories. Source pages are never executed or fetched at runtime.

* [Google Cloud public history](https://status.cloud.google.com/summary), report start dates in 2025 Pacific time, all regions. Product rows in order are Gemini on Agent Platform, Cloud SQL, Compute Engine, Identity Platform, Spanner and Firestore. The first four supply stress scenarios. The last two are comparisons. Common IDs align to midnight on the listed day. Example report URL format is https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW. Incident duration is not observed customer downtime. Multiplying it by 10% is a fictional sensitivity choice, not evidence of workload impact. The history layer is additive. Set its share to zero if private assumptions already include such incidents. No payment incident data or industry-wide frequency is inferred.
* [ECB monthly USD per EUR](https://data.ecb.europa.eu/data/datasets/EXR/EXR.M.USD.EUR.SP00.A), Dec 2007 through Dec 2025. The euro buyer has fixed local revenue. Scale the exposed dollar cost and related supplier credits by prior December's rate divided by each monthly rate. Display in initial dollar equivalents. No compounding across simulated years. This is currency risk, not supplier repricing or a financial crisis probability.
* [Google Cloud Storage price changes](https://cloud.google.com/storage/pricing-announce) illustrate the size of an increase and decrease, applied hypothetically to the database fee. These are not current database quotes. No general provider failure rate or crisis probability is established.

All private company parameters, impacts and likelihoods are illustrative. A thousand resampled years do not extend the short evidence window. Regional and product mismatches, unreported incidents, changing workloads, and dependence between economic and operational events could materially change results. Get engineering and professional legal review before relying on a commitment.

## MiraPay forecast and AI workspace

Use **AI & backup planner** for an offline multinomial Naive Bayes clause classifier. It learns four topics from small bilingual synthetic word lists and examples. Its prompts are prewritten and the model can be wrong. Gemini is a separate optional server call for the pitch only. Use **Forecast & simulate** to open the MiraPay case, then choose **Investigate the deal**.

Each row is a 12-month binary event history. The Beta(1,1) prior yields (event months + 1) / 14 as the next-month prediction. Equal-tailed 90% credible limits describe uncertainty about a stationary event probability. The Brier score evaluates six successive predictions per series, each trained on previous months only, against repeating the last observation. A lower score is better. This small sample cannot establish future accuracy. The company view uses editable invented observations. The separate 2025 cloud view predicts public reporting after that window, not customer failures. Only fictional private rates transfer into the simulation.

Additional charges cover generated tokens, database reads, network egress, SMS, and payment value. Enter the fee per dollar as a fraction. Standby costs apply only when enabled. Standby limits isolated service incidents to switch time, while regional and historical shocks still count. Supplier compensation uses the raw outage and full bill. These mechanics are illustrative.
