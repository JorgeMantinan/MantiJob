import { fetchJson } from "../lib/util.js";

const val = (v) => (v && typeof v === "object" ? v.name ?? v.id ?? "" : v ?? "");

/**
 * InfoJobs — el mayor portal de España. API oficial con claves gratuitas
 * (developer.infojobs.net). Sus ToS prohíben el scraping: esta es la vía legal.
 */
export default {
  key: "infojobs",
  name: "InfoJobs",
  region: "es",
  requiresKey: "INFOJOBS",
  isEnabled: () => !!(process.env.INFOJOBS_CLIENT_ID && process.env.INFOJOBS_CLIENT_SECRET),
  async fetch({ search = "", limit = 50 } = {}) {
    const auth = "Basic " + Buffer.from(`${process.env.INFOJOBS_CLIENT_ID}:${process.env.INFOJOBS_CLIENT_SECRET}`).toString("base64");
    const params = new URLSearchParams({
      maxResults: String(Math.min(limit, 50)),
      order: "creationdate",
      "publisher.sector": "",
    });
    if (search) params.set("q", search);
    params.set("teleworking", "teletrabajo-posible"); // incluye 100% teletrabajo + híbrido
    const json = await fetchJson(`https://api.infojobs.net/api/9/offer?${params}`, {
      headers: { Authorization: auth },
    });
    return (json.list || json.offers || []).map((x) => ({
      sourceId: String(x.id),
      title: x.title,
      company: x.companyName || x.company || "—",
      description: x.requirements || x.description || "",
      location: [x.city, val(x.province)].filter(Boolean).join(", ") || "España",
      geoField: `España ${x.city || ""} ${val(x.country) || "Spain"}`,
      url: x.applyUrl || x.link || x.url || `https://www.infojobs.net/ofertas-trabajo?keywords=${encodeURIComponent(x.title || "")}`,
      tags: [val(x.contractType), val(x.workday), val(x.teleworking)].filter(Boolean),
      postedAt: x.published ? new Date(x.published).toISOString() : null,
      salaryMin: Number(x.salaryMin) || null,
      salaryMax: Number(x.salaryMax) || null,
      salaryPeriod: val(x.salaryPeriod) || "year",
      salaryCurrency: "EUR",
      remote: /teletrabajo|remoto/i.test(`${val(x.teleworking)} ${x.title || ""}`),
      structured: { employmentType: `${val(x.contractType)} ${val(x.workday)}` },
    }));
  },
};
