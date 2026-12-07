/**
 * Conversión y parseo de salarios.
 *
 * Regla: el número publicado se toma como BRUTO anual salvo que el anuncio
 * diga explícitamente "net/neto" (se marca con kind: "net").
 *   1) periodo  -> año   (mes x12, hora x2080, semana x52, día x220)
 *   2) divisa   -> EUR   (tipo de cambio vivo del BCE si está disponible)
 *
 * Para ORDENAR se usa un equivalente-bruto: si la oferta es neta, se divide
 * por NET_TO_GROSS para comparar peras con peras.
 */

const PERIOD_FACTOR = { year: 1, month: 12, hour: 2080, week: 52, day: 220 };

/** Tasa orientativa de respaldo y estimación de neto sobre bruto (nómina ES). */
const FALLBACK_RATES_TO_EUR = {
  EUR: 1,
  USD: 0.92,
  GBP: 1.17,
  CHF: 1.06,
  CAD: 0.68,
  AUD: 0.6,
  SEK: 0.087,
  NOK: 0.085,
  DKK: 0.134,
  PLN: 0.23,
  CZK: 0.04,
  BRL: 0.16,
  INR: 0.011,
  MXN: 0.052,
  SGD: 0.69,
  JPY: 0.0062,
};

/** Bruto -> neto en nómina española (IRPF + cuasas del trabajador, aproximado). */
export const NET_TO_GROSS = 0.78;

const ECB_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
let fx = { rates: null, date: null, updatedAt: null, ok: false };

/** Descarga los tipos oficiales del BCE (1 EUR = x divisa). Caduca a 24 h. */
export async function refreshFx() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let xml;
    try {
      const res = await fetch(ECB_URL, { signal: controller.signal, headers: { "User-Agent": "MantiJob/1.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      xml = await res.text();
    } finally {
      clearTimeout(timer);
    }
    const pairs = [...xml.matchAll(/currency='([A-Z]{3})' rate='([\d.]+)'/g)];
    if (!pairs.length) throw new Error("sin datos en el XML del BCE");
    const rates = {};
    for (const [, cur, rate] of pairs) rates[cur] = 1 / Number(rate);
    const dateMatch = xml.match(/time='([\d-]+)'/);
    fx = { rates, date: dateMatch ? dateMatch[1] : null, updatedAt: new Date().toISOString(), ok: true };
    console.log(`[MantiJob] tipos BCE actualizados (${Object.keys(rates).length} divisas, ${fx.date})`);
  } catch (e) {
    fx = { ...fx, ok: false };
    console.warn(`[MantiJob] no se pudieron obtener los tipos del BCE (${e.message}); se usan tasas fijas`);
  }
  return fx;
}

export function fxInfo() {
  return { source: "BCE (eurofxref)", date: fx.date, updatedAt: fx.updatedAt, ok: fx.ok, usd: rateToEur("USD") };
}

function rateToEur(currency) {
  if (!currency || currency === "EUR") return 1;
  if (fx.rates && Number.isFinite(fx.rates[currency])) return fx.rates[currency];
  return FALLBACK_RATES_TO_EUR[currency] ?? 1;
}

/** ¿El anuncio dice que esa cifra es neta? */
export function detectSalaryKind(text = "") {
  const t = String(text).toLowerCase();
  const netRe =
    /(salario|sueldo|n[oó]mina|paga|ingresos)[^.!?\n]{0,30}\bneto\b|\bnet salary\b|\bnet pay\b|\bnet income\b|take[- ]?home|despu[eé]s de impuestos|after taxes?\b|\bnetto\b|\bnet\s+(?:annual|monthly|hourly|yearly|amount)/;
  if (netRe.test(t)) return "net";
  return "gross";
}

function detectCurrency(text = "", explicit) {
  if (explicit) return String(explicit).toUpperCase().slice(0, 3);
  const t = String(text);
  if (/€|eur\b/i.test(t)) return "EUR";
  if (/£|gbp\b|libras/i.test(t)) return "GBP";
  if (/\$|usd\b|d[oó]lares/i.test(t)) return "USD";
  return null;
}

function detectPeriod(text = "", explicit) {
  if (explicit && PERIOD_FACTOR[explicit]) return explicit;
  const t = String(text).toLowerCase();
  if (/per hour|\/\s?hour|\/\s?h\b|hora\b|hourly|por hora/.test(t)) return "hour";
  if (/per month|\/\s?month|mes\b|mensual|monthly/.test(t)) return "month";
  if (/per week|semana|weekly/.test(t)) return "week";
  if (/per day|\/\s?day|jornada|daily|por d[ií]a/.test(t)) return "day";
  return "year";
}

/** Extrae pares de números de un texto tipo "$120k - $150k", "€50.000 - 60.000". */
function parseNumbers(text = "") {
  const t = String(text);
  const matches = [...t.matchAll(/(\d+(?:[.,]\d+)?)\s*(k|m)?/gi)];
  const nums = [];
  for (const m of matches) {
    let v = parseFloat(m[1].replace(",", "."));
    if (Number.isNaN(v)) continue;
    const suffix = (m[2] || "").toLowerCase();
    if (suffix === "k") v *= 1000;
    if (suffix === "m") v *= 1000000;
    nums.push(v);
  }
  if (!nums.length) return {};
  const [a, b] = nums;
  const lo = Math.min(a, b ?? a);
  const hi = Math.max(a, b ?? a);
  if (lo <= 0 || hi > 5000000) return {};
  return { min: lo, max: hi };
}

/**
 * Normaliza cualquier indicio de salario a anual en EUR.
 * @returns {{raw, minAnnualEur, maxAnnualEur, currency, period, kind, rate}}
 */
export function normalizeSalary({ text, min, max, currency, period } = {}) {
  const raw = [text, min && `${min}`, max && `${max}`].filter(Boolean).join(" · ");
  let lo = Number.isFinite(min) && min > 0 ? min : null;
  let hi = Number.isFinite(max) && max > 0 ? max : null;

  if ((lo === null || hi === null) && text) {
    const parsed = parseNumbers(text);
    if (parsed.min !== undefined) {
      lo = lo ?? parsed.min;
      hi = hi ?? parsed.max;
    }
  }
  const kind = detectSalaryKind(text || raw);
  if (lo === null && hi === null) {
    return { raw: text || null, minAnnualEur: null, maxAnnualEur: null, currency: null, period: null, kind, rate: 1 };
  }

  const cur = detectCurrency(text || raw, currency);
  const per = detectPeriod(text || "", period);
  const factor = PERIOD_FACTOR[per] ?? 1;
  const rate = rateToEur(cur || "EUR");

  const toAnnual = (v) => (v === null ? null : Math.round(v * factor * rate));
  const annualMin = toAnnual(lo);
  const annualMax = toAnnual(hi);

  // Cifras anuales absurdas: probablemente era otra cosa (descartamos)
  if (annualMin && annualMin < 500 && per === "year") {
    return { raw, minAnnualEur: null, maxAnnualEur: null, currency: cur || null, period: per, kind, rate };
  }

  return {
    raw: text || raw || null,
    minAnnualEur: annualMin,
    maxAnnualEur: annualMax,
    currency: cur || null,
    period: per,
    kind,
    rate,
  };
}

/**
 * Punto medio para ORDENAR, expresado siempre como bruto:
 * una oferta neta se divide entre NET_TO_GROSS para poder compararla
 * con las demás (si no, las netas parecerían más malas de lo que son).
 */
export function salaryMid(s = {}) {
  let mid = 0;
  if (s.minAnnualEur && s.maxAnnualEur) mid = (s.minAnnualEur + s.maxAnnualEur) / 2;
  else mid = s.maxAnnualEur || s.minAnnualEur || 0;
  if (!mid) return 0;
  return s.kind === "net" ? Math.round(mid / NET_TO_GROSS) : Math.round(mid);
}
