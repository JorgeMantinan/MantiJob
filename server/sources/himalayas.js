import { fetchJson } from "../lib/util.js";

/** Himalayas: datos estructurados de paises y husos horarios (los mas completos). */
export default {
  key: "himalayas",
  name: "Himalayas",
  region: "global",
  requiresKey: null, // sin clave funciona con rate limit compartido
  async fetch({ search = "", limit = 60 } = {}) {
    const base = "https://himalayas.app/jobs/api";
    const url = search ? `${base}/search?q=${encodeURIComponent(search)}` : `${base}?limit=20`;
    if (process.env.MANTI_DEBUG) console.log("[himalayas] url =", url);
    const json = await fetchJson(url, {
      debug: !!process.env.MANTI_DEBUG,
      headers: process.env.HIMALAYAS_API_KEY ? { Authorization: `Bearer ${process.env.HIMALAYAS_API_KEY}` } : {},
    });
    if (!json || !Array.isArray(json.jobs)) console.warn("[himalayas] payload inesperado:", JSON.stringify(json).slice(0, 300));
    const items = (json.jobs || []).slice(0, Math.min(limit, 60));
    if (search && !items.length) console.warn(`[himalayas] totalCount=${json.totalCount} para '${search}'`);
    return items.map((x) => ({
      sourceId: String(x.id || x.slug || `${x.title}-${x.companyName}`),
      title: x.title,
      company: x.companyName,
      description: x.description || x.excerpt || "",
      excerpt: x.excerpt || "",
      location: [x.location, ...(x.locationRestrictions || []).slice(0, 3)].filter(Boolean).join(", "),
      geoField: (x.locationRestrictions || []).length ? "" : x.location || "Worldwide",
      url: x.slug ? `https://himalayas.app/jobs/${x.slug}` : x.url || "https://himalayas.app/jobs",
      tags: [...(x.categories || []), ...(x.parentCategories || [])].map((c) => c.replace(/-/g, " ")).slice(0, 8),
      postedAt: x.publishedAt || x.createdAt || null,
      salaryMin: x.minSalary || null,
      salaryMax: x.maxSalary || null,
      salaryCurrency: x.currency || null,
      salaryPeriod: x.salaryPeriod || "annual",
      remote: true,
      structured: {
        locationRestrictions: x.locationRestrictions || [],
        timezoneRestrictions: x.timezoneRestrictions || [],
        seniority: Array.isArray(x.seniority) ? x.seniority[0] : x.seniority,
        employmentType: x.employmentType,
      },
    }));
  },
};
