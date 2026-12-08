export type GeoVerdict = "ok" | "conditional" | "blocked" | "unknown";
export type RegionId = "es" | "eu" | "us" | "worldwide" | "latam" | "other";
export type ContractId = "autonomous" | "eor" | "direct";
export type SeniorityId = "junior" | "mid" | "senior" | "lead" | "unknown";

export interface GeoReason {
  code: string;
  quote: string;
}

export interface Salary {
  raw: string | null;
  minAnnualEur: number | null;
  maxAnnualEur: number | null;
  currency: string | null;
  period: string | null;
  kind: "net" | "gross";
  rate?: number;
  mid: number;
}

export interface Job {
  id: string;
  source: string;
  sourceName: string;
  sourceRegion: string;
  title: string;
  company: string;
  location: string;
  url: string;
  applyUrl: string;
  description: string;
  excerpt: string;
  tags: string[];
  stack: string[];
  postedAt: string | null;
  remote: boolean;
  regions: RegionId[];
  geo: {
    verdict: GeoVerdict;
    reasons: GeoReason[];
    overlap: number | null;
    overlapBest: number | null;
    worldwide: boolean;
    zones: string[];
  };
  salary: Salary;
  seniority: SeniorityId;
  experience: { min: number; max: number | null } | null;
  hoursPerWeek: number | null;
  contract: ContractId[];
  demo: boolean;
}

export interface Filters {
  regions: RegionId[];
  contract: ContractId[];
  includeContractUnknown: boolean;
  seniority: SeniorityId[];
  roles: string[];
  keywords: string[];
  keywordMode: "all" | "any";
  myYears: number;
  fitExperience: boolean;
  salaryMin: number;
  salaryMax: number;
  includeNoSalary: boolean;
  hoursMax: number;
  verdicts: GeoVerdict[];
  minOverlap: number;
  remoteOnly: boolean;
  techOnly: boolean;
  showNet: boolean;
}

export type CriterionId =
  | "salary"
  | "geo"
  | "overlap"
  | "hours"
  | "recency"
  | "relevance"
  | "seniority"
  | "experience"
  | "fit";

export interface Criterion {
  id: CriterionId;
  dir: "asc" | "desc";
}

export interface List {
  id: string;
  name: string;
  jobs: Job[];
}

/** Perfil personal: con él se calcula el "encaje" de cada oferta. */
export interface TechEntry {
  id: string;
  name: string;
  years: number;
}

export interface RoleEntry {
  id: string;
  name: string;
  years: number;
}

export interface Profile {
  id: string;
  name: string;
  zone: string;
  workStart: number;
  workEnd: number;
  /** País desde el que trabajas. */
  country: string;
  /** Trabajo en remoto desde España (implica mirar ES, Europa, EE.UU. y worldwide). */
  remoteFromSpain: boolean;
  /** Años de experiencia total. */
  yearsTotal: number;
  techs: TechEntry[];
  /** Puestos que has ocupado (nombre + años). */
  roles: RoleEntry[];
  /** Perfiles que buscas (ids de ROLES: fullstack, frontend...). */
  targetRoles: string[];
}

/** Colección de perfiles: el activo es el que se edita y con el que se puntúa. */
export interface ProfilesState {
  list: Profile[];
  activeId: string;
}

export interface SourceStatus {
  key: string;
  name: string;
  region: string;
  requiresKey: string | null;
  active: boolean;
  howto: string | null;
}

export interface JobsResponse {
  jobs: Job[];
  sources: { key: string; name: string; ok: boolean; count: number; error?: string }[];
  demo: boolean;
  fetchedAt: string;
  cached?: boolean;
}

export interface ManualItem {
  id: string;
  name: string;
  url: string;
  note?: { es: string; en: string };
}

export interface ManualCategory {
  id: string;
  label: { es: string; en: string };
  location?: string;
  items: ManualItem[];
}
