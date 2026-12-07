import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Criterion, CriterionId, Filters, Job, List, JobsResponse, SourceStatus, GeoVerdict, ManualCategory, Profile } from "../lib/types";
import { fetchJobs, fetchManualSearches, fetchSources } from "../lib/api";
import { jobMatches, sortJobs, hasFitData } from "../lib/filters";
import { storage } from "../lib/storage";
import type { Lang, Theme } from "../lib/storage";

export type PanelId = "lists" | "manual" | "settings" | "ideas" | "profile" | null;

export const DEFAULT_PROFILE: Profile = {
  zone: "Europe/Madrid",
  workStart: 9,
  workEnd: 17,
  country: "ES",
  remoteFromSpain: true,
  yearsTotal: 0,
  techs: [],
  roles: [],
  targetRoles: [],
};

interface AppCtx {
  // i18n/tema (reexportados para no duplicar providers)
  lang: Lang;
  theme: Theme;
  // datos
  jobs: Job[];
  visible: Job[];
  loading: boolean;
  error: string | null;
  demo: boolean;
  fetchedAt: string | null;
  sources: { key: string; name: string; ok: boolean; count: number; error?: string }[];
  sourceInfo: SourceStatus[];
  refetch: () => void;
  // búsqueda
  search: string;
  setSearchInput: (v: string) => void;
  searchInput: string;
  applySearch: () => void;
  // filtros
  filters: Filters;
  patchFilters: (p: Partial<Filters>) => void;
  resetFilters: () => void;
  // prioridades
  criteria: Criterion[];
  addCriterion: (id: CriterionId) => void;
  removeCriterion: (id: CriterionId) => void;
  flipCriterion: (id: CriterionId) => void;
  moveCriterion: (from: number, to: number) => void;
  // favoritos y listas
  favorites: Job[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (job: Job) => void;
  lists: List[];
  createList: (name: string) => string;
  deleteList: (id: string) => void;
  toggleInList: (listId: string, job: Job) => void;
  // perfil
  profile: Profile;
  setProfile: (p: Partial<Profile>) => void;
  /** Aplica el modo "mejores empleos para ti" (filtros + orden por encaje). */
  applyProfileMode: () => void;
  // búsquedas manuales
  manual: ManualCategory[];
  manualLoading: boolean;
  // UI
  panel: PanelId;
  setPanel: (p: PanelId) => void;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children, lang, theme }: { children: ReactNode; lang: Lang; theme: Theme }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [sources, setSources] = useState<JobsResponse["sources"]>([]);
  const [sourceInfo, setSourceInfo] = useState<SourceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [filters, setFilters] = useState<Filters>(() => storage.getFilters());
  const [criteria, setCriteria] = useState<Criterion[]>(() => storage.getCriteria());
  const [favorites, setFavorites] = useState<Job[]>(() => storage.getFavorites());
  const [lists, setLists] = useState<List[]>(() => storage.getLists());
  const [profile, setProfileState] = useState<Profile>(() => {
    const saved = storage.getUi<Partial<Profile>>(DEFAULT_PROFILE);
    return { ...DEFAULT_PROFILE, ...saved, techs: saved.techs ?? [], roles: saved.roles ?? [], targetRoles: saved.targetRoles ?? [] };
  });
  const [panel, setPanel] = useState<PanelId>(null);
  const [manual, setManual] = useState<ManualCategory[]>([]);
  const [manualLoading, setManualLoading] = useState(true);

  // --- persistencia ---
  useEffect(() => storage.setFilters(filters), [filters]);
  useEffect(() => storage.setCriteria(criteria), [criteria]);
  useEffect(() => storage.setFavorites(favorites), [favorites]);
  useEffect(() => storage.setLists(lists), [lists]);
  useEffect(() => storage.setUi(profile), [profile]);

  // --- fuentes disponibles (una vez) ---
  useEffect(() => {
    fetchSources()
      .then((r) => setSourceInfo(r.sources))
      .catch(() => setSourceInfo([]));
    fetchManualSearches()
      .then((r) => setManual(r.categories))
      .catch(() => setManual([]))
      .finally(() => setManualLoading(false));
  }, []);

  // --- carga de ofertas ---
  const regionsKey = filters.regions.join(",");
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchJobs({ search, regions: filters.regions, zone: profile.zone, minOverlap: filters.minOverlap })
      .then((r) => {
        if (cancelled) return;
        setJobs(r.jobs);
        setSources(r.sources || []);
        setDemo(r.demo);
        setFetchedAt(r.fetchedAt);
        const failing = (r.sources || []).filter((s) => !s.ok).map((s) => s.name);
        setError(
          r.demo
            ? "demo"
            : failing.length && failing.length === (r.sources || []).length
              ? "all-down"
              : null
        );
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setJobs([]);
        setError(String(e?.message || e));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, regionsKey, profile.zone, filters.minOverlap, nonce]);

  const patchFilters = useCallback((p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p })), []);
  const resetFilters = useCallback(() => {
    const { regions, verdicts } = filters;
    setFilters((f) => ({ ...f, regions, verdicts, keywords: [], seniority: [], contract: [], salaryMin: 0, salaryMax: 0, hoursMax: 0, myYears: f.myYears, fitExperience: false, remoteOnly: false, minOverlap: 0 }));
  }, [filters.regions, filters.verdicts]);

  const addCriterion = useCallback((id: CriterionId) => {
    setCriteria((c) => (c.some((x) => x.id === id) ? c : [...c, { id, dir: id === "salary" || id === "geo" ? "desc" : "asc" }]));
  }, []);
  const removeCriterion = useCallback((id: CriterionId) => setCriteria((c) => c.filter((x) => x.id !== id)), []);
  const flipCriterion = useCallback((id: CriterionId) => {
    setCriteria((c) => c.map((x) => (x.id === id ? { ...x, dir: x.dir === "asc" ? "desc" : "asc" } : x)));
  }, []);
  const moveCriterion = useCallback((from: number, to: number) => {
    setCriteria((c) => {
      if (from === to || to < 0 || from < 0 || from >= c.length || to >= c.length) return c;
      const next = [...c];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((job: Job) => {
    setFavorites((f) => (f.some((x) => x.id === job.id) ? f.filter((x) => x.id !== job.id) : [job, ...f]));
  }, []);
  const isFavorite = useCallback((id: string) => favorites.some((x) => x.id === id), [favorites]);

  const createList = useCallback((name: string) => {
    const id = `l-${Date.now()}`;
    setLists((l) => [...l, { id, name, jobs: [] }]);
    return id;
  }, []);
  const deleteList = useCallback((id: string) => setLists((l) => l.filter((x) => x.id !== id)), []);
  const toggleInList = useCallback((listId: string, job: Job) => {
    setLists((l) =>
      l.map((list) => {
        if (list.id !== listId) return list;
        const has = list.jobs.some((x) => x.id === job.id);
        return { ...list, jobs: has ? list.jobs.filter((x) => x.id !== job.id) : [job, ...list.jobs] };
      })
    );
  }, []);

  const setProfile = useCallback((p: Partial<Profile>) => setProfileState((old) => ({ ...old, ...p })), []);

  const applySearch = useCallback(() => setSearch(searchInput.trim()), [searchInput]);

  /**
   * "Mejores empleos para ti": configura la búsqueda según tu perfil
   * (remoto desde tu país, solo compatibles, puesto objetivo) y ordena por
   * encaje y después por salario.
   */
  const applyProfileMode = useCallback(() => {
    const REGION_BY_COUNTRY: Record<string, string> = { ES: "es", PT: "eu", FR: "eu", DE: "eu", GB: "eu", MX: "latam", AR: "latam", CO: "latam" };
    const home = REGION_BY_COUNTRY[profile.country] ?? "es";
    const regions = [...new Set([home, "es", "eu", "us", "worldwide"])] as Filters["regions"];
    setFilters((f) => ({
      ...f,
      regions,
      verdicts: ["ok", "conditional"],
      techOnly: true,
      remoteOnly: profile.remoteFromSpain ? true : f.remoteOnly,
      ...(profile.yearsTotal > 0 ? { myYears: profile.yearsTotal } : {}),
      ...(profile.targetRoles.length ? { roles: profile.targetRoles } : {}),
    }));
    setCriteria([
      { id: "fit", dir: "desc" },
      { id: "salary", dir: "desc" },
      { id: "overlap", dir: "desc" },
      { id: "geo", dir: "desc" },
      { id: "recency", dir: "desc" },
    ]);
    setPanel(null);
    if (!hasFitData(profile)) setPanel("profile");
  }, [profile]);

  const ctx = useMemo(() => {
    const matchCtx = {
      keywords: filters.keywords,
      keywordMode: filters.keywordMode,
      myYears: filters.myYears,
      seniority: filters.seniority,
      profile,
    };
    const filtered = jobs.filter((j) => jobMatches(j, filters, matchCtx));
    const visible = sortJobs(filtered, criteria, matchCtx);
    return {
      jobs,
      visible,
      loading,
      error,
      demo,
      fetchedAt,
      sources,
      sourceInfo,
      refetch: () => setNonce((n) => n + 1),
      search,
      searchInput,
      setSearchInput,
      applySearch,
      filters,
      patchFilters,
      resetFilters,
      criteria,
      addCriterion,
      removeCriterion,
      flipCriterion,
      moveCriterion,
      favorites,
      isFavorite,
      toggleFavorite,
      lists,
      createList,
      deleteList,
      toggleInList,
      profile,
      setProfile,
      applyProfileMode,
      setPanel,
      panel,
      manual,
      manualLoading,
      lang,
      theme,
    } satisfies AppCtx;
  }, [
    jobs, loading, error, demo, fetchedAt, sources, sourceInfo, search, searchInput, applySearch, filters,
    patchFilters, resetFilters, criteria, addCriterion, removeCriterion, flipCriterion, moveCriterion,
    favorites, isFavorite, toggleFavorite, lists, createList, deleteList, toggleInList, profile, setProfile,
    applyProfileMode, panel, manual, manualLoading, lang, theme,
  ]);

  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp fuera del AppProvider");
  return ctx;
}

export type { GeoVerdict };
