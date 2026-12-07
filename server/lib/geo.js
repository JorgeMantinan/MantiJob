/**
 * Análisis geográfico: ¿puede hacerse este empleo desde España?
 *
 * Combina tres señales (según investigación de fuentes reales, dic 2026):
 *  1. Campo estructurado de la API (candidate_required_location / jobGeo / location...)
 *  2. Frases literales del anuncio (residencia, autorización de trabajo, visado, exclusión)
 *  3. Solape real de zona horaria con tu huso (IANA vía Intl, con DST real)
 *
 * Nunca es 100% fiable: ~la mitad de las restricciones están implícitas.
 * Por eso devolvemos veredicto + códigos de motivo + cita literal para que
 * la interfaz pueda explicar POR QUÉ y el usuario pueda verificar.
 */

const ZONE_HINTS = [
  { re: /\b(hawaii|hst)\b/i, zones: ["Pacific/Honolulu"] },
  { re: /\b(alaska|akst?\b|anchorage)\b/i, zones: ["America/Anchorage"] },
  { re: /\b(pacific|pst|pdt|pt\b|seattle|san francisco|los angeles|silicon valley|california|oregon|washington state|nv\b|nevada)\b/i, zones: ["America/Los_Angeles"] },
  { re: /\b(mountain|mst|mdt|denver|colorado|utah|arizona|new mexico|idaho|montana|wyoming)\b/i, zones: ["America/Denver"] },
  { re: /\b(central|cst|cdt|chicago|texas|austin|dallas|houston|illinois|minnesota|wisconsin|kansas|missouri|tennessee|louisiana)\b/i, zones: ["America/Chicago"] },
  { re: /\b(eastern|est\b|edt\b|new york|boston|atlanta|miami|washington d\.?c|philadelphia|pennsylvania|ohio|michigan|virginia|north carolina|jersey)\b/i, zones: ["America/New_York"] },
  { re: /\b(india|bengaluru|bangalore|hyderabad)\b/i, zones: ["Asia/Kolkata"] },
  { re: /\b(london|united kingdom|britain|great britain|gmt\b|bst\b)\b/i, zones: ["Europe/London"] },
  { re: /\b(europe|european|emea|cet\b|cest\b)\b|\b(berlin|germany|deutschland|munich|münchen|paris|france|amsterdam|netherlands|brussels|belgium|vienna|austria|zurich|switzerland|warsaw|poland|prague|czech|rome|italy|lisbon|portugal|madrid|barcelona|spain|españa|valencia|sevilla|bilbao)\b/i, zones: ["Europe/Madrid"] },
  { re: /\b(nordic|sweden|stockholm|oslo|norway|copenhagen|denmark|finland|helsinki)\b/i, zones: ["Europe/Stockholm"] },
];

const EU_NAMES =
  "europe|european union|european|remote.{0,12}eu\b|españa|spain|portugal|france|germany|deutschland|italy|italia|netherlands|países bajos|holanda|belgium|belgica|belgique|austria|poland|poloń|czech|slovakia|hungary|romania|greece|ireland|irlanda|denmark|sweden|suecia|finland|norway|noruega|lithuania|latvia|estonia|slovenia|croatia|luxembourg|malta|cyprus|switzerland|suiza|united kingdom|london|berlin|amsterdam|paris|lisbon|vienna|zurich|warsaw|prague";

// Ojo: sin "us" suelto (pronombre "join us") ni "america" suelto ("Latin America")
const US_NAMES =
  "united states|united states of america|u\\.s\\.a\\.?|u\\.s\\.|\\busa\\b|north america|remote.{0,18}\\(?(us|usa)\\)?|remote - us|remote.{0,12}us only|us only|us-only|continental us|48 states|new york|california|texas|florida|colorado|illinois|seattle|san francisco|los angeles|boston|chicago|atlanta|miami";

const WORLDWIDE = /\b(worldwide|work from anywhere|any country|anywhere in the world|all countries|sin sede|remoto global|fully remote (in|around) the world)\b/i;

const HARD = [
  {
    code: "residency_required",
    re: /(must reside|resident requirement|must be a (us |u\.s\.a?\.? |united states )?resident|requires? (us |u\.s\.a?\.? )?residency|residents? of|residents? only|must be (based|located) (in|within)|based in the (us|u\.s\.a?\.?|united states)|located in the (us|united states)|remote.{0,15}(only )?(within|in) the (us|united states|u\.s\.a?\.?)|candidates (located|must be located) in|only hiring in|not able to hire in|hiring (only )?(in|within) the (us|united states)|u\.?s\.?( only|-only)|remote - us\b|remote \(us|permanent resident|green card)/i,
  },
  {
    code: "work_authorization_required",
    re: /(authorized? to work in the (us|u\.s\.a?\.?|united states)|work authorization (is )?required|eligible to work in the (us|united states)|must have (the )?right to work|sin autorización de trabajo)/i,
  },
  {
    code: "visa_not_sponsored",
    re: /(without sponsorship|no visa sponsorship|we (cannot|can'?t|do not) sponsor|unable to sponsor|no sponsor(visa|ship)?|sponsorship not available)/i,
  },
  {
    code: "us_persons_only",
    re: /(us persons only|u\.s\. persons|us citizens? only|us citizenship|government contracts?|security clearance( required)?|itar|export control)/i,
  },
  {
    code: "explicit_exclusion",
    re: /(excluding (spain|europe|the (eu|eea))|not (available|eligible) in (spain|europe)|excluyendo (españa|europa)|no podemos contratar en españa)/i,
  },
];

const SOFT_TZ = [
  {
    code: "timezone_restricted",
    re: /(us time zones?|u\.s\. time zones?|eastern time|pacific time|central time|must work (est|cet)|within \d{1,2} hours of (pacific|eastern|central|et|pt|ptt?)|±\s?\d{1,2} hours? of|\d{1,2}[- ]hour? (overlap|difference)|overlap of \d{1,2}|core hours|solape de \d)/i,
  },
];

const EOR_HINT = /(employer of record|\beor\b|global payroll|through deel|remote\.com|oyster|papaya|local contract|local payroll)/i;
const CONTRACTOR_HINT = /(independent contractor|freelance|1099|aut[oó]nomo|facturar|invoice us|por cuenta propia)/i;
const SOFT_US = /(401\s?\(k\)|us health insurance|pto per us policy|flsa|at-will)/i;

/** Offset de la zona IANA en minutos para la fecha dada (respeta DST). */
export function tzOffsetMinutes(zone, date = new Date()) {
  try {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const p = Object.fromEntries(dtf.formatToParts(date).map((x) => [x.type, x.value]));
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, p.hour === "24" ? 0 : +p.hour, +p.minute);
    const floored = Math.floor(date.getTime() / 60000) * 60000;
    return Math.round((asUTC - floored) / 60000);
  } catch {
    return 0;
  }
}

/** Ventana laboral local [start,end) → intervalos UTC en minutos [0,1440). */
function toUtcIntervals(start, end, offset) {
  const s = ((start * 60 - offset) % 1440 + 1440) % 1440;
  const e = ((end * 60 - offset) % 1440 + 1440) % 1440;
  if (e > s) return [[s, e]];
  return [[0, e], [s, 1440]].filter(([a, b]) => b > a);
}

/** Solape en minutos entre dos ventanas sobre el círculo de 24h. */
function intervalOverlap(A, B) {
  let best = 0;
  for (const [as, ae] of A) {
    for (const [bs, be] of B) {
      for (const shift of [-1440, 0, 1440]) {
        const len = Math.min(ae, be + shift) - Math.max(as, bs + shift);
        if (len > best) best = len;
      }
    }
  }
  return best;
}

/** Horas de solape entre la zona del empleador y tu zona para sus respectivas 9:00–17:00. */
export function overlapHours(jobZone, profileZone, { jobStart = 9, jobEnd = 17, profileStart = 9, profileEnd = 17, date = new Date() } = {}) {
  const jobOff = tzOffsetMinutes(jobZone, date);
  const profOff = tzOffsetMinutes(profileZone, date);
  const A = toUtcIntervals(profileStart, profileEnd, profOff);
  const B = toUtcIntervals(jobStart, jobEnd, jobOff);
  return Math.round((intervalOverlap(A, B) / 60) * 10) / 10;
}

/** Sugiere zonas IANA a partir del texto. Devuelve { zones, explicit } (explicit = ciudad/huso concreto). */
export function detectZones(text = "") {
  const zones = [];
  let explicit = false;
  for (const hint of ZONE_HINTS) {
    if (hint.re.test(text)) {
      explicit = true;
      for (const z of hint.zones) if (!zones.includes(z)) zones.push(z);
    }
  }
  return { zones, explicit };
}

function contains(list, text) {
  return new RegExp(`\\b(?:${list})\\b`, "i").test(text) || new RegExp(`(?:${list})`, "i").test(text);
}

/** Etiquetas regionales del puesto. */
export function detectRegions(text = "") {
  const t = String(text || "");
  const regions = [];
  if (WORLDWIDE.test(t)) regions.push("worldwide");
  if (new RegExp(`(?:${EU_NAMES})`, "i").test(t)) regions.push("eu");
  if (/\b(spain|españa|espana|madrid|barcelona|valencia|sevilla|bilbao|málaga|malaga)\b/i.test(t)) regions.push("es");
  if (new RegExp(`(?:${US_NAMES})`, "i").test(t)) regions.push("us");
  if (/\b(canada|méxico|mexico|latinoam[eé]rica|latam|latin america|brazil|brasil|argentina|colombia|chile)\b/i.test(t)) regions.push("latam");
  if (/\b(india|asia|japan|japón|singapore|australia|new zealand|israel|africa)\b/i.test(t)) regions.push("other");
  return [...new Set(regions)];
}

/**
 * Veredicto principal.
 * @param input { locationText, title, description, geoField }
 * @param profile { zone, minOverlap, workStart, workEnd, country }
 */
export function analyzeGeo(input = {}, profile = {}) {
  const {
    locationText = "",
    title = "",
    description = "",
    geoField = "",
  } = input;
  const {
    zone = "Europe/Madrid",
    minOverlap = 4,
    workStart = 9,
    workEnd = 17,
    window: jobWindow = [9, 17],
  } = profile;

  const geoBlob = [geoField, locationText].filter(Boolean).join(" · ");
  const full = `${geoBlob}\n${title}\n${description}`;
  const reasons = [];

  const regions = detectRegions(full);
  const worldwide = WORLDWIDE.test(geoBlob) || WORLDWIDE.test(String(geoField)) || regions.includes("worldwide");

  // 1) Frases duras
  const hardHits = [];
  for (const h of HARD) {
    const m = full.match(h.re);
    if (m) {
      hardHits.push(h.code);
      reasons.push({ code: h.code, quote: cleanQuote(m[0]) });
    }
  }

  // 2) Zona horaria
  const { zones, explicit } = detectZones(full);
  const tzTextHit = SOFT_TZ.map((s) => full.match(s.re)).find(Boolean);
  if (tzTextHit) reasons.push({ code: "timezone_restricted", quote: cleanQuote(tzTextHit[0]) });

  // Solape: si no hay zona explícita y la oferta es de EE.UU., probamos sus husos
  const isUSText = /\b(united states|usa|u\.s\.a?\.?|north america|remote\s*-\s*us)\b/i.test(full);
  const candidateZones = zones.length
    ? zones
    : isUSText && !worldwide
      ? ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles"]
      : [];
  let overlap = null;
  let overlapBest = null;
  if (candidateZones.length) {
    const values = candidateZones.map((z) => overlapHours(z, zone, { jobStart: jobWindow[0], jobEnd: jobWindow[1], profileStart: workStart, profileEnd: workEnd }));
    overlap = Math.min(...values);
    overlapBest = Math.max(...values);
  }
  // Solape usado para el veredicto: con zona concreta vale lo dicho; con varias
  // zonas genéricas (p.ej. "USA" sin ciudad) se toma el mejor caso posible.
  const effOverlap = candidateZones.length > 1 ? overlapBest : overlap;

  const spainOK = regions.includes("es") || regions.includes("eu");
  const usLimited = regions.includes("us") && !spainOK && !worldwide;

  // 3) Vía de contratación
  if (EOR_HINT.test(full)) reasons.push({ code: "eor_hint", quote: cleanQuote(full.match(EOR_HINT)[0]) });
  if (CONTRACTOR_HINT.test(full)) reasons.push({ code: "contractor_hint", quote: cleanQuote(full.match(CONTRACTOR_HINT)[0]) });
  if (SOFT_US.test(full)) reasons.push({ code: "soft_us_signal", quote: cleanQuote(full.match(SOFT_US)[0]) });

  // 4) Veredicto
  let verdict = "unknown";
  if (hardHits.length) {
    verdict = "blocked";
  } else if (effOverlap !== null && effOverlap < 2 && usLimited) {
    verdict = "blocked";
    reasons.push({ code: "timezone_insufficient", quote: `máx. ${effOverlap} h de solape con tu jornada` });
  } else if (worldwide) {
    verdict = "ok";
    reasons.unshift({ code: "worldwide", quote: geoField || "Worldwide" });
  } else if (spainOK) {
    verdict = "ok";
    reasons.unshift({ code: regions.includes("es") ? "spain_ok" : "europe_ok", quote: geoField || locationText || "Europe" });
    if (effOverlap !== null && effOverlap < minOverlap) {
      verdict = "conditional";
      reasons.push({ code: "timezone_low", quote: `${effOverlap} h de solape (mín. ${minOverlap} h)` });
    }
  } else if (usLimited) {
    verdict = "conditional";
    reasons.push({ code: "limited_us", quote: geoField || locationText || "USA" });
    if (effOverlap !== null && effOverlap < minOverlap) {
      verdict = effOverlap < 2 ? "blocked" : "conditional";
      reasons.push({ code: "timezone_low", quote: `${effOverlap} h de solape (mín. ${minOverlap} h)` });
    } else if (effOverlap !== null) {
      reasons.push({ code: "timezone_ok", quote: `${effOverlap} h de solape con tu jornada` });
    }
    if (EOR_HINT.test(full) || CONTRACTOR_HINT.test(full)) {
      reasons.push({ code: "contractor_route", quote: "Vía contractor/EOR posible" });
    }
  } else if (regions.length) {
    verdict = "conditional";
    reasons.push({ code: "limited_geo", quote: geoField || locationText });
  } else {
    verdict = "unknown";
    reasons.push({ code: "no_geo_info", quote: "Sin indicio de país" });
  }

  return {
    verdict, // ok | conditional | blocked | unknown
    reasons: dedupeReasons(reasons),
    regions,
    worldwide,
    overlap, // horas solape mínimas entre zonas candidatas
    overlapBest,
    zones,
    zoneExplicit: explicit,
  };
}

function cleanQuote(s = "") {
  return s.replace(/\s+/g, " ").trim().slice(0, 90);
}

function dedupeReasons(list) {
  const seen = new Set();
  return list.filter((r) => {
    const k = r.code + r.quote;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export const PROFILE_PRESETS = {
  es: { country: "ES", zone: "Europe/Madrid" },
};
