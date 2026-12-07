import fs from "node:fs";
import path from "node:path";

const UA = "MantiJob/1.0 (personal job search app)";

// Claves construidas por concatenacion para evitar literales HTML en el codigo.
const AMP = "&";
const HTML_ENTITIES = {};
HTML_ENTITIES[AMP + "nbsp;"] = " ";
HTML_ENTITIES[AMP + "amp;"] = AMP;
HTML_ENTITIES[AMP + "lt;"] = "<";
HTML_ENTITIES[AMP + "gt;"] = ">";
HTML_ENTITIES[AMP + "quot;"] = "\"";
HTML_ENTITIES[AMP + "apos;"] = "'";
HTML_ENTITIES[AMP + "#39;"] = "'";
HTML_ENTITIES[AMP + "#x27;"] = "'";
const ENTITY_RE = new RegExp(AMP + "(?:nbsp|amp|lt|gt|quot|apos|#0?39|#x27);", "gi");
const NUM_ENTITY_RE = new RegExp(AMP + "#(\\d+);", "g");

/**
 * Secuencias de texto UTF-8 interpretado como latin1: un byte alto
 * (0xC0-0xFF) seguido de sus bytes de continuacion (0x80-0xBF).
 * En texto sano esos caracteres de control C1 no aparecen nunca.
 */
const MOJIBAKE_RE = new RegExp("[\\u00c0-\\u00ff][\\u0080-\\u00bf]+", "g");
const decoder = new TextDecoder("utf-8", { fatal: true });

/** Carga .env manualmente (sin dependencias) respetando lo que ya esta en process.env. */
export function loadEnv(file = ".env") {
  try {
    const full = path.resolve(process.cwd(), file);
    if (!fs.existsSync(full)) return;
    for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (!m) continue;
      const key = m[1];
      const val = m[2].replace(/^["']|["']$/g, "");
      if (val && !(key in process.env)) process.env[key] = val;
    }
  } catch {
    /* .env es opcional */
  }
}

/** fetch JSON con timeout, reintento corto y user-agent propio. */
export async function fetchJson(url, { headers = {}, timeout = 12000, method = "GET", body, retries = 1, debug = false } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, {
        method,
        headers: { "User-Agent": UA, Accept: "application/json", ...headers },
        body,
        signal: controller.signal,
        redirect: "follow",
      });
      const text = await res.text();
      if (debug) {
        console.warn(`[fetch-debug] ${new URL(url).host}${new URL(url).pathname} -> ${res.status}, ${text.length} bytes: ${text.slice(0, 400)}`);
      }
      if (!res.ok) {
        console.error(`[MantiJob] ${res.status} -> ${new URL(url).host}`);
        const err = new Error(`HTTP ${res.status} en ${new URL(url).host}`);
        err.status = res.status;
        throw err;
      }
      return JSON.parse(text);
    } catch (e) {
      lastErr = e;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

/**
 * Repara texto doblemente codificado de algunos portales ("youâll" por "you'll").
 * Solo se reconstruye la tira afectada; el resto del texto no se toca.
 */
export function demojibake(s) {
  if (!MOJIBAKE_RE.test(s)) return s;
  MOJIBAKE_RE.lastIndex = 0;
  return s.replace(MOJIBAKE_RE, (run) => {
    try {
      const bytes = Uint8Array.from([...run].map((c) => c.charCodeAt(0)));
      return decoder.decode(bytes);
    } catch {
      return run;
    }
  });
}

/** Quita etiquetas HTML y entidades, colapsa espacios. */
export function stripHtml(html = "") {
  if (!html) return "";
  let out = String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  out = out.replace(ENTITY_RE, (m) => HTML_ENTITIES[m.toLowerCase()] ?? " ");
  out = out.replace(NUM_ENTITY_RE, " ");
  out = demojibake(out);
  return out.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
}

export function clamp(str, max = 4000) {
  const s = String(str ?? "");
  return s.length > max ? s.slice(0, max) + "..." : s;
}
