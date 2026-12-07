import { fetchJson } from "../lib/util.js";

/** Remotive — API abierta, requiere atribución y ≤4 consultas/día en producción. */
export default {
  key: "remotive",
  name: "Remotive",
  region: "global",
  requiresKey: null,
  async fetch({ search = "", limit = 80 } = {}) {
    const params = new URLSearchParams({ limit: String(Math.min(limit, 500)) });
    if (search) params.set("search", search);
    const json = await fetchJson(`https://remotive.com/api/remote-jobs?${params}`);
    return (json.jobs || []).map((x) => ({
      sourceId: String(x.id),
      title: x.title,
      company: x.company_name,
      description: x.description,
      excerpt: String(x.description || "").replace(/<[^>]*>/g, " ").trim().slice(0, 260),
      location: x.candidate_required_location,
      geoField: x.candidate_required_location,
      url: x.url,
      tags: [...(x.tags || []), x.category, x.job_type].filter(Boolean),
      postedAt: x.publication_date ? new Date(x.publication_date).toISOString() : null,
      salaryText: x.salary || null,
      remote: true,
    }));
  },
};
