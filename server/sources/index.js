import remotive from "./remotive.js";
import remoteok from "./remoteok.js";
import himalayas from "./himalayas.js";
import arbeitnow from "./arbeitnow.js";
import jobicy from "./jobicy.js";
import infojobs from "./infojobs.js";
import adzuna from "./adzuna.js";
import usajobs from "./usajobs.js";

export const SOURCES = [remotive, remoteok, himalayas, arbeitnow, jobicy, infojobs, adzuna, usajobs];

export function sourceStatus() {
  return SOURCES.map((s) => ({
    key: s.key,
    name: s.name,
    region: s.region,
    requiresKey: s.requiresKey,
    active: s.isEnabled ? s.isEnabled() : true,
    howto:
      s.key === "infojobs"
        ? "developer.infojobs.net → Register your application → INFOJOBS_CLIENT_ID / SECRET"
        : s.key === "adzuna"
          ? "developer.adzuna.com → App ID + App Key → ADZUNA_APP_ID / ADZUNA_APP_KEY"
          : s.key === "usajobs"
            ? "developer.usajobs.gov → API Key + email → USAJOBS_API_KEY / USAJOBS_USER_EMAIL"
            : null,
  }));
}

/** Fuentes activas: abiertas siempre + las de clave configuradas. */
export function activeSources() {
  return SOURCES.filter((s) => (s.isEnabled ? s.isEnabled() : true));
}
