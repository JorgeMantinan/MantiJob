# MantiJob

[![CI](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/MantiJob/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Web para encontrar trabajo (pensada para programadores) con filtros que no existen
en los portales clásicos: **compatibilidad real con España**, zona horaria,
tipo de contrato, prioridades arrastrables y listas propias.

```
npm install                                   # o: pnpm install
npm run dev                                   → http://localhost:5173  (API en :3001)
npm run build && npm run start                → producción en http://localhost:3001
npm run smoke                                 → test visual en Edge headless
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

## Estructura

```
server/                Express (JS, sin build)
  index.js             /api/jobs · /api/sources · /api/manual-searches
  lib/geo.js           veredicto España + solape horario IANA
  lib/salary.js        normalización a €/año
  lib/detect.js        seniority, años, horas, contrato, stack
  lib/normalize.js     fuente → Job canónico (dedupe incluido)
  sources/*.js         adaptadores por portal
  data/manual-searches.js  enlaces profundos categorizados
  data/demo.js         dataset de respaldo si todas las fuentes fallan
src/                   React 19 + TypeScript (Vite)
  lib/filters.ts       filtros + ordenación por prioridades
  state/store.tsx      estado global + persistencia localStorage
  components/          Header, PriorityBar, FilterPanel, JobCard, paneles
  i18n/                es.ts · en.ts (sin dependencias)
scripts/smoke.mjs      test visual con Edge headless
docs/STACK.md          investigación de tecnologías
```

## Ordenación por prioridades (cómo funciona)

La barra no «filtra», **ordena**. Los criterios activos se comparan en el orden
del array (izquierda primero): si empatan en el primero, manda el segundo, y así
hasta el final. Los datos ausentes (p. ej. sin salario publicado) **siempre van
al final**, nunca ocupan el primer puesto.

Por defecto: `Salario ↓ · Compat. España ↓ · Solape horario ↓ · Horas/semana ↑ · Antigüedad ↓`.
Se pueden añadir: Relevancia, Nivel, Años encajados.

## Roadmap sugerido

- Recordatorio semanal de nuevas ofertas (Web Push o Telegram, ya hay precedentes)
- Importar CSV de tus candidaturas y unir listas
- Conversión de divisas con tipo de cambio vivo (hoy: tasas fijas en `server/lib/salary.js`)
- Estimación de «coste real» de contractor (vacaciones y prestaciones) para comparar con EOR
