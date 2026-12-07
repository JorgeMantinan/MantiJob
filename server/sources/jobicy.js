import { fetchJson } from "../lib/util.js";

/** Jobicy — geo estructurado (usa/europe/anywhere); puede no responder desde todas las redes. */
export default {
  key: "jobicy",
  name: "Jobicy",
  region: "global",
  requiresKey: null,
  async fetch({ search = "", limit = 60, geo = "" } = {}) {
    const params = new URLSearchParams({ count: String(Math.min(limit, 100)) });
    if (geo) params.set("geo", geo);
    const json = await fetchJson(`https://jobicy.com/api/jobs?${params}`, { timeout: 6000, retries: 0 });
    const items = json.jobs || (Array.isArray(json) ? json : []);
    const needle = search.toLowerCase();
    const filtered = needle
      ? items.filter((x) => `${x.jobTitle} ${x.jobExcerpt} ${x.jobDescription || ""}`.toLowerCase().includes(needle))
      : items;
    return filtered.map((x) => ({
      sourceId: String(x.id),
      title: x.jobTitle,
      company: x.companyName,
      description: x.jobDescription || x.jobExcerpt || "",
      excerpt: x.jobExcerpt || "",
      location: x.jobGeo || "",
      geoField: x.jobGeo || "",
      url: x.url,
      tags: [...(x.jobIndustry || []), ...(x.jobType ? [x.jobType] : [])].filter(Boolean),
      postedAt: x.pubDate ? new Date(x.pubDate).toISOString() : null,
      salaryMin: Number(x.annualSalaryMin) || null,
      salaryMax: Number(x.annualSalaryMax) || null,
      salaryCurrency: x.salaryCurrency || null,
      salaryPeriod: x.salaryPeriod || "year",
      remote: true,
    }));
  },
};
