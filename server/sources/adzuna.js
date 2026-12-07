import { fetchJson } from "../lib/util.js";

/** Adzuna — clave gratis (250 búsquedas/día), cobertura por países (ES, US, DE, FR, GB...). */
export default {
  key: "adzuna",
  name: "Adzuna",
  region: "multi",
  requiresKey: "ADZUNA",
  isEnabled: () => !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
  async fetch({ search = "", limit = 40, countries = ["es"] } = {}) {
    const out = [];
    for (const cc of countries.slice(0, 3)) {
      const params = new URLSearchParams({
        app_id: process.env.ADZUNA_APP_ID,
        app_key: process.env.ADZUNA_APP_KEY,
        results_per_page: String(Math.min(limit, 50)),
        sort_by: "date",
        "content-type": "application/json",
      });
      if (search) params.set("what", search);
      const json = await fetchJson(`https://api.adzuna.com/v1/api/jobs/${cc}/search/1?${params}`);
      for (const x of json.results || []) {
        out.push({
          sourceId: String(x.id),
          title: x.title,
          company: x.company?.display_name || "—",
          description: x.description,
          location: x.location?.display_name || cc.toUpperCase(),
          geoField: `${cc} ${x.location?.display_name || ""}`,
          url: x.redirect_url,
          tags: [x.category?.label, x.contract_type, x.contract_time].filter(Boolean),
          postedAt: x.created ? new Date(x.created).toISOString() : null,
          salaryMin: x.salary_min || null,
          salaryMax: x.salary_max || null,
          salaryCurrency: x.salary_currency || "EUR",
          salaryPeriod: "year",
          remote: /remote|teletrabajo|remoto/i.test(`${x.title} ${x.description || ""}`),
        });
      }
    }
    return out;
  },
};
