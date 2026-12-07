import { fetchJson } from "../lib/util.js";

/** USAJOBS — portal oficial del gobierno de EE.UU. Clave gratuita instantánea. */
export default {
  key: "usajobs",
  name: "USAJOBS",
  region: "us",
  requiresKey: "USAJOBS",
  isEnabled: () => !!(process.env.USAJOBS_API_KEY && process.env.USAJOBS_USER_EMAIL),
  async fetch({ search = "", limit = 40, remote = true } = {}) {
    const params = new URLSearchParams({ ResultsPerPage: String(Math.min(limit, 50)), Page: "1" });
    if (search) params.set("Keyword", search);
    if (remote) params.set("Remote", "true");
    const json = await fetchJson(`https://data.usajobs.gov/api/search?${params}`, {
      headers: {
        Host: "data.usajobs.gov",
        "Authorization-Key": process.env.USAJOBS_API_KEY,
        "User-Agent": process.env.USAJOBS_USER_EMAIL,
        "Accept": "application/json",
      },
    });
    const items = json?.SearchResult?.SearchResultItems || json?.searchResult?.searchResultItems || [];
    return items.map((it) => {
      const d = it.MatchedObjectDescriptor || it.matchedObjectDescriptor || {};
      const rem = d.PositionRemuneration?.[0] || {};
      const loc = (d.PositionLocation || []).map((l) => l.CityName).filter(Boolean).join(", ");
      return {
        sourceId: String(d.PositionUUID || d.PositionID || d.Title),
        title: d.PositionTitle,
        company: d.OrganizationName || "US Federal",
        description: d.QualificationSummary || "",
        location: loc || "United States",
        geoField: `USA ${loc}`,
        url: d.PositionURI || `https://www.usajobs.gov/Search/?k=${encodeURIComponent(d.PositionTitle || "")}`,
        tags: [d.JobCategory?.[0]?.Name, d.PositionSchedule?.[0]?.Name].filter(Boolean),
        postedAt: d.PublicationStartDate ? new Date(d.PublicationStartDate).toISOString() : null,
        salaryMin: Number(rem.MinimalIncome) || null,
        salaryMax: Number(rem.MaximumIncome) || null,
        salaryPeriod: /hour/i.test(rem.RateIntervalCode || "") ? "hour" : "year",
        salaryCurrency: rem.Currency || "USD",
        remote: true,
      };
    });
  },
};
