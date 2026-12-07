import { parseKeywordInput, ROLES } from "./filters";

/**
 * Analiza una búsqueda escrita en lenguaje natural, por ejemplo:
 *   "Fullstack developer 3 años de experiencia remoto desde España para Estados Unidos"
 *
 * y la descompone en lo que un enlace de búsqueda puede expresar:
 *   keywords  -> "fullstack developer"
 *   years     -> 3
 *   region    -> "us"   (España / Estados Unidos / Europa)
 *   remote    -> true
 *   level     -> junior | semi | senior | lead
 *   role      -> fullstack | frontend | backend ...
 *
 * Los años NO son un parámetro de URL en casi ningún portal, así que se
 * devuelven aparte para que la interfaz avise en lugar de fingir que filtra.
 */

export type QueryRegion = "us" | "es" | "eu" | "worldwide" | null;

export interface ParsedQuery {
  raw: string;
  keywords: string;
  years: number | null;
  region: QueryRegion;
  remote: boolean;
  level: string | null;
  role: string | null;
}

// Sin flag /g en los patrones de detección: .test() con /g es estado-dependiente
// y se re-evalúa en cada tecleo (rompería el parseo).
const REGION_PATTERNS: { region: Exclude<QueryRegion, null | "worldwide">; re: RegExp }[] = [
  { region: "es", re: /(?:\b(?:desde|en|in|from)\s+)?\b(?:españa|espana|spain)\b/i },
  { region: "us", re: /(?:\b(?:para|desde|en|in|for|to)\s+)?\b(?:estados unidos|united states|usa|u\.s\.a\.|ee\.?\s?uu\.?)\b/i },
  { region: "eu", re: /(?:\b(?:para|desde|en|in|for|to)\s+)?\b(?:europa|europe|european union)\b/i },
];

const LEVEL_RE = /\b(junior|jr\.?|semi[\s-]?senior|semisenior|mid|senior|sr\.?|lead|staff|principal)\b/i;
const REMOTE_RE = /\b(?:remoto|remota|remote|teletrabajo|work from home|wfh)\b/i;
const LEVEL_MAP: Record<string, string> = {
  junior: "junior", jr: "junior",
  mid: "mid", "semi-senior": "mid", "semisenior": "mid",
  senior: "senior", sr: "senior",
  lead: "lead", staff: "lead", principal: "lead",
};

export function parseSearchQuery(raw: string): ParsedQuery {
  const input = String(raw || "").trim();

  // 1) Años de experiencia ("con -5 años", "3 years"...)
  const { terms, years } = parseKeywordInput(input);
  let rest = terms.join(" ");

  // 2) Región
  let region: QueryRegion = null;
  for (const { region: r, re } of REGION_PATTERNS) {
    if (re.test(rest)) {
      region = r;
      rest = rest.replace(new RegExp(re.source, "gi"), " ");
      break;
    }
  }

  // 3) Remoto
  const remote = REMOTE_RE.test(rest);
  if (remote) rest = rest.replace(new RegExp(REMOTE_RE.source, "gi"), " ");

  // 4) Nivel
  let level: string | null = null;
  const levelMatch = rest.match(LEVEL_RE);
  if (levelMatch) level = LEVEL_MAP[levelMatch[1].toLowerCase()] || levelMatch[1].toLowerCase();

  // 5) Perfil (fullstack, backend...)
  const role = ROLES.find((r) => r.re.test(rest))?.id || null;

  // 6) Limpieza final del texto de búsqueda
  const keywords = rest
    .replace(/\b(?:para|desde|hacia|con|de|el|la|the|for|from|to|in|of|with|años?|years?|experiencia|experience)\b/gi, " ")
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { raw: input, keywords, years, region, remote, level, role };
}
