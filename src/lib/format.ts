import type { Job } from "./types";

/** Bruto -> neto en nómina española (debe cuadrar con NET_TO_GROSS del servidor). */
export const NET_FACTOR = 0.78;

/**
 * Salario anual en € con etiqueta de bruto/neto según lo que diga el anuncio.
 * Ej: "38.640 € – 55.200 € brutos/año"
 */
export function formatSalary(s: Job["salary"], lang: "es" | "en") {
  const locale = lang === "es" ? "es-ES" : "en-US";
  if (!s.minAnnualEur && !s.maxAnnualEur) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  const kind = s.kind === "net" ? (lang === "es" ? "netos/año" : "net/yr") : lang === "es" ? "brutos/año" : "gross/yr";
  if (s.minAnnualEur && s.maxAnnualEur) return `${fmt(s.minAnnualEur)} – ${fmt(s.maxAnnualEur)} ${kind}`;
  return `${s.maxAnnualEur ? "~" : ""}${fmt((s.minAnnualEur || s.maxAnnualEur)!)} ${kind}`;
}

/**
 * Neto estimado para ofertas en bruto: sirve para comparar una nómina con un
 * contractor. Solo orientativo (IRPF progresivo: el % real baja con la cifra).
 */
export function formatNetEstimate(s: Job["salary"], lang: "es" | "en") {
  if (s.kind === "net") return null;
  const min = s.minAnnualEur;
  const max = s.maxAnnualEur;
  if (!min && !max) return null;
  const locale = lang === "es" ? "es-ES" : "en-US";
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Math.round(n * NET_FACTOR));
  const tail = lang === "es" ? "netos (est.)" : "net (est.)";
  if (min && max) return `≈ ${fmt(min)} – ${fmt(max)} ${tail}`;
  return `≈ ${fmt((min || max)!)} ${tail}`;
}

export function formatDate(iso: string | null, lang: "es" | "en") {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86400000);
  const rtf = new Intl.RelativeTimeFormat(lang === "es" ? "es" : "en", { numeric: "auto" });
  if (days === 0) return lang === "es" ? "hoy" : "today";
  if (days < 30) return rtf.format(-days, "day");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return d.toLocaleDateString(lang === "es" ? "es-ES" : "en-US", { year: "numeric", month: "short" });
}

export function formatYears(n: number, lang: "es" | "en") {
  if (lang === "es") return `${n} ${n === 1 ? "año" : "años"}`;
  return `${n} ${n === 1 ? "year" : "years"}`;
}

export function hoursLabel(h: number | null, lang: "es" | "en") {
  if (h === null) return "—";
  return `${h}${lang === "es" ? " h/sem" : " h/wk"}`;
}

export const SENIORITY_KEY: Record<Job["seniority"], string> = {
  junior: "level.junior",
  mid: "level.mid",
  senior: "level.senior",
  lead: "level.lead",
  unknown: "level.unknown",
};
