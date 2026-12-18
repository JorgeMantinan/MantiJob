# MantiJob

> 🇬🇧 English · 🇪🇸 [Español](README.md)

[![CI](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Job-search website (aimed at programmers) with filters that don't exist
in the classic portals: **real compatibility with Spain**, time zone,
contract type, draggable priorities and your own lists.

```
npm install                                   # o: pnpm install
npm run dev                                   → http://localhost:5173  (API en :3001)
npm run dev:server                            → solo la API, :3001 (node --watch)
npm run dev:client                            → solo la web, :5173 (Vite)
npm run typecheck                             → comprobación de tipos (tsc --noEmit)
npm run build && npm run start                → producción en http://localhost:3001
npm run smoke                                 → test visual en Edge headless (Windows)
npm run i18n                                  → comprueba traducciones
```

**With pnpm** (10+) it works the same: `pnpm install && pnpm run dev`.
Important detail: pnpm **blocks dependency build scripts for security**
(a countermeasure against the 2025-2026 worms like *Shai-Hulud* and
*ChainDrop*), and Vite needs `esbuild` to run its `postinstall`. That's why
`pnpm-workspace.yaml` exists, which approves **only** `esbuild`:

```yaml
allowBuilds:
  esbuild: true
```

If you ever add a dependency with its own build (e.g. `sharp`), you'll have
to approve it with `pnpm approve-builds`.

## Requirements

- **Node.js 24** (the version CI pins in `.github/workflows/ci.yml`).
- `npm` or **pnpm 10+** (with `pnpm-workspace.yaml` approving the
  `esbuild` build).
- Browser for the visual test: **Windows with Microsoft Edge** — `npm run smoke`
  uses the fixed path
  `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
  (`scripts/smoke.mjs`) and needs the server running (`npm run start`); on
  Linux/macOS it doesn't work and that's why it's left out of CI.
- No API key is required: without `.env` the 5 open
  sources work.

## Installation

```bat
npm install          :: o: pnpm install
copy .env.example .env
```

All the keys in `.env.example` are **optional and free**; without them the
site keeps working with the open sources:

| Key | What it provides |
|---|---|
| `INFOJOBS_CLIENT_ID` · `INFOJOBS_CLIENT_SECRET` | Spain — InfoJobs ([developer.infojobs.net](https://developer.infojobs.net)) |
| `ADZUNA_APP_ID` · `ADZUNA_APP_KEY` | Spain/Europe — Adzuna, 250 searches/day free ([developer.adzuna.com](https://developer.adzuna.com)) |
| `USAJOBS_API_KEY` · `USAJOBS_USER_EMAIL` | USA — USAJOBS; the email is your User-Agent ([developer.usajobs.gov](https://developer.usajobs.gov)) |
| `HIMALAYAS_API_KEY` | Optional: raises Himalayas' rate limit (slower without a key) |

## What you asked for and where it is

| Request | Where it is |
|---|---|
| Search abroad remotely, filtering by **Europe** or **United States**, and also **Spain** | *Where to work* filter: Spain · Europe · United States · Worldwide remote · Latam · Rest of the world |
| **Freelancer (autónomo) or via EOR** | *Contract type* filter: Freelancer/contractor · EOR · Direct employee (+ "include those that don't specify") |
| Filter by **years of experience** and by **role** (mergeable: 3 years + Senior Developer / Fullstack…) | *Your experience* (slider + "only matching my years") and *Role / keywords* with combinable chips in **All (and)** / **Any (or)** mode |
| Filter by **level** (Junior, SemiSenior, Senior…) | *Role level* filter |
| Filter by **salary** and **sort it ascending/descending** | *Annual salary (€)* min/max + ↕ on the "Salary" criterion in the priority bar |
| Filter by **working hours** | *Working hours*: any ≤35 h · ≤40 h · 32 h (4 days) |
| **Sort by importance** by dragging in a horizontal bar (left = most important) | **Priority bar**: drag the criteria; they are compared in that order and ties are broken by the next criterion. Each one has ↕ to invert it |
| The problem of **US-remote jobs that don't let you work from Spain** | See next section |
| **Which portal each application comes from** | "Source:" badge + direct link on every card |
| **Extra manual searches** (where scraping isn't legal) | Low-key button in the header (dashed border) and in the footer: categories **United States · Europe · Global · Spain** with the link already built with your search |
| **Technologies** | `docs/STACK.md` |
| **ES/EN and dark/light mode** | Header: language selector and moon/sun (persist in localStorage) |
| **Favorites** and **lists** (USA, Spain, Junior…) | Star ★ and folder 📁 on every card; "Saved" panel with pre-created lists: **USA, Spain, Junior, Remote** |

## The "remote US" problem (the serious part)

The analysis of **14,679 remote postings** (RoleSense, Aug 2026) says that
**51.9% are US-only** and that **~44% don't even state where they hire from**.
MantiJob attacks the problem with three layers (`server/lib/geo.js`):

1. **Structured API field** when it exists: Himalayas exposes
   `locationRestrictions` (countries) and `timezoneRestrictions` (UTC offsets),
   Jobicy `jobGeo`, Remotive `candidate_required_location`.
2. **Literal phrases from the posting** (regex): *must reside in the US*,
   *authorized to work in the US without sponsorship*, *US persons only*,
   *excluding Spain*, *within 4 hours of Pacific Time*…
3. **Real time-zone overlap**: computed with IANA zones (`Europe/Madrid`,
   `America/New_York`…) via `Intl`, daylight saving included, comparing
   your 9–17 workday with the team's.

This yields four verdicts shown on every posting, **with the literal quote and the
reason** so you can verify it:

| Badge | Meaning |
|---|---|
| ✅ Compatible with Spain | Worldwide or Europe/Spain with no time-zone block |
| ⚠️ With conditions | Limited to a country that works for you, but with caveats (time zone, contractor…) |
| ❓ No country data | The posting doesn't say where they hire |
| 🚫 Blocked for Spain | US residency, work authorization, no overlap or explicit exclusion |

You can require a **minimum overlap (2/4/6 h)** and decide which verdicts to show.

> Automatic detection on the text: about half of the restrictions are
> implicit. Always open the original posting and check.

## Extra manual searches (without illegal scraping)

Indeed, LinkedIn, Glassdoor and InfoJobs prohibit scraping in their terms
(InfoJobs says so literally; Indeed prohibits bots; LinkedIn in its User Agreement;
Glassdoor stopped offering an API in 2023). That's why **nothing will be scraped**: those
portals live in the "Extra manual searches" panel, with deep links already
built with your term:

- **United States**: LinkedIn remote (`f_WT=2`), Indeed, USAJOBS, Dice, Wellfound, Built In, Cord
- **Europe**: LinkedIn Europe, EURES (EU), Welcome to the Jungle, StepStone, Reed, Arbeitnow, Adzuna
- **Global**: LinkedIn worldwide, We Work Remotely, HN *Who is hiring*, Findwork, Jora, Glassdoor (verify companies)
- **Spain**: InfoJobs, LinkedIn, Indeed Spain, Empléate (SEPE), Jooble, Adzuna, trabajo.org

## Integrated sources (only allowed APIs)

| Source | Key | Region |
|---|---|---|
| Remotive | no | Global |
| Remote OK | no | Global |
| Himalayas | optional | Global (structured country and time-zone data) |
| Arbeitnow | no | Europe/UK |
| Jobicy | no | Global (geo `usa`/`europe`) |
| InfoJobs | yes, free | Spain |
| Adzuna | yes, free | Spain/Europe/USA |
| USAJOBS | yes, free | USA |

Keys in `.env` (template in `.env.example`). Without keys, 5 sources work.
Mandatory attribution in the footer: Remotive, Remote OK, Himalayas, Arbeitnow,
Jobicy and the respective portals.

## API (`server/index.js`)

No authentication, same origin as the site; in production Express also serves
the `dist/` build:

| Method and path | What it returns |
|---|---|
| `GET /api/jobs` | Postings aggregated from all sources, normalized and classified. Query: `search`, `regions` (`es,eu,us,worldwide,latam,other`), `zone` (e.g. `Europe/Madrid`) and `minOverlap` (minimum hours of time overlap). 15-minute cache; if all sources fail it returns the demo dataset. |
| `GET /api/sources` | Per-source status (ok/failure, number of postings, error). |
| `GET /api/manual-searches` | Categories of manual searches (deep links to portals). |
| `GET /api/rates` | ECB exchange rates and net→gross factor. |
| `GET /api/health` | `{ ok, now }` — health ping. |

## Structure

```
server/                Express (JS, sin build)
  index.js             /api/jobs · /api/sources · /api/manual-searches · /api/rates · /api/health
  lib/geo.js           veredicto España + solape horario IANA
  lib/salary.js        normalización a €/año + tipos de cambio del BCE
  lib/detect.js        seniority, años, horas, contrato, stack
  lib/normalize.js     fuente → Job canónico (dedupe incluido)
  lib/cache.js         caché en memoria de /api/jobs (15 min)
  lib/util.js          loadEnv y utilidades
  sources/*.js         adaptadores por portal (8 fuentes + index)
  data/manual-searches.js  enlaces profundos categorizados
  data/demo.js         dataset de respaldo si todas las fuentes fallan
src/                   React 19 + TypeScript (Vite)
  App.tsx · main.tsx   raíz de la app
  lib/                 api, filters, format, query, storage, types
  state/store.tsx      estado global + persistencia localStorage
  components/          Header, PriorityBar, FilterPanel, JobCard, JobList,
                       paneles (Lists, Profile, Settings, ManualSearches…)
  i18n/                es.ts · en.ts · I18nProvider (sin dependencias)
  styles/index.css     Tailwind v4
scripts/i18n-check.mjs comprueba claves ES/EN (npm run i18n)
scripts/smoke.mjs      test visual con Edge headless (npm run smoke)
docs/STACK.md          investigación de tecnologías
```

## Priority ordering (how it works)

The bar doesn't "filter", it **sorts**. The active
criteria are compared in array order (leftmost first): if they tie on the first, the
second one decides, and so on to the end. Missing data (e.g. no published
salary) **always goes to the end**, never takes first place.

By default: `Salario ↓ · Compat. España ↓ · Solape horario ↓ · Horas/semana ↑ · Antigüedad ↓`.
You can add: Relevance, Level, Matching years.

## Deployment

- **Manual, on your PC**: `npm run build` (Vite → `dist/`) and then
  `npm run start` (`node server/index.js`, port 3001). Express serves `dist/`
  and falls back to `index.html` for any route that isn't `/api`.
- **No Docker, no Vercel or external services**: a single process that
  exposes both the API and the static site; designed to run locally.
- The variables are read from `.env` **on server
  startup** (`loadEnv()` in `server/lib/util.js`, no dependencies); if you change a key, restart the
  server (`npm run dev:server` already does it by itself with `node --watch`).

## Checks and tests

```bat
npm run typecheck   :: tsc --noEmit: tipos de la web
npm run i18n        :: i18n-check.mjs: toda clave t("...") existe en ES y EN
npm run smoke       :: smoke.mjs: Edge headless (Windows, con el servidor levantado)
```

- **There's no Jest or pytest**: the suite is typecheck + i18n + build (+ the visual smoke test locally).
- **`npm run smoke`** (`scripts/smoke.mjs`) opens the site in Edge headless and
  checks that postings appear, that filters and priorities render, the
  manual searches panel, the switch to English and dark mode; it prints a
  **JSON report** with the console errors and screenshots at `scripts/smoke-*.png`
  (it doesn't exit with an error code: check the JSON). It uses the fixed Windows Edge path and
  needs prior `npm run build && npm run start`.
- **CI** (`.github/workflows/ci.yml`, push/PR to `main`): Node 24 → `npm ci`,
  `node --check` of the syntax of `server/` and `scripts/`, `npm run typecheck`,
  `npm run build` and upload of `dist/` as an artifact (7 days). The smoke test is
  left out of CI on purpose, so that the pipeline stays deterministic.

## Suggested roadmap

- Weekly reminder of new postings (Web Push or Telegram, there are precedents)
- Import a CSV of your applications and merge lists
- Currency conversion with live exchange rates (today: fixed rates in `server/lib/salary.js`)
- "Real cost" estimate for a contractor (vacations and benefits) to compare against EOR
