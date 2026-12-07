# ¿Con qué tecnología hacer MantiJob?

Investigación (dic-2026) para decidir el stack de una web de búsqueda de empleo
con filtros complejos, datos externos y UX tipo panel de control. Conclusión al
final: lo que usa este repositorio y por qué.

## 1. Requisitos que condicionan la decisión

- Búsqueda con **muchos filtros + ordenación compuesta** en cliente (los datos
  caben en memoria: ~500–1.000 ofertas por consulta).
- **APIs externas** con CORS imposible (Himalayas, InfoJobs, Adzuna, USAJOBS):
  hace falta un backend proxy.
- **Persistencia ligera** (favoritos, listas, preferencias): no hay datos de
  usuario concurrentes → no hace falta base de datos ni auth.
- Tu stack principal es **React + Node**: coherencia > novedad.
- I18n ES/EN, modo oscuro, sin SSR estricto (no hay SEO crítico: las ofertas
  vienen de fuera y Google no indexa contenido de terceros duplicado).

## 2. Framework de frontend

| Opción | Pros | Contras | Veredicto |
|---|---|---|---|
| **Vite + React 19** (elegido) | Arranque en ms, build en <1 s, cero opiniones, ideal SPA + API propia, DX excelente | Sin SSR/SEO out of the box | ✅ **Ganador** |
| Next.js 15 (App Router) | SSR/RSC, route handlers, imagen | RSC + efectos secundarios para datos en vivo complican un panel de filtros; peso de mantenimiento; overkill sin SEO propio | ❌ |
| Remix / React Router 7 | Formularios y loaders potentes | Aporta poco aquí (no hay forms complejos) | ❌ |
| SvelteKit / Astro | Astro es ideal para contenido | Tu stack y los filtros son React; migrar costaría | ❌ |
| Angular | Solución enterprise completa | Fuera de tu stack | ❌ |

## 3. Backend

| Opción | Pros | Contras | Veredicto |
|---|---|---|---|
| **Express 5** (elegido) | Minimalista, lo domina cualquier fullstack, suficiente para un proxy con caché | Menos rápido que Fastify en benchmarks irreales | ✅ |
| Fastify (JSON schema) | 2–5× más rápido | Aporta complejidad sin ganancia real (1–3 req/s) | 🟡 |
| Hono | Multi-runtime (Bun/Deno/Workers) | Otro ecosistema a mantener | 🟡 |
| Next.js route handlers | Todo en un repo | Mezcla dos modelos de render | ❌ |
| Bun nativo | Muy rápido | Ecosistema aún con diferencias | 🟡 |

**Caché:** mapa en memoria con TTL de 15 min (`server/lib/cache.js`) evita
regresar a los rate-limits de cada portal (RemoteOK pide 1 req/s, Remotive
≤4 consultas/día en producción).

## 4. Capa de datos en cliente

| Opción | Pros | Contras | Veredicto |
|---|---|---|---|
| **fetch + estado propio** (elegido) | Una llamada por consulta, filtros 100 % en cliente, sin dependencias | Algo de código propio | ✅ |
| TanStack Query | Caché, reintentos, dedup | Overhead para un único endpoint | 🟡 |
| Redux Toolkit / Zustand | Estado global potente | Con TS + Context + localStorage ya es suficiente | 🟡 |
| Apollo/GraphQL | — | No hay API GraphQL propia | ❌ |

## 5. Persistencia

| Opción | Veredicto |
|---|---|
| **localStorage** (elegido) | ✅ Sin servidor, instantáneo, sin migraciones. Favoritos/listas/pesos viven en el navegador. Ideal para uso personal. |
| IndexedDB (Dexie) | 🟡 Si algún día guardas descripciones completas o miles de ofertas |
| SQLite (better-sqlite3 / libSQL) | 🟡 Solo si quieres sincronizar entre dispositivos o cuentas de usuario |

## 6. UI y estilos

| Opción | Veredicto |
|---|---|
| **Tailwind CSS v4 + `@tailwindcss/vite`** (elegido) | ✅ Temas claro/oscuro con una clase, utilidades para 200+ variantes, sin runtime extra |
| CSS Modules / vanilla CSS | 🟡 Menos dependencias, mucho más código repetido |
| MUI / Ant Design | ❌ Look de panel administrativo, bundle grande |
| shadcn/ui + Radix | 🟡 Buenísimo si quieres componentes accesibles complejos (menus, dialogs). Se puede añadir encima de Tailwind sin tocar nada |

**Drag & drop de la barra de prioridades:** HTML5 nativo (`draggable`) en vez de
`@dnd-kit` o `pragmatic-drag-and-drop`: son 5 chips horizontales, no un Kanban
con multi-contenedor. Si crece, añadir `@dnd-kit/sortable`.

## 7. Internacionalización

| Opción | Veredicto |
|---|---|
| **Diccionario propio ES/EN + contexto** (elegido) | ✅ 0 dependencias, 2 archivos, t() con variables. Para 2 idiomas y ~180 claves es lo correcto |
| i18next + react-i18next | 🟡 A partir de 3-4 idiomas o plurales complejos (Intl.PluralRules) |
| FormatJS / react-intl | 🟡 Si necesitas fechas, números y plurales muy ricos |

Tema oscuro: clase `.dark` en `<html>` + `@custom-variant dark` de Tailwind v4,
leído antes de pintar desde `localStorage` para evitar el flash blanco.

## 8. Fechas, zonas horarias y salarios

- **Zona horaria**: `Intl.DateTimeFormat` con IANA (`Europe/Madrid`,
  `America/New_York`) → respeta DST y desfases de media hora. Sin dependencias.
  Luxon sería más cómodo si hubiera muchas zonas; para calcular el offset de dos
  zonas basta `Intl`.
- **Salarios**: normalización propia a €/año con tasas fijas. Si quieres tipo
  vivo: `exchangerate.host` o ECB (gratis) + caché diaria.
- **Cifras/fechas**: `Intl.NumberFormat` / `Intl.RelativeTimeFormat`.

## 9. Datos (de qué portales)

La decisión técnica real está en **qué fuentes** y no en el framework:

- **APIs abiertas sin clave**: Remotive, RemoteOK, Himalayas, Arbeitnow, Jobicy,
  Greenhouse/Lever/Ashby, HN (Algolia).
- **APIs con clave gratuita**: InfoJobs (España), Adzuna (19 países), USAJOBS,
  Reed, Findwork, Jooble.
- **Prohibido scrapear**: Indeed, LinkedIn, Glassdoor, InfoJobs (sus ToS) →
  enlaces manuales en la UI.

Ver detalle en `README.md` y el panel *Búsquedas extras a mano*.

## 10. Testing y calidad

- `tsc --noEmit` (tipos estrictos).
- `scripts/smoke.mjs`: Edge headless (`puppeteer-core`, sin descargar navegador)
  comprobando que no haya errores de consola, que entren ofertas, paneles, i18n y
  tema. Capturas en `scripts/smoke-*.png`.
- Si el proyecto crece: Vitest para `lib/filters.ts` (la ordenación por
  prioridades es la pieza más propensa a regresiones) + Playwright.

## Conclusión: stack elegido

```
React 19 + TypeScript + Vite 7        SPA rápida, tipos, DX
Tailwind CSS v4                       temas claro/oscuro sin fricción
Context propio (store) + localStorage estado y persistencia sin dependencias
Express 5 (Node 24)                   proxy de APIs + caché + clasificación geo
Sin ORM, sin auth, sin SSR            complejidad acorde al alcance
```

**Cuándo cambiar:**
- Añadir usuarios/sincronizar → SQLite/Postgres + auth (NextAuth o sesión simple).
- SEO para artículos de consejos → Astro o Next.js solo para esa parte.
- Más de 3 idiomas → i18next.
- Kanban de candidaturas con arrastre entre columnas → `@dnd-kit`.
