import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { JobCard } from "./JobCard";
import { icons } from "./Header";

function Ico({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

export function JobList({ onOpenFilters }: { onOpenFilters: () => void }) {
  const { t, lang } = useI18n();
  const { visible, loading, error, demo, sources, criteria, fetchedAt, refetch, setPanel, search, applyProfileMode } = useApp();

  const okSources = sources.filter((s) => s.ok);
  const failed = sources.filter((s) => !s.ok);

  return (
    <main className="min-w-0 flex-1 px-4 pt-3 pb-16 lg:px-6">
      {/* Barra de estado */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button onClick={onOpenFilters} className="btn lg:hidden">
          <Ico path={icons.sliders} /> {t("filters.title")}
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {loading ? (
            t("results.loading")
          ) : (
            <>
              <strong className="text-slate-800 dark:text-slate-100">{visible.length}</strong> {t("results.of", { n: search || t("results.anyQuery") })}
              <span className="text-slate-400"> · {t("results.fetchedFrom", { n: okSources.length })}</span>
            </>
          )}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden text-[11px] text-slate-400 md:block" title={t("priority.hint")}>
            {t("results.orderedBy")}:{" "}
            {criteria.map((c, i) => (
              <span key={c.id} className="font-semibold text-slate-500 dark:text-slate-400">
                {i > 0 && " › "}
                {t(`crit.${c.id}`)}
                <sup className="ml-0.5 text-[9px]">{c.dir === "desc" ? "↓" : "↑"}</sup>
              </span>
            ))}
          </div>
          <button onClick={refetch} className="btn !py-1" disabled={loading}>
            {loading ? "…" : "⟳"} {t("results.refresh")}
          </button>
          <button
            onClick={applyProfileMode}
            className="btn btn-primary !py-1"
            title={t("profile.bestJobsHint")}
          >
            <span className="hidden sm:inline">{t("profile.bestJobs")}</span>
            <span className="sm:hidden">{t("profile.bestJobsShort")}</span>
          </button>
        </div>
      </div>

      {/* Avisos */}
      {demo && (
        <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          ⚠️ {t("results.demo")}
        </div>
      )}
      {failed.length > 0 && !demo && (
        <details className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <summary className="cursor-pointer font-semibold">
            {t("results.someFailed", { n: failed.length })}
          </summary>
          <ul className="mt-1.5 space-y-1">
            {failed.map((f) => (
              <li key={f.key}>
                <strong>{f.name}</strong>: {f.error || t("results.notAvailable")}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[11px] text-slate-400">{t("results.keysHint")}</p>
          <button className="btn mt-1.5 !py-1" onClick={() => setPanel("settings")}>
            <Ico path={icons.key} className="h-3.5 w-3.5" /> {t("settings.keys")}
          </button>
        </details>
      )}

      {/* Contenido */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card animate-pulse p-4">
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-3 h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-2 h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-3 h-3 w-full rounded bg-slate-100 dark:bg-slate-900" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="text-3xl">🔍</div>
          <h3 className="mt-2 font-bold">{t("results.emptyTitle")}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("results.emptyBody", { n: search || "—" })}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button className="btn" onClick={() => setPanel("manual")}>
              {t("results.emptyManual")}
            </button>
            <button className="btn" onClick={refetch}>
              ⟳ {t("results.refresh")}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
          <p className="pt-3 text-center text-[11px] text-slate-400 dark:text-slate-500">
            {t("results.attribution", { date: fetchedAt ? new Date(fetchedAt).toLocaleString(lang === "es" ? "es-ES" : "en-US") : "—" })}
          </p>
        </div>
      )}
    </main>
  );
}
