import type { JobsResponse, ManualCategory, SourceStatus } from "./types";

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export function fetchJobs(params: { search?: string; regions?: string[]; zone?: string; minOverlap?: number }) {
  const q = new URLSearchParams();
  if (params.search) q.set("search", params.search);
  if (params.regions?.length) q.set("regions", params.regions.join(","));
  if (params.zone) q.set("zone", params.zone);
  if (params.minOverlap) q.set("minOverlap", String(params.minOverlap));
  return get<JobsResponse>(`/api/jobs?${q.toString()}`);
}

export const fetchSources = () => get<{ sources: SourceStatus[] }>("/api/sources");
export const fetchManualSearches = () => get<{ categories: ManualCategory[] }>("/api/manual-searches");
