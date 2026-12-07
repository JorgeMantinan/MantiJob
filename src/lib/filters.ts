import type { Criterion, CriterionId, Filters, GeoVerdict, Job, Profile } from "./types";

export const REGIONS: { id: Filters["regions"][number]; es: string; en: string }[] = [
  { id: "es", es: "España", en: "Spain" },
  { id: "eu", es: "Europa", en: "Europe" },
  { id: "us", es: "Estados Unidos", en: "United States" },
  { id: "worldwide", es: "Remoto mundial", en: "Worldwide remote" },
  { id: "latam", es: "Latinoamérica", en: "Latin America" },
  { id: "other", es: "Resto del mundo", en: "Rest of the world" },
];

export const CONTRACTS: { id: Filters["contract"][number]; es: string; en: string }[] = [
  { id: "autonomous", es: "Autónomo / contractor", en: "Freelance / contractor" },
  { id: "eor", es: "EOR (contrato local)", en: "EOR (local contract)" },
  { id: "direct", es: "Empleado directo", en: "Direct employee" },
];

export const SENIORITIES: { id: Filters["seniority"][number]; es: string; en: string }[] = [
  { id: "junior", es: "Junior Developer", en: "Junior Developer" },
  { id: "mid", es: "Semi-Senior Developer", en: "Semi-Senior Developer" },
  { id: "senior", es: "Senior Developer", en: "Senior Developer" },
  { id: "lead", es: "Lead / Staff Developer", en: "Lead / Staff Developer" },
];

/** Perfiles de desarrollador: se combinan con el nivel (AND entre dimensiones, OR dentro). */
export const ROLES: { id: string; es: string; en: string; re: RegExp }[] = [
  { id: "fullstack", es: "Fullstack", en: "Fullstack", re: /full[\s-]?stack/i },
  { id: "frontend", es: "Frontend", en: "Frontend", re: /front[\s-]?end|\breact\b|\bvue\b|\bangular\b|css|html|svelte|\bui\b/i },
  { id: "backend", es: "Backend", en: "Backend", re: /back[\s-]?end|\bnode\b|python|java\b|golang|\bgo\b|php|ruby|\.net|c#|spring|\bapi\b|rust|kotlin|scala/i },
  { id: "devops", es: "DevOps / SRE", en: "DevOps / SRE", re: /devops|\bsre\b|platform|infrastructure|cloud|\bkubernetes\b|docker|terraform|\baws\b|\bgcp\b|\bazure\b/i },
  { id: "data", es: "Data / ML", en: "Data / ML", re: /data (engineer|scientist|analyst)|machine learning|\bml\b|\bai\b|analytics|nlp|llm/i },
  { id: "qa", es: "QA / Testing", en: "QA / Testing", re: /\bqa\b|quality|test(ing)? automation|\bsdet\b|cypress|playwright/i },
  { id: "mobile", es: "Mobile", en: "Mobile", re: /mobile|\bios\b|android|react native|flutter|\bdart\b/i },
];

export const VERDICTS: { id: GeoVerdict; es: string; en: string }[] = [
  { id: "ok", es: "Compatible", en: "Compatible" },
  { id: "conditional", es: "Con condiciones", en: "Conditional" },
  { id: "unknown", es: "Sin datos", en: "Unknown" },
  { id: "blocked", es: "Bloqueado", en: "Blocked" },
];

export const defaultFilters: Filters = {
  regions: ["es", "eu", "us", "worldwide"],
  contract: [],
  includeContractUnknown: true,
  seniority: [],
  roles: [],
  keywords: [],
  keywordMode: "all",
  myYears: 3,
  fitExperience: false,
  salaryMin: 0,
  salaryMax: 0,
  includeNoSalary: true,
  hoursMax: 0,
  verdicts: ["ok", "conditional", "unknown"],
  minOverlap: 0,
  remoteOnly: false,
  techOnly: true,
  showNet: true,
};

/** Orden de prioridad por defecto: salario primero, luego compatibilidad y huso. */
export const defaultCriteria: Criterion[] = [
  { id: "salary", dir: "desc" },
  { id: "geo", dir: "desc" },
  { id: "overlap", dir: "desc" },
  { id: "hours", dir: "asc" },
  { id: "recency", dir: "desc" },
];

export const ALL_CRITERIA: { id: CriterionId; es: string; en: string; helpEs: string; helpEn: string }[] = [
  { id: "salary", es: "Salario", en: "Salary", helpEs: "Bruto anual estimado en €", helpEn: "Estimated annual gross in €" },
  { id: "geo", es: "Compat. España", en: "Spain fit", helpEs: "Veredicto: compatible > condiciones > sin datos > bloqueado", helpEn: "Verdict: compatible > conditional > unknown > blocked" },
  { id: "overlap", es: "Solape horario", en: "Timezone overlap", helpEs: "Horas de solape con tu jornada (9–17 CET)", helpEn: "Overlap hours with your 9–17 CET day" },
  { id: "hours", es: "Horas/semana", en: "Hours/week", helpEs: "Menos horas = mejor por defecto (invierte con ↕)", helpEn: "Fewer hours = better by default (flip with ↕)" },
  { id: "recency", es: "Antigüedad", en: "Recency", helpEs: "Más recientes primero", helpEn: "Newest first" },
  { id: "relevance", es: "Relevancia", en: "Relevance", helpEs: "Coincidencia con tus palabras clave", helpEn: "Match with your keywords" },
  { id: "seniority", es: "Nivel", en: "Seniority", helpEs: "Encaje con el nivel que elegiste", helpEn: "Fit with the level you picked" },
  { id: "experience", es: "Años encajados", en: "Experience fit", helpEs: "Ofertas que aceptan tus años de experiencia", helpEn: "Offers accepting your years of experience" },
  { id: "fit", es: "Encaje contigo", en: "Profile fit", helpEs: "Cuánto encaja la oferta con tu perfil: tecnologías, puestos y años", helpEn: "How well the listing fits your profile: technologies, roles and years" },
];

const VERDICT_RANK: Record<GeoVerdict, number> = { ok: 3, conditional: 2, unknown: 1, blocked: 0 };

export function normalizeTerm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^a-z0-9áéíóúñü+#. ]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function relevanceOf(job: Job, keywords: string[]) {
  if (!keywords.length) return 0;
  const hay = normalizeTerm(`${job.title} ${job.tags.join(" ")} ${job.stack.join(" ")} ${job.company}`);
  let score = 0;
  for (const k of keywords) {
    const term = normalizeTerm(k);
    if (!term) continue;
    if (normalizeTerm(job.title).includes(term)) score += 3;
    else if (hay.includes(term)) score += 1;
  }
  return score;
}

export function seniorityFit(job: Job, selected: Filters["seniority"]) {
  if (!selected.length) return 0;
  return selected.includes(job.seniority) ? 1 : 0;
}

export function experienceFit(job: Job, myYears: number) {
  if (!job.experience) return 0.5; // sin datos: ni suma ni resta
  const { min, max } = job.experience;
  if (myYears >= min && (max === null || myYears <= max)) return 1;
  if (myYears >= min - 1 && (max === null || myYears <= max + 1)) return 0.7;
  return 0;
}

export interface MatchCtx {
  keywords: string[];
  keywordMode: "all" | "any";
  myYears: number;
  seniority?: Filters["seniority"];
  profile?: Profile;
}

/** ¿Pasa la oferta todos los filtros activos? */
/**
 * Heurística "¿es empleo de programador?": solo se mira el título y las
 * etiquetas de la fuente (nunca la descripción, que menciona tecnologías
 * también en puestos de ventas).
 */
const TECH_TITLE =
  /(developer|desarrollador|desarrolladora|programador|programadora|programmer|engineer|engineering|architect|arquitecto|devops|sre|full[\s-]?stack|back[\s-]?end|front[\s-]?end|software|qa|quality|tester|test automation|data (engineer|scientist|analyst)|machine learning|cloud (engineer|architect)|platform|infrastructure|security|cyber|embedded|mobile|ios|android|react|node|python|java|golang|scala|ruby|php|c#|\.net|typescript|javascript|sql|kubernetes|docker|sistemas|inform[aá]tic|ciberseguridad|network|blockchain|web3)/i;

const TECH_TAGS_RE =
  /\b(programming|software|developer|development|engineering|devops|frontend|backend|full[\s-]?stack|javascript|typescript|css|html|api|git|sql|python|java|node|react|aws|cloud|kubernetes|docker|data engineering|qa)\b/i;

/** ¿La oferta es de perfiles técnicos (programador)? Sólo mira título y etiquetas. */
export function isTechJob(job: Job) {
  if (TECH_TITLE.test(job.title || "")) return true;
  const tags = (job.tags || []).slice(0, 8).join(" ");
  return (job.stack || []).length > 0 && TECH_TAGS_RE.test(tags);
}

const SENIORITY_WORDS: Record<string, string> = {
  junior: "junior jr trainee graduate",
  mid: "mid semi-senior semisenior middle",
  senior: "senior sr",
  lead: "lead staff principal manager architect",
};

/** Texto contra el que se buscan los términos de búsqueda. */
export function keywordHaystack(job: Job) {
  return normalizeTerm(
    `${job.title} ${(job.tags || []).join(" ")} ${(job.stack || []).join(" ")} ${job.location} ${SENIORITY_WORDS[job.seniority] || ""}`
  );
}

/** ¿La oferta encaja con el perfil seleccionado (fullstack, frontend...)? */
export function roleMatches(job: Job, roleId: string) {
  const role = ROLES.find((r) => r.id === roleId);
  if (!role) return false;
  const hay = `${job.title} ${(job.tags || []).slice(0, 10).join(" ")} ${(job.stack || []).slice(0, 6).join(" ")}`;
  return role.re.test(hay);
}

/**
 * Interpreta lo que escribe el usuario en el buscador de puesto:
 *   "fullstack con -5 años"  -> término "fullstack" + experiencia 5
 *   "junior fullstack"       -> un solo término (se compara sin orden)
 *   "react, node"            -> dos términos (o dos chips según el modo)
 */
export function parseKeywordInput(raw: string): { terms: string[]; years: number | null } {
  let text = String(raw || "");
  let years: number | null = null;

  const patterns = [
    /\b(?:con|up to|until|hasta|menos de|maximum of|max of)?\s*[-≤<]?\s*(\d{1,2})\s*a[ñn]os\b/i,
    /\b(?:up to|until|hasta|menos de|maximum of)?\s*[-≤<]?\s*(\d{1,2})\s+years?\b/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (!Number.isNaN(n) && n >= 0 && n <= 30) {
        years = n;
        text = text.replace(m[0], " ");
      }
      break;
    }
  }

  const terms = text
    .split(/[,;+|]/)
    .map((s) => normalizeTerm(s))
    .filter((s) => s.length > 1 || /^[a-z0-9+#.]$/.test(s));

  return { terms: [...new Set(terms)], years };
}

export function jobMatches(job: Job, f: Filters, ctx: MatchCtx): boolean {
  if (f.remoteOnly && !job.remote) return false;
  if (f.techOnly && !isTechJob(job)) return false;

  // Zona: si la oferta solo apunta a una región concreta, debe estar seleccionada.
  // "worldwide" siempre encaja (se puede hacer desde cualquier región).
  if (f.regions.length) {
    const hit = job.regions.some((r) => f.regions.includes(r));
    if (!hit && !job.geo.worldwide) return false;
    if (!hit && job.geo.worldwide && !f.regions.includes("worldwide")) {
      // worldwide solo cuenta si además hay alguna región elegida (no aporta región)
      return false;
    }
  }

  // Veredicto geo
  if (!f.verdicts.includes(job.geo.verdict)) return false;

  // Solape mínimo (solo aplica a ofertas con zona detectable)
  if (f.minOverlap > 0) {
    const ov = job.geo.overlapBest ?? job.geo.overlap;
    if (ov !== null && ov < f.minOverlap) return false;
  }

  // Contrato
  if (f.contract.length) {
    const known = job.contract.filter((c) => f.contract.includes(c));
    if (!known.length) {
      if (!(f.includeContractUnknown && job.contract.length === 0)) return false;
    }
  } else if (!f.includeContractUnknown && job.contract.length === 0) {
    return false;
  }

  // Nivel (Junior / Semi-Senior / Senior / Lead)
  if (f.seniority.length && !f.seniority.includes(job.seniority)) return false;

  // Perfil: fullstack, frontend, backend... (OR dentro de la selección)
  if (f.roles?.length && !f.roles.some((r) => roleMatches(job, r))) return false;

  // Palabras clave sobre título/etiquetas/nivel. Cada chip se parte en palabras
  // y todas deben aparecer en cualquier orden: "junior fullstack" y
  // "fullstack junior" encuentran lo mismo.
  if (f.keywords.length) {
    const hay = keywordHaystack(job);
    const chipMatches = (chip: string) => {
      const tokens = normalizeTerm(chip).split(" ").filter(Boolean);
      return tokens.every((tk) => hay.includes(tk));
    };
    const hits = f.keywords.filter(chipMatches).length;
    if (f.keywordMode === "all" && hits < f.keywords.length) return false;
    if (f.keywordMode === "any" && hits === 0) return false;
  }

  // Experiencia
  if (f.fitExperience && job.experience) {
    const { min, max } = job.experience;
    if (f.myYears < min) return false;
    if (max !== null && f.myYears > max) return false;
  }

  // Salario
  const mid = job.salary.mid || 0;
  if (f.salaryMin > 0 && mid > 0 && mid < f.salaryMin) return false;
  if (f.salaryMax > 0 && mid > 0 && mid > f.salaryMax) return false;
  if ((f.salaryMin > 0 || f.salaryMax > 0) && mid === 0 && !f.includeNoSalary) return false;

  // Horas
  if (f.hoursMax > 0 && job.hoursPerWeek !== null && job.hoursPerWeek > f.hoursMax) return false;

  return true;
}

/** Valor comparable para un criterio. `null` = sin dato (siempre al final). */
function criterionValue(job: Job, id: CriterionId, ctx: MatchCtx): number | null {
  switch (id) {
    case "salary":
      return job.salary.mid > 0 ? job.salary.mid : null;
    case "geo":
      return VERDICT_RANK[job.geo.verdict];
    case "overlap": {
      const v = job.geo.overlapBest ?? job.geo.overlap;
      return v === null || v === undefined ? null : v;
    }
    case "hours":
      return job.hoursPerWeek;
    case "recency":
      return job.postedAt ? new Date(job.postedAt).getTime() : null;
    case "relevance":
      return ctx.keywords.length ? relevanceOf(job, ctx.keywords) : null;
    case "seniority":
      return ctx.seniority?.length ? seniorityFit(job, ctx.seniority) : null;
    case "experience":
      return experienceFit(job, ctx.myYears);
    case "fit":
      return ctx.profile && hasFitData(ctx.profile) ? fitScore(job, ctx.profile) : null;
    default:
      return null;
  }
}

/** ¿Hay datos de perfil suficientes para calcular encaje? */
export function hasFitData(p?: Profile | null): boolean {
  return !!p && (p.techs.length > 0 || p.roles.length > 0 || p.yearsTotal > 0);
}

/**
 * Encaje de la oferta con tu perfil (0-100), pensado para ordenar:
 *   40 % de tus tecnologías aparecen en la oferta
 *   20 % de tus puestos anteriores aparecen
 *   15 % encaja con el perfil que buscas (fullstack, backend...)
 *   15 % tus años de experiencia encajan con lo que piden
 *   10 % compatibilidad con España
 */
export function fitScore(job: Job, p: Profile): number {
  if (!hasFitData(p)) return 0;
  const hay = normalizeTerm(`${job.title} ${(job.tags || []).join(" ")} ${(job.stack || []).join(" ")} ${job.description.slice(0, 1200)}`);

  const techRatio = p.techs.length
    ? p.techs.filter((t) => hay.includes(normalizeTerm(t.name))).length / p.techs.length
    : 0.4;

  const roleRatio = p.roles.length
    ? p.roles.filter((r) => {
        const words = normalizeTerm(r.name).split(" ").filter((w) => w.length > 2);
        return words.some((w) => hay.includes(w));
      }).length / p.roles.length
    : 0.4;

  const target = p.targetRoles.length
    ? p.targetRoles.some((r) => roleMatches(job, r))
      ? 1
      : 0.35
    : 0.7;

  const exp = p.yearsTotal > 0 ? experienceFit(job, p.yearsTotal) : 0.5;

  const geoFit: Record<string, number> = { ok: 1, conditional: 0.6, unknown: 0.3, blocked: 0 };
  const geo = geoFit[job.geo.verdict] ?? 0.3;

  return Math.round(techRatio * 40 + roleRatio * 20 + target * 15 + exp * 15 + geo * 10);
}

/**
 * Ordenación por prioridades: se comparan los criterios en el orden del array
 * (izquierda = más importante). Los sin dato siempre van al final. Si hay
 * empate, manda el siguiente criterio.
 */
export function sortJobs(jobs: Job[], criteria: Criterion[], ctx: MatchCtx & { seniority: Filters["seniority"] }): Job[] {
  const active = criteria.filter((c) => c);
  const arr = [...jobs];
  arr.sort((a, b) => {
    for (const c of active) {
      const va = criterionValue(a, c.id, ctx);
      const vb = criterionValue(b, c.id, ctx);
      if (va === null && vb === null) continue;
      if (va === null) return 1; // sin dato siempre al final
      if (vb === null) return -1;
      if (va === vb) continue;
      const cmp = c.dir === "desc" ? vb - va : va - vb;
      return cmp;
    }
    // desempate estable final: relevancia → fecha → título
    const ra = relevanceOf(a, ctx.keywords);
    const rb = relevanceOf(b, ctx.keywords);
    if (ra !== rb) return rb - ra;
    const da = a.postedAt ? new Date(a.postedAt).getTime() : 0;
    const db = b.postedAt ? new Date(b.postedAt).getTime() : 0;
    if (da !== db) return db - da;
    return a.title.localeCompare(b.title);
  });
  return arr;
}
