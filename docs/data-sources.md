# What the data means

[Google Cloud Storage pricing](https://cloud.google.com/storage/pricing) was checked on 19 December 2026 UTC. The planner uses a static snapshot for Iowa (us-central1), single region, flat namespace. All prices are USD. The rates are publicly published provider facts. No open-data license is asserted.

| Class | GiB-hour | 1,000 A operations | 1,000 B operations | GiB retrieved | Minimum retention |
|---|---:|---:|---:|---:|---|
| Standard | 0.000027397 | 0.005 | 0.0004 | 0 | None |
| Nearline | 0.000013699 | 0.01 | 0.001 | 0.01 | 30 days |
| Coldline | 0.000005479 | 0.02 | 0.01 | 0.02 | 90 days |

The [rate table and example workloads](../public/model.js) drive the calculation. Each 30-day period assumes constant capacity, 10,000 A and 100,000 B operations, same-region reads and objects kept at least 90 days. Multiply stored GiB by 720 hours and the hourly price, then add 10 A units, 100 B units and the retrieved GiB charge. Round monthly to cents before multiplying by 12.

| Synthetic workload | Stored GiB | Read GiB | Budget | Modeled result |
|---|---:|---:|---:|---|
| Long retention | 1024 | 10 | $20 | Coldline $5.44 |
| Weekly checks | 4096 | 3000 | $80 | Nearline $70.60 |
| Full restore drill | 8192 | 8192 | $180 | Standard $161.68 |
| Shared identity failure | 10240 | 100 | $120 | Nearline $102.20 |
| Last minutes of SLA | 20480 | 500 | $500 | No match |

For example, a full drill makes retrieval charges large enough for Standard to beat Coldline. In preset 04 the modeled Coldline design shares identity with the failed system. This is an architecture assumption, not an inherent class feature.

All classes assume 300 seconds for a small recovery checkpoint with existing warm compute. Bulk reads are separate drills. No measured recovery performance, verified isolation, service eligibility or all-in backup price is implied. Compute, network, setup, taxes, labor, discounts and early deletion are excluded. Recheck rates before any real decision.

The [Uptime Institute Global Data Center Survey 2025, pp. 17–18](https://datacenter.uptimeinstitute.com/rs/711-RIA-145/images/2025.Annual.Survey.Report.pdf?version=0#page=17) gives context only. In 2025, 50% of responding operators reported an impactful facility outage over the preceding three years. In 2024 the corresponding figure was 53%. These are separate survey windows. Neither percentage is a backup failure probability or a measure of Croutone's effectiveness.
