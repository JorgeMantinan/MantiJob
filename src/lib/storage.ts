import type { Criterion, Filters, Job, List, Profile, ProfilesState } from "./types";
import { defaultCriteria, defaultFilters } from "./filters";

const K = {
  theme: "mantijob.theme",
  lang: "mantijob.lang",
  favorites: "mantijob.favorites",
  lists: "mantijob.lists",
  filters: "mantijob.filters",
  criteria: "mantijob.criteria",
  ui: "mantijob.ui",
  profiles: "mantijob.profiles",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage lleno o bloqueado: la app sigue funcionando sin persistencia */
  }
}

export type Theme = "light" | "dark";
export type Lang = "es" | "en";

export const storage = {
  getTheme: (): Theme => read<Theme>(K.theme, "light"),
  setTheme: (t: Theme) => write(K.theme, t),
  getLang: (): Lang => read<Lang>(K.lang, "es"),
  setLang: (l: Lang) => write(K.lang, l),

  getFavorites: (): Job[] => read<Job[]>(K.favorites, []),
  setFavorites: (j: Job[]) => write(K.favorites, j),

  getLists: (): List[] => {
    const lists = read<List[] | null>(K.lists, null);
    if (lists && Array.isArray(lists)) return lists;
    // Listas predefinidas la primera vez
    const presets: List[] = [
      { id: "usa", name: "USA", jobs: [] },
      { id: "espana", name: "España", jobs: [] },
      { id: "junior", name: "Junior", jobs: [] },
      { id: "remoto", name: "Remoto", jobs: [] },
    ];
    write(K.lists, presets);
    return presets;
  },
  setLists: (l: List[]) => write(K.lists, l),

  getFilters: (): Filters => {
    const saved = read<Partial<Filters> | null>(K.filters, null);
    if (!saved) return { ...defaultFilters };
    const merged = { ...defaultFilters, ...saved };
    // Migración: la configuración antigua mostraba "bloqueado" por defecto
    if (Array.isArray(saved.verdicts) && saved.verdicts.length === 4) {
      merged.verdicts = [...defaultFilters.verdicts];
    }
    return merged;
  },
  setFilters: (f: Filters) => write(K.filters, f),

  getCriteria: (): Criterion[] => {
    const c = read<Criterion[] | null>(K.criteria, null);
    if (Array.isArray(c) && c.length) return c;
    return defaultCriteria;
  },
  setCriteria: (c: Criterion[]) => write(K.criteria, c),

  getUi: <T,>(fallback: T): T => read<T>(K.ui, fallback),
  setUi: (v: unknown) => write(K.ui, v),

  getProfiles: (): ProfilesState | null => read<ProfilesState | null>(K.profiles, null),
  setProfiles: (v: ProfilesState) => write(K.profiles, v),
};
