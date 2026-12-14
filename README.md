# Steroid Plotter clone

A clean-room reimplementation of the steroidplotter.com web app: cycle plotter plus the three
companion calculators, built as a React + TypeScript SPA on Vite.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm test         # unit tests (vitest)
```

## What is included

- **Home** - preset protocols grouped as AAS cycles, TRT/HRT and weight loss; each opens the
  plotter through the same query-string format as the original site.
- **Plotter (`/plot`)**
  - protocol name, author, cycle length (1-52 or 104 weeks), start date and dynamic date
  - unlimited compounds with dose, category, compound, ester/form, offset, schedule, week range,
    accumulate/compare switch and a -100%..+100% blood level adjustment
  - Highcharts concentration chart with zoom, pan (shift), PNG/CSV/JSON export
  - shareable URL that round-trips with the original site's parameter grammar
  - generated protocol summary with real calendar dates per compound
- **Calculators**
  - `/testosterone-conversion-tool` - ng/dl, nmol/l, pg/ml, ng/ml
  - `/free-testosterone-calculator` - free and bioavailable testosterone from total T, SHBG, albumin
  - `/deficit-calculator` - TDEE deficit plan with macros, warnings and a progress projection chart

## How the pharmacokinetic model works

`src/lib/pk.ts` implements the same simplified one-compartment model used by the reference app:

- each compound/ester carries `half` (elimination half-life), `tmax`, `cmax` per mg,
  `bioavailability` and an optional `multiplier`;
- a single dose produces either a linear rise to `tmax` followed by exponential decay (when
  `cmax`/`tmax` are known) or first-order absorption followed by first-order elimination;
- repeated doses are summed by superposition over a 24-samples-per-day time axis, with
  3-decimal accumulation, including the special 3x/day and 3x/week schedules;
- matching compounds accumulate into one series unless every row is switched to compare.

The compound catalog (`src/data/compounds.ts`) keeps the effective numeric parameters of the
public calculator so the curves match the original.

## Deploy on GitHub Pages

The app is a static SPA, so it runs on GitHub Pages (no backend needed):

1. Push the repo to GitHub.
2. In the repository, go to **Settings -> Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`: `.github/workflows/deploy.yml` builds the app, adds a `404.html`
   SPA fallback and deploys it.

For a project page (`https://<owner>.github.io/<repo>/`) the workflow sets
`BASE_PATH=/<repo>/`; use `/` for a user site or a custom domain.

## Notes

- No backend: all state lives in the browser and the URL.
- Pharmacokinetic values are estimates, not medical advice.
- Highcharts is used under its non-commercial license.
