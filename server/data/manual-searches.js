/**
 * Búsquedas extra a mano: enlaces profundos a portales que NO se pueden
 * integrar por API de forma legal (Indeed, LinkedIn, Glassdoor, InfoJobs
 * por scraping — sus ToS lo prohíben explícitamente).
 *
 * {q} se sustituye por la búsqueda actual (URL-encoded).
 * Verificado en dic 2026.
 */
export const MANUAL_SEARCHES = [
  {
    id: "usa",
    label: { es: "Estados Unidos", en: "United States" },
    location: "United States",
    items: [
      { id: "li-us", name: "LinkedIn (remoto en USA)", url: "https://www.linkedin.com/jobs/search?keywords={q}&location={location}&f_WT=2", note: { es: "f_WT=2 = remoto. API cerrada y ToS prohíben scraping: búscalo a mano.", en: "f_WT=2 = remote. Closed API, ToS forbid scraping: search manually." } },
      { id: "indeed-us", name: "Indeed USA", url: "https://www.indeed.com/jobs?q={q}&l=Remote", note: { es: "Su API fue retirada y su ToS prohíbe bots. Ojo: Indeed no deja filtrar por requisito de residencia («Resident requirement») — esos anuncios hay que descartarlos a mano o usar MantiJob.", en: "Their API was retired and their ToS bans bots. Note: Indeed cannot filter by residency requirement (\"Resident requirement\") — discard those manually or use MantiJob." } },
      { id: "usajobs", name: "USAJOBS (gobierno federal)", url: "https://www.usajobs.gov/Search/?k={q}&l=Remote", note: { es: "Tiene API oficial gratuita: configura USAJOBS_API_KEY en .env para traerla aquí.", en: "Free official API: set USAJOBS_API_KEY in .env to pull it here." } },
      { id: "dice", name: "Dice (tech USA)", url: "https://www.dice.com/jobs?q={q}&remote=true", note: { es: "Portal tech de EE.UU., sin API pública.", en: "US tech board, no public API." } },
      { id: "wellfound", name: "Wellfound / startups", url: "https://wellfound.com/jobs?keywords={q}", note: { es: "Startups de EE.UU. (antes AngelList): sin API desde 2023.", en: "US startups (ex-AngelList): no API since 2023." } },
      { id: "builtin", name: "Built In (por ciudad)", url: "https://www.builtin.com/jobs?search={q}", note: { es: "Tech por ciudad: builtinsf.com, builtinnyc.com...", en: "Tech per city: builtinsf.com, builtinnyc.com..." } },
      { id: "cord", name: "Cord (remoto)", url: "https://cord.com/jobs?search={q}", note: { es: "Sin API pública.", en: "No public API." } },
    ],
  },
  {
    id: "europa",
    label: { es: "Europa", en: "Europe" },
    location: "Europe",
    items: [
      { id: "li-eu", name: "LinkedIn (remoto en Europa)", url: "https://www.linkedin.com/jobs/search?keywords={q}&location={location}&f_WT=2", note: { es: "Mejor alcance europeo; hazlo a mano.", en: "Best EU reach; do it manually." } },
      { id: "eures", name: "EURES (portal oficial UE)", url: "https://europa.eu/eures/portal/jv-se/search?keywordsEverywhere={q}&orderBy=BEST_MATCH&resultsPerPage=10&lang=es", note: { es: "Oficial de la Unión Europea. No tiene API pública, sí enlace profundo.", en: "EU official portal. No public API, deep link works." } },
      { id: "wttj", name: "Welcome to the Jungle", url: "https://www.welcometothejungle.com/en/jobs?query={q}", note: { es: "El gran portal europeo (antes Otta). Sin API oficial.", en: "Big European board (ex-Otta). No official API." } },
      { id: "stepstone-de", name: "StepStone Alemania", url: "https://www.stepstone.de/jobs/{q}", note: { es: "Alemania/Países Bajos: solo partners, sin API candidato.", en: "Germany/Netherlands: partner-only API." } },
      { id: "reed-uk", name: "Reed (Reino Unido)", url: "https://www.reed.co.uk/jobs/{q}-jobs", note: { es: "Con API gratuita de clave si quieres añadirla.", en: "Has a free key API if you want to add it." } },
      { id: "arbeitnow-web", name: "Arbeitnow (EU/UK)", url: "https://www.arbeitnow.com/jobs?remote=true", note: { es: "Ya se integra por API en MantiJob.", en: "Already integrated via API in MantiJob." } },
      { id: "adzuna-de", name: "Adzuna Alemania", url: "https://www.adzuna.com/search?q={q}", note: { es: "Adzuna tiene API (clave gratis en .env).", en: "Adzuna has an API (free key in .env)." } },
    ],
  },
  {
    id: "global",
    label: { es: "Global / remoto", en: "Global / remote" },
    location: "Worldwide",
    items: [
      { id: "li-ww", name: "LinkedIn (remoto worldwide)", url: "https://www.linkedin.com/jobs/search?keywords={q}&location={location}&f_WT=2", note: { es: "Filtro remoto + Worldwide.", en: "Remote filter + Worldwide." } },
      { id: "wwr", name: "We Work Remotely", url: "https://weworkremotely.com/remote-jobs/search?terms={q}", note: { es: "El mayor de remoto; etiqueta 'Anywhere' vs 'North America only'.", en: "Biggest remote board; 'Anywhere' vs 'North America only' tag." } },
      { id: "hn", name: "HN: Who is hiring", url: "https://hn.algolia.com/?query=who%20is%20hiring%20{q}&type=search", note: { es: "Hilo mensual de Hacker News: startups contratan directo. La API de Algolia es legal.", en: "HiringNews monthly thread: startups hire direct. Algolia API is legal." } },
      { id: "findwork", name: "Findwork", url: "https://findwork.dev/?search={q}", note: { es: "Agregador tech con API (clave gratis).", en: "Tech aggregator with API (free key)." } },
      { id: "jora", name: "Jora", url: "https://www.jora.com/j?keywords={q}", note: { es: "Agregador global, sin API pública.", en: "Global aggregator, no public API." } },
      { id: "glassdoor", name: "Glassdoor (empresa + salario)", url: "https://www.glassdoor.com/Job/jobs.htm?sc.keyword={q}", note: { es: "Sin API desde 2023 y ToS prohíbe bots: ideal para VERIFICAR empresas candidatas.", en: "No API since 2023 and ToS bans bots: ideal to VERIFY companies." } },
    ],
  },
  {
    id: "espana",
    label: { es: "España", en: "Spain" },
    location: "España",
    items: [
      { id: "infojobs-web", name: "InfoJobs", url: "https://www.infojobs.net/ofertas-trabajo?keywords={q}", note: { es: "ToS prohíben scraping: usa su API oficial con claves en .env.", en: "ToS ban scraping: use their official API with .env keys." } },
      { id: "li-es", name: "LinkedIn (España, remoto)", url: "https://www.linkedin.com/jobs/search?keywords={q}&location={location}&f_WT=2", note: { es: "La búsqueda con más volumen en España.", en: "The highest-volume search in Spain." } },
      { id: "indeed-es", name: "Indeed España", url: "https://es.indeed.com/jobs?q={q}", note: { es: "API retirada + ToS anti-bot: solo manual.", en: "API retired + anti-bot ToS: manual only." } },
      { id: "empleate", name: "Empléate (SEPE, público)", url: "https://www.empleate.gob.es/empleo/busqueda?palabraClave={q}", note: { es: "Portal oficial del Estado. Datos abiertos también en datos.gob.es.", en: "Official state portal. Open data also on datos.gob.es." } },
      { id: "jooble-es", name: "Jooble España", url: "https://jooble.es/SearchResult?ukw={q}", note: { es: "Agregador; su API gratuita es por país.", en: "Aggregator; free API per country." } },
      { id: "adzuna-es", name: "Adzuna España", url: "https://www.adzuna.es/search?q={q}", note: { es: "Con API gratuita (clave en .env).", en: "With free API (key in .env)." } },
      { id: "trabajo-org", name: "trabajo.org", url: "https://www.trabajo.org/", note: { es: "Agregador español clásico sin API.", en: "Classic Spanish aggregator, no API." } },
    ],
  },
];

/** Sustituye {q} por el término actual. */
export function buildManualUrl(url, q = "") {
  const term = encodeURIComponent(q || "programador");
  return url.replace(/\{q\}/g, term);
}
