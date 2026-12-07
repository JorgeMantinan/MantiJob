import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { CONTRACTS, REGIONS, ROLES, SENIORITIES, VERDICTS, parseKeywordInput } from "../lib/filters";
import type { GeoVerdict } from "../lib/types";
import { icons } from "./Header";

function Ico({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

const VERDICT_STYLE: Record<string, string> = {
  ok: "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  conditional: "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  unknown: "border-slate-400 bg-slate-50 text-slate-600 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-300",
  blocked: "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
};

export function FilterPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const { filters, patchFilters, resetFilters, visible, jobs } = useApp();
  const [kw, setKw] = useState("");
  const L = (o: { es: string; en: string }) => (lang === "es" ? o.es : o.en);

  const toggle = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const onlySpain = filters.verdicts.length === 1 && filters.verdicts[0] === "ok";
  const hideBlocked = !filters.verdicts.includes("blocked");

  return (
    <>
      {/* Fondo para móvil */}
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[19rem] shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-4 py-4 transition-transform dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-[57px] lg:z-0 lg:h-[calc(100vh-57px)] lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold">{t("filters.title")}</h2>
          <div className="flex items-center gap-1.5">
            <button onClick={resetFilters} className="btn !py-1 !text-[11px]">
              {t("filters.reset")}
            </button>
            <button onClick={onClose} className="btn !px-2 lg:hidden">
              <Ico path={icons.x} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="mb-4 rounded-lg bg-slate-100 px-2.5 py-2 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-900 dark:text-slate-400">
          {t("filters.count", { shown: visible.length, total: jobs.length })}
        </p>

        {/* SOLO TÉCNICO */}
        <section className="mb-4">
          <button
            className={`chip w-full justify-center !py-2 ${filters.techOnly ? "chip-on" : ""}`}
            onClick={() => patchFilters({ techOnly: !filters.techOnly })}
            title={t("filters.techOnlyHint")}
          >
            👨‍💻 {t("filters.techOnly")}
          </button>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("filters.techOnlyHint")}</p>
        </section>

        {/* ZONA */}
        <section className="mb-5">
          <span className="label">{t("filters.region")}</span>
          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                className={`chip ${filters.regions.includes(r.id) ? "chip-on" : ""}`}
                onClick={() => patchFilters({ regions: toggle(filters.regions, r.id) })}
              >
                {L(r)}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("filters.regionHint")}</p>
        </section>

        {/* COMPATIBILIDAD */}
        <section className="mb-5">
          <span className="label">{t("filters.compat")}</span>

          {/* Check maestro: solo lo que puedes hacer desde España */}
          <label
            className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-xs leading-snug font-semibold transition ${
              onlySpain
                ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500 dark:bg-brand-900/40 dark:text-brand-200"
                : "border-slate-300 bg-white text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
              checked={onlySpain}
              onChange={(e) => patchFilters({ verdicts: e.target.checked ? ["ok"] : ["ok", "conditional", "unknown", "blocked"] })}
            />
            <span>
              {t("filters.onlySpain")}
              <span className="mt-0.5 block text-[10.5px] font-normal opacity-80">{t("filters.onlySpainHint")}</span>
            </span>
          </label>

          {/* Ocultar bloqueados */}
          <label className={`mt-2 flex items-center gap-2 text-xs ${onlySpain ? "text-slate-400 dark:text-slate-500" : "text-slate-600 dark:text-slate-300"}`}>
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-brand-600"
              checked={hideBlocked}
              disabled={onlySpain}
              onChange={(e) => {
                const next: GeoVerdict[] = e.target.checked
                  ? filters.verdicts.filter((v) => v !== "blocked")
                  : [...filters.verdicts, "blocked"];
                patchFilters({ verdicts: next.length ? next : ["ok", "conditional", "unknown"] });
              }}
            />
            {t("filters.hideBlocked")}
          </label>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {VERDICTS.map((v) => (
              <button
                key={v.id}
                className={`chip ${filters.verdicts.includes(v.id) ? VERDICT_STYLE[v.id] : "opacity-50"}`}
                onClick={() => patchFilters({ verdicts: toggle(filters.verdicts, v.id) })}
              >
                {L(v)}
              </button>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-brand-600"
              checked={filters.minOverlap > 0}
              onChange={(e) => patchFilters({ minOverlap: e.target.checked ? 4 : 0 })}
            />
            {t("filters.minOverlap")}
          </label>
          {filters.minOverlap > 0 && (
            <div className="mt-2 flex gap-1.5">
              {[2, 4, 6].map((h) => (
                <button key={h} className={`chip !py-1 ${filters.minOverlap === h ? "chip-on" : ""}`} onClick={() => patchFilters({ minOverlap: h })}>
                  {h} h
                </button>
              ))}
            </div>
          )}
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="h-3.5 w-3.5 accent-brand-600" checked={filters.remoteOnly} onChange={(e) => patchFilters({ remoteOnly: e.target.checked })} />
            {t("filters.remoteOnly")}
          </label>
        </section>

        {/* CONTRATO */}
        <section className="mb-5">
          <span className="label">{t("filters.contract")}</span>
          <div className="flex flex-col gap-1.5">
            {CONTRACTS.map((c) => (
              <button
                key={c.id}
                className={`chip justify-start ${filters.contract.includes(c.id) ? "chip-on" : ""}`}
                onClick={() => patchFilters({ contract: toggle(filters.contract, c.id) })}
              >
                {L(c)}
              </button>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-brand-600"
              checked={filters.includeContractUnknown}
              onChange={(e) => patchFilters({ includeContractUnknown: e.target.checked })}
            />
            {t("filters.contractUnknown")}
          </label>
        </section>

        {/* NIVEL + PERFIL */}
        <section className="mb-5">
          <span className="label">{t("filters.level")}</span>
          <div className="flex flex-wrap gap-1.5">
            {SENIORITIES.map((s) => (
              <button
                key={s.id}
                className={`chip ${filters.seniority.includes(s.id) ? "chip-on" : ""}`}
                onClick={() => patchFilters({ seniority: toggle(filters.seniority, s.id) })}
              >
                {L(s)}
              </button>
            ))}
          </div>

          <span className="label mt-3">{t("filters.role")}</span>
          <div className="flex flex-wrap gap-1.5">
            {ROLES.map((r) => (
              <button
                key={r.id}
                className={`chip ${filters.roles.includes(r.id) ? "chip-on" : ""}`}
                onClick={() => patchFilters({ roles: toggle(filters.roles, r.id) })}
              >
                {L(r)}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("filters.roleHint")}</p>
        </section>

        {/* PALABRAS CLAVE (título) */}
        <section className="mb-5">
          <span className="label">{t("filters.keywords")}</span>
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              const { terms, years } = parseKeywordInput(kw);
              const next = [...filters.keywords];
              for (const term of terms) if (!next.includes(term)) next.push(term);
              const patch: { keywords?: string[]; myYears?: number; fitExperience?: boolean } = { keywords: next };
              if (years !== null) {
                patch.myYears = years;
                patch.fitExperience = true;
              }
              if (terms.length || years !== null) patchFilters(patch);
              setKw("");
            }}
          >
            <input className="input !py-1.5 !text-xs" value={kw} onChange={(e) => setKw(e.target.value)} placeholder={t("filters.keywordsPlaceholder")} />
            <button className="btn !px-2" type="submit">
              <Ico path={icons.plus} className="h-3.5 w-3.5" />
            </button>
          </form>
          {filters.keywords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {filters.keywords.map((k) => (
                <button key={k} className="chip chip-on" onClick={() => patchFilters({ keywords: filters.keywords.filter((x) => x !== k) })} title={t("filters.removeKeyword")}>
                  {k} ×
                </button>
              ))}
            </div>
          )}
          <div className="mt-2 flex gap-1.5">
            <button className={`chip !py-1 ${filters.keywordMode === "all" ? "chip-on" : ""}`} onClick={() => patchFilters({ keywordMode: "all" })}>
              {t("filters.keywordsAll")}
            </button>
            <button className={`chip !py-1 ${filters.keywordMode === "any" ? "chip-on" : ""}`} onClick={() => patchFilters({ keywordMode: "any" })}>
              {t("filters.keywordsAny")}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("filters.keywordsHint")}</p>
        </section>

        {/* EXPERIENCIA */}
        <section className="mb-5">
          <span className="label">{t("filters.experience")}</span>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={15}
              value={filters.myYears}
              onChange={(e) => patchFilters({ myYears: Number(e.target.value) })}
              className="w-full accent-brand-600"
            />
            <span className="w-14 shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-center text-xs font-bold dark:bg-slate-800">{filters.myYears} a.</span>
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="h-3.5 w-3.5 accent-brand-600" checked={filters.fitExperience} onChange={(e) => patchFilters({ fitExperience: e.target.checked })} />
            {t("filters.fitExperience")}
          </label>
          <p className="mt-1 text-[11px] text-slate-400">{t("filters.experienceHint")}</p>
        </section>

        {/* SALARIO */}
        <section className="mb-5">
          <span className="label">{t("filters.salary")}</span>
          <div className="flex gap-1.5">
            <input
              type="number"
              className="input !py-1.5 !text-xs"
              placeholder={t("filters.salaryMin")}
              value={filters.salaryMin || ""}
              onChange={(e) => patchFilters({ salaryMin: Number(e.target.value) || 0 })}
            />
            <input
              type="number"
              className="input !py-1.5 !text-xs"
              placeholder={t("filters.salaryMax")}
              value={filters.salaryMax || ""}
              onChange={(e) => patchFilters({ salaryMax: Number(e.target.value) || 0 })}
            />
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="h-3.5 w-3.5 accent-brand-600" checked={filters.includeNoSalary} onChange={(e) => patchFilters({ includeNoSalary: e.target.checked })} />
            {t("filters.includeNoSalary")}
          </label>
          <p className="mt-1 text-[11px] text-slate-400">{t("filters.salaryHint")}</p>
        </section>

        {/* HORAS */}
        <section className="mb-5">
          <span className="label">{t("filters.hours")}</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { v: 0, l: t("filters.hoursAny") },
              { v: 35, l: "≤ 35 h" },
              { v: 40, l: "≤ 40 h" },
              { v: 32, l: t("filters.hours4day") },
            ].map((o) => (
              <button key={o.v} className={`chip ${filters.hoursMax === o.v ? "chip-on" : ""}`} onClick={() => patchFilters({ hoursMax: o.v })}>
                {o.l}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("filters.hoursHint")}</p>
        </section>
      </aside>
    </>
  );
}
