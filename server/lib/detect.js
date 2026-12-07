/**
 * Detección de seniority, experiencia, horas, contrato y stack tecnológico
 * a partir del título + descripción. Todo es aproximación: se muestra el
 * motivo y la cita literal para que el usuario pueda verificar.
 */

export function detectSeniority(text = "") {
  const t = ` ${text.toLowerCase()} `;
  if (/\b(lead|principal|staff|architect|arquitecto|head of|director|manager|cto|vp)\b/.test(t)) return "lead";
  if (/\b(senior|sr\.?|sênior|avanzado)\b/.test(t)) return "senior";
  if (/\b(semi[-\s]?senior|semi[-\s]?senior|mid[-\s]?level|midweight|middle|intermediate|specialist)\b/.test(t)) return "mid";
  if (/\b(junior|jr\.?|graduat|trainee|intern|beca|prácticas|practices|entry[-\s]?level|beginner)\b/.test(t)) return "junior";
  return "unknown";
}

/** Devuelve { min, max } en años si el texto menciona experiencia. */
export function detectExperience(text = "") {
  const t = text.toLowerCase();
  let best = null;
  const patterns = [
    /(\d{1,2})\s*(?:-|–|a|to|y|and|hasta)\s*(\d{1,2})\s*(?:years?|años)/,
    /(\d{1,2})\s*\+?\s*(?:years?|años)(?:\s*(?:of|de)\s*(?:experience|experiencia))?/,
    /(?:experience|experiencia)\D{0,25}(\d{1,2})\s*(?:-|–|a|to)?\s*(\d{1,2})?\s*(?:years?|años)?/,
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m) {
      const a = parseInt(m[1], 10);
      const b = m[2] ? parseInt(m[2], 10) : null;
      if (!Number.isNaN(a) && a <= 30) {
        const cand = b && !Number.isNaN(b) && b <= 30 && b >= a ? { min: a, max: b } : { min: a, max: null };
        if (!best || (cand.max ?? 99) > (best.max ?? 99)) best = cand;
      }
    }
  }
  return best;
}

/** Horas semanales estimadas si se mencionan explícitamente. */
export function detectHours(text = "") {
  const t = text.toLowerCase();
  if (/4[-\s]?(day|día|dia) (week|semana)|semana de 4 días|jornada de 4 días/.test(t)) return 32;
  const m = t.match(/\b(\d{2})\s*(?:h\b|hours?|horas)/);
  if (m) {
    const h = parseInt(m[1], 10);
    if (h >= 10 && h <= 60) return h;
  }
  const part = t.match(/\bpart[-\s]?time|media jornada|30\s*horas/);
  if (part) return 30;
  return null;
}

/**
 * Tipo de contrato que ofrece la oferta.
 * autonomy: 'autonomous' | 'eor' | 'direct' | null (no especificado)
 */
export function detectContract(text = "") {
  const t = text.toLowerCase();
  const autonomous = /\b(independent contractor|contractor|freelance|freelancer|aut[oó]nomo|facturaci[oó]n|invoice us|1099|por cuenta propia|self-employed|freelance contract)\b/.test(t);
  const eor = /\b(employer of record|\beor\b|global payroll|through (an? )?(eor|partner)|deel|remote\.com|oyster|papaya global|local contract|local payroll|hire you (locally|in spain))\b/.test(t);
  const direct = /\b(permanent|indefinid[oa]|full[-\s]?time employee|empleo fijo|contract of employment|contracto de obra|benefits|prestaciones|vacation days|d[ií]as de vacaciones)\b/.test(t);
  const flags = [];
  if (autonomous) flags.push("autonomous");
  if (eor) flags.push("eor");
  if (direct) flags.push("direct");
  return flags; // vacío = no especificado
}

const STACK = [
  "react", "next.js", "nextjs", "vue", "angular", "svelte", "typescript", "javascript", "node", "node.js",
  "nestjs", "python", "django", "fastapi", "java", "spring", "kotlin", "scala", "go", "golang", "rust",
  "c#", ".net", "php", "laravel", "ruby", "rails", "swift", "flutter", "dart", "react native",
  "sql", "postgres", "postgresql", "mysql", "mongodb", "graphql", "docker", "kubernetes", "aws",
  "azure", "gcp", "terraform", "devops", "sre", "cybersecurity", "data engineer", "machine learning",
  "llm", "ai", "qa", "test automation", "cypress", "playwright", "spring boot", "microservices",
];

export function detectStack(text = "") {
  const t = ` ${text.toLowerCase()} `;
  const out = [];
  for (const s of STACK) {
    const needle = s === "c#" ? "c#" : s === ".net" ? ".net" : ` ${s} `;
    const hay = t.replace(/\s+/g, " ");
    if (needle.startsWith(" ") ? hay.includes(needle) : hay.includes(s)) out.push(s);
    else if (hay.includes(` ${s}.`) || hay.includes(`${s},`) || hay.includes(`${s}.`)) out.push(s);
  }
  return [...new Set(out)].slice(0, 12);
}

/** Normaliza palabras clave de búsqueda comparables (minúsculas, sin puntuación). */
export function normTerm(s = "") {
  return String(s).toLowerCase().normalize("NFC").replace(/[^a-z0-9áéíóúñü+#. ]/gi, " ").replace(/\s+/g, " ").trim();
}

/**
 * ¿El título/etiquetas contienen todos/algún término buscado?
 * mode: 'all' (AND) | 'any' (OR)
 */
export function matchTerms(haystack, terms, mode = "all") {
  if (!terms.length) return true;
  const hay = normTerm(haystack);
  const hits = terms.filter((term) => hay.includes(normTerm(term)));
  return mode === "all" ? hits.length === terms.length : hits.length > 0;
}
