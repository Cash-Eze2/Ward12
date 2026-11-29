# Ward12: rules for coding agents

Hackathon prototype (24-hour build). Two surfaces: a **planner dashboard** (which countries need a pharmacy-first pathway most, and how much it would help) and a **symptom routing tool** (built by another developer, placeholder here). All figures come from a **synthetic** dataset. Keep changes small, working, and easy to demo.

## Non-negotiable rules
1. Every page shows this banner: "Prototype on a synthetic dataset. Not medical advice. Figures are not real-world evidence."
2. **Never recalculate** need scores, axes, quadrants, ranks, tags, or the low/central/high presets. Read them from `src/data/data.json`. The only calculation in the app is the estimator slider panel, using the formulas below.
3. **Never show any effect on ED performance or elective waits.** The data does not support one.
4. **Do not edit `src/data/`** (read-only) or **`src/lib/routing/`** (owned by another developer).
5. No API keys, secrets, login, or backend. Ask before adding a dependency.
6. Call the planner "planner" and the patient-facing person "user". Say "doctor-delivered consultations", never just "consultations".
7. Never describe low, central, and high as confidence intervals. They are joint scenarios (low diversion x low uptake, and so on).

## Routes
- `/ (landing page)`: two large cards linking to `/check` and `/planner`.
- `/planner`: quadrant scatter (x = `workforce_axis`, y = `strain_axis`), filters (income_group, who_region, "lowest quarter of workforce density" via `low_workforce_flag`), ranked table by `need_rank`. Clicking a country opens its profile.
- `/country/:iso3`: header (name, score, rank, quadrant, `main_drivers`), `recovery_headline` shown first, then `recovery_tag` and `efficiency_tag` as secondary badges, trend charts with pandemic-phase bands, and the impact estimator panel.
- `/check`: placeholder ("Symptom routing tool, coming soon").
- `/concept`: clearly labelled concept preview of affordable near-expiry stock. Fictional sample data, no working features.
- `/method`: need-score recipe, recovery and efficiency logic, estimator formulas (source text in `method.md`).

## Data contract: `src/data/data.json`
Top-level keys: `meta`, `phases`, `countries[]`, `trends[iso3].quarterly` and `.workforce`, `estimator.inputs[]`, `.presets[]`, `.sensitivity[]`, `.config`.
Key `countries` fields: `iso3`, `country_name`, `income_group`, `who_region`, `staff` (doctors + nurses per 1,000), `workforce_axis`, `strain_axis`, `need_score_0_100`, `need_rank`, `quadrant`, `main_drivers`, `low_workforce_flag`, `ed_baseline`, `ed_gap_pts`, `recovery_progress_pct`, `recovery_headline`, `recovery_tag`, `efficiency_tag`.

## Estimator formulas (browser-side)
- `doctor_hours_freed = population * doctor_consults_per_person * diversion * uptake * minutes_per_consult / 60`
- `extra_doctors_per_1000 = hours_freed / hours_per_doctor_year / population * 1000`
- `pct_doctor_capacity_freed = 100 * hours_freed / (doctors_per_1000 * population / 1000 * hours_per_doctor_year)`
Inputs per country are in `estimator.inputs`; `minutes_per_consult` and `hours_per_doctor_year` are in `estimator.config`. Sliders: diversion 0 to 30%, uptake 0 to 100%. Label results: "Scenario on synthetic data using placeholder assumptions."

## Checks before saying a task is done
- Uganda has `need_rank` 1 and score 100. Norway ranks last with score 0.
- Nigeria, primary care, central preset: about 2.85 million doctor hours, about 1.7% of doctor capacity.
- United Kingdom, same preset: about 2.85 million hours, about 0.75%.
- Malawi, sensitivity multiplier 1.0: about 6.94% of capacity.
- `npm run build` passes with no type errors.

## Workflow
- One small task at a time. Show a diff summary. Do not rewrite unrelated files.
- Work on a feature branch. Pull the latest `main` before merging. Lovable syncs `main`, so do not push broken code there.
