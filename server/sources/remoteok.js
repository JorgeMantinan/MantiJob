import { fetchJson } from "../lib/util.js";

/** RemoteOK: feed publico. Requiere atribucion (enlazar "Remote OK"). */
export default {
  key: "remoteok",
  name: "Remote OK",
  region: "global",
  requiresKey: null,
  async fetch({ search = "", limit = 80 } = {}) {
    const json = await fetchJson("https://remoteok.com/api", { debug: !!process.env.MANTI_DEBUG });
    if (!Array.isArray(json)) console.warn("[remoteok] payload no-array:", JSON.stringify(json).slice(0, 200));
    const items = (Array.isArray(json) ? json : []).filter((x) => x && x.position && x.id !== "legal");
    const needle = search.toLowerCase();
    const filtered = needle
      ? items.filter((x) => `${x.position} ${(x.tags || []).join(" ")} ${x.description || ""}`.toLowerCase().includes(needle))
      : items;
    if (needle && !filtered.length) {
      console.warn(`[remoteok] '${search}' sin coincidencias en ${items.length} ofertas del feed`);
    }
    return filtered.slice(0, limit).map((x) => ({
      sourceId: String(x.id),
      title: x.position,
      company: x.company || "—",
      description: x.description || "",
      excerpt: String(x.description || "").replace(/<[^>]*>/g, " ").trim().slice(0, 260),
      location: x.location || "",
      geoField: x.location || "",
      url: x.url || x.apply_url || "",
      applyUrl: x.apply_url || x.url || "",
      tags: x.tags || [],
      postedAt: x.date ? new Date(x.date).toISOString() : null,
      salaryMin: x.salary_min || null,
      salaryMax: x.salary_max || null,
      salaryCurrency: "USD",
      salaryPeriod: "year",
      remote: true,
    }));
  },
};
