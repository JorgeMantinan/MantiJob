import { fetchJson } from "../lib/util.js";

/** Arbeitnow — bolsas de Alemania/Europa + gemelo británico. Sin clave, CORS abierto. */
export default {
  key: "arbeitnow",
  name: "Arbeitnow",
  region: "eu",
  requiresKey: null,
  async fetch({ search = "", limit = 60 } = {}) {
    const params = new URLSearchParams({ page: "1" });
    if (search) params.set("search", search);
    const json = await fetchJson(`https://www.arbeitnow.com/api/job-board-api?${params}`);
    return (json.data || []).slice(0, limit).map((x) => ({
      sourceId: String(x.slug),
      title: x.title,
      company: x.company_name,
      description: x.description,
      location: x.location || (x.remote ? "Remote (EU)" : ""),
      geoField: x.location || "",
      url: x.url,
      tags: [...(x.tags || []), ...(x.job_types || [])].filter(Boolean),
      postedAt: x.created_at ? new Date(x.created_at * 1000).toISOString() : null,
      salaryText: x.salary || null,
      remote: !!x.remote,
    }));
  },
};
