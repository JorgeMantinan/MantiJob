# MantiJob

> 🇬🇧 [English](README.en.md) · 🇪🇸 Español

[![CI](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Web para encontrar trabajo (pensada para programadores) con filtros que no existen
en los portales clásicos: **compatibilidad real con España**, zona horaria,
tipo de contrato, prioridades arrastrables y listas propias.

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

**Con pnpm** (10+) funciona igual: `pnpm install && pnpm run dev`.
Detalle importante: pnpm **bloquea por seguridad** los scripts de compilación de
las dependencias (medida contra los gusanos de 2025-2026 como *Shai-Hulud* y
*ChainDrop*), y Vite necesita que `esbuild` ejecute su `postinstall`. Por eso
existe `pnpm-workspace.yaml`, que aprueba **solo** `esbuild`:

```yaml
allowBuilds:
  esbuild: true
```

Si algún día añades una dependencia con build propio (p. ej. `sharp`), tendrás
que aprobarla con `pnpm approve-builds`.

## Requisitos

- **Node.js 24** (la versión que fija CI en `.github/workflows/ci.yml`).
- `npm` o **pnpm 10+** (con `pnpm-workspace.yaml` que aprueba el build de
  `esbuild`).
- Navegador para el test visual: **Windows con Microsoft Edge** — `npm run smoke`
  usa la ruta fija
  `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
  (`scripts/smoke.mjs`) y necesita el servidor levantado (`npm run start`); en
  Linux/macOS no funciona y por eso queda fuera de CI.
- Ninguna clave de API es obligatoria: sin `.env` funcionan las 5 fuentes
  abiertas.

## Instalación

```bat
npm install          :: o: pnpm install
copy .env.example .env
```

Todas las claves de `.env.example` son **opcionales y gratuitas**; sin ellas la
web sigue funcionando con las fuentes abiertas:

| Clave | Qué aporta |
|---|---|
| `INFOJOBS_CLIENT_ID` · `INFOJOBS_CLIENT_SECRET` | España — InfoJobs ([developer.infojobs.net](https://developer.infojobs.net)) |
| `ADZUNA_APP_ID` · `ADZUNA_APP_KEY` | España/Europa — Adzuna, 250 búsquedas/día gratis ([developer.adzuna.com](https://developer.adzuna.com)) |
| `USAJOBS_API_KEY` · `USAJOBS_USER_EMAIL` | EE.UU. — USAJOBS; el email es tu User-Agent ([developer.usajobs.gov](https://developer.usajobs.gov)) |
| `HIMALAYAS_API_KEY` | Opcional: sube el rate limit de Himalayas (sin clave va más lento) |

## Qué pediste y dónde está

| Petición | Dónde está |
|---|---|
| Buscar en el extranjero en remoto, filtrando por **Europa** o **Estados Unidos**, y también **España** | Filtro *Dónde trabajar*: España · Europa · Estados Unidos · Remoto mundial · Latam · Resto del mundo |
| **Autónomo o por EOR** | Filtro *Tipo de contrato*: Autónomo/contractor · EOR · Empleado directo (+ «incluir las que no especifican») |
| Filtrar por **años de experiencia** y por **puesto** (fusionables: 3 años + Senior Developer / Fullstack…) | *Tu experiencia* (slider + «solo acordes a mis años») y *Puesto / palabras clave* con chips combinables en modo **Todos (y)** / **Alguno (o)** |
| Filtro por **puesto de nivel** (Junior, SemiSenior, Senior…) | Filtro *Nivel del puesto* |
| Filtrar por **salario** y **ordenarlo ascendente/descendente** | *Salario anual (€)* min/max + ↕ sobre el criterio «Salario» en la barra de prioridades |
| Filtro por **horas de trabajo** | *Horas de trabajo*: cualquier ≤35 h · ≤40 h · 32 h (4 días) |
| **Ordenar por importancia** arrastrando en barra horizontal (izquierda = más importante) | **Barra de prioridades**: arrastra los criterios; se comparan en ese orden y los empates los resuelve el siguiente criterio. Cada uno tiene ↕ para invertir |
| El problema de los **remotos de USA que no te dejan trabajar desde España** | Ver sección siguiente |
| **De qué portal viene cada candidatura** | Badge «Fuente:» + enlace directo en cada tarjeta |
| **Búsquedas extras a mano** (donde no se puede hacer scraping legalmente) | Botón poco visible en la cabecera (borde discontinuo) y en el pie: categorías **Estados Unidos · Europa · Global · España** con el enlace ya construido con tu búsqueda |
| **Tecnologías** | `docs/STACK.md` |
| **ES/EN y modo oscuro/claro** | Cabecera: selector de idioma y luna/sol (persisten en localStorage) |
| **Favoritos** y **listas** (USA, España, Junior…) | Estrella ★ y carpeta 📁 en cada tarjeta; panel «Guardados» con listas precreadas: **USA, España, Junior, Remoto** |

## El problema de «remote US» (la parte seria)

El análisis de **14.679 anuncios remotos** (RoleSense, ago-2026) dice que el
**51,9 % son solo-EE.UU.** y que **~44 % ni siquiera indican dónde contratan**.
MantiJob ataca el problema con tres capas (`server/lib/geo.js`):

1. **Campo estructurado de la API** cuando existe: Himalayas expone
   `locationRestrictions` (países) y `timezoneRestrictions` (offsets UTC),
   Jobicy `jobGeo`, Remotive `candidate_required_location`.
2. **Frases literales del anuncio** (regex): *must reside in the US*,
   *authorized to work in the US without sponsorship*, *US persons only*,
   *excluding Spain*, *within 4 hours of Pacific Time*…
3. **Solape horario real**: se calcula con zonas IANA (`Europe/Madrid`,
   `America/New_York`…) vía `Intl`, con horario de verano incluido, comparando
   tu jornada 9–17 con la del equipo.

Salen cuatro veredictos visibles en cada oferta, **con la cita literal y el
motivo** para que puedas verificarlo:

| Badge | Significado |
|---|---|
| ✅ Compatible con España | Worldwide o Europa/España y sin bloqueo horario |
| ⚠️ Con condiciones | Limitado a un país que te sirve, pero con reservas (huso, contractor…) |
| ❓ Sin datos de país | El anuncio no dice dónde contratan |
| 🚫 Bloqueado para España | Residencia en EE.UU., autorización de trabajo, sin solape o exclusión explícita |

Puedes exigir un **solape mínimo (2/4/6 h)** y decidir qué veredictos mostrar.

> Detección automática sobre el texto: ~la mitad de las restricciones están
> implícitas. Siempre abre la oferta original y comprueba.

## Búsquedas extras a mano (sin scraping ilegal)

Indeed, LinkedIn, Glassdoor e InfoJobs prohíben el scraping en sus condiciones
(InfoJobs lo dice literalmente; Indeed prohíbe bots; LinkedIn su User Agreement;
Glassdoor dejó de ofrecer API en 2023). Por eso **no se scrapeará nada**: esos
portales viven en el panel «Búsquedas extras a mano», con enlaces profundos ya
construidos con tu término:

- **Estados Unidos**: LinkedIn remoto (`f_WT=2`), Indeed, USAJOBS, Dice, Wellfound, Built In, Cord
- **Europa**: LinkedIn Europa, EURES (UE), Welcome to the Jungle, StepStone, Reed, Arbeitnow, Adzuna
- **Global**: LinkedIn worldwide, We Work Remotely, HN *Who is hiring*, Findwork, Jora, Glassdoor (verificar empresas)
- **España**: InfoJobs, LinkedIn, Indeed España, Empléate (SEPE), Jooble, Adzuna, trabajo.org

## Fuentes integradas (solo APIs permitidas)

| Fuente | Clave | Región |
|---|---|---|
| Remotive | no | Global |
| Remote OK | no | Global |
| Himalayas | opcional | Global (datos estructurados de países y husos) |
| Arbeitnow | no | Europa/UK |
| Jobicy | no | Global (geo `usa`/`europe`) |
| InfoJobs | sí, gratis | España |
| Adzuna | sí, gratis | España/Europa/EE.UU. |
| USAJOBS | sí, gratis | EE.UU. |

Claves en `.env` (plantilla en `.env.example`). Sin claves funcionan 5 fuentes.
Atribución obligatoria en el pie: Remotive, Remote OK, Himalayas, Arbeitnow,
Jobicy y los portales respectivos.

## API (`server/index.js`)

Sin autenticación y en el mismo origen que la web; en producción Express sirve
además el build de `dist/`:

| Método y ruta | Qué devuelve |
|---|---|
| `GET /api/jobs` | Ofertas agregadas de todas las fuentes, normalizadas y clasificadas. Query: `search`, `regions` (`es,eu,us,worldwide,latam,other`), `zone` (p. ej. `Europe/Madrid`) y `minOverlap` (horas mínimas de solape horario). Caché de 15 min; si fallan todas las fuentes devuelve el dataset de demo. |
| `GET /api/sources` | Estado por fuente (ok/fallo, número de ofertas, error). |
| `GET /api/manual-searches` | Categorías de búsquedas a mano (enlaces profundos a portales). |
| `GET /api/rates` | Tipos de cambio del BCE y factor neto→bruto. |
| `GET /api/health` | `{ ok, now }` — sondeo de vida. |

## Estructura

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

## Ordenación por prioridades (cómo funciona)

La barra no «filtra», **ordena**. Los criterios activos se comparan en el orden
del array (izquierda primero): si empatan en el primero, manda el segundo, y así
hasta el final. Los datos ausentes (p. ej. sin salario publicado) **siempre van
al final**, nunca ocupan el primer puesto.

Por defecto: `Salario ↓ · Compat. España ↓ · Solape horario ↓ · Horas/semana ↑ · Antigüedad ↓`.
Se pueden añadir: Relevancia, Nivel, Años encajados.

## Despliegue

- **Manual, en tu PC**: `npm run build` (Vite → `dist/`) y después
  `npm run start` (`node server/index.js`, puerto 3001). Express sirve `dist/`
  y hace *fallback* a `index.html` para cualquier ruta que no sea `/api`.
- **Sin Docker, sin Vercel ni servicios externos**: un único proceso que a la
  vez expone la API y la web estática; pensada para correr en local.
- Las variables se leen de `.env` **al arrancar** el servidor (`loadEnv()` en
  `server/lib/util.js`, sin dependencias); si cambias una clave, reinicia el
  servidor (`npm run dev:server` ya lo hace solo con `node --watch`).

## Checks y tests

```bat
npm run typecheck   :: tsc --noEmit: tipos de la web
npm run i18n        :: i18n-check.mjs: toda clave t("...") existe en ES y EN
npm run smoke       :: smoke.mjs: Edge headless (Windows, con el servidor levantado)
```

- **No hay Jest ni pytest**: la batería es typecheck + i18n + build (+ el smoke
  visual en local).
- **`npm run smoke`** (`scripts/smoke.mjs`) abre la web en Edge headless y
  comprueba que salgan ofertas, que se rendericen filtros y prioridades, el
  panel de búsquedas manuales, el cambio a inglés y el modo oscuro; imprime un
  **informe JSON** con los errores de consola y las capturas de `scripts/smoke-*.png`
  (no sale con código de error: revisa el JSON). Usa la ruta fija de Edge de
  Windows y necesita `npm run build && npm run start` previos.
- **CI** (`.github/workflows/ci.yml`, push/PR a `main`): Node 24 → `npm ci`,
  `node --check` de la sintaxis de `server/` y `scripts/`, `npm run typecheck`,
  `npm run build` y subida de `dist/` como artefacto (7 días). El smoke queda
  fuera de CI a propósito, para que el pipeline sea determinista.

## Roadmap sugerido

- Recordatorio semanal de nuevas ofertas (Web Push o Telegram, ya hay precedentes)
- Importar CSV de tus candidaturas y unir listas
- Conversión de divisas con tipo de cambio vivo (hoy: tasas fijas en `server/lib/salary.js`)
- Estimación de «coste real» de contractor (vacaciones y prestaciones) para comparar con EOR
