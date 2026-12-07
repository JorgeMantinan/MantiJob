import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import type { Job } from "../lib/types";
import { formatDate, formatSalary, hoursLabel, SENIORITY_KEY } from "../lib/format";
import { fitScore, hasFitData } from "../lib/filters";
import { icons } from "./Header";

function Ico({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

const VERDICT: Record<string, { cls: string; icon: string; key: string }> = {
  ok: { cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300", icon: "✓", key: "verdict.ok" },
  conditional: { cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300", icon: "!", key: "verdict.conditional" },
  unknown: { cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300", icon: "?", key: "verdict.unknown" },
  blocked: { cls: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300", icon: "×", key: "verdict.blocked" },
};

export function JobCard({ job }: { job: Job }) {
  const { t, lang } = useI18n();
  const { isFavorite, toggleFavorite, lists, toggleInList, createList, setPanel, panel, profile } = useApp();
  const fit = hasFitData(profile) ? fitScore(job, profile) : null;
  const [openDesc, setOpenDesc] = useState(false);
  const [openWhy, setOpenWhy] = useState(false);
  const [openList, setOpenList] = useState(false);
  const [newList, setNewList] = useState("");

  const v = VERDICT[job.geo.verdict];
  const salary = formatSalary(job.salary, lang);
  const fav = isFavorite(job.id);
  const contractLabel = job.contract.length
    ? job.contract
        .map((c) => (c === "autonomous" ? t("contract.autonomous") : c === "eor" ? t("contract.eor") : t("contract.direct")))
        .join(" + ")
    : t("contract.unknown");

  return (
    <article className="card group p-4 transition hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`badge ${v.cls}`} title={t("card.whyTitle")}>
              {v.icon} {t(v.key)}
            </span>
            {fit !== null && (
              <span
                className={`badge ${
                  fit >= 70
                    ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300"
                    : fit >= 45
                      ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                }`}
                title={t("profile.fitTitle")}
              >
                🎯 {fit}%
              </span>
            )}
            {(job.geo.overlap ?? null) !== null && (
              <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" title={t("card.overlapTitle")}>
                ⏱ {job.geo.overlapBest ?? job.geo.overlap} h
              </span>
            )}
            {job.regions.includes("es") && <span className="badge bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">ES</span>}
            {job.regions.includes("eu") && !job.regions.includes("es") && <span className="badge bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">EU</span>}
            {job.regions.includes("us") && <span className="badge bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300">US</span>}
            {job.geo.worldwide && <span className="badge bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">🌍 {t("card.worldwide")}</span>}
          </div>

          <h3 className="mt-2 truncate text-[15px] leading-tight font-bold">
            <a href={job.url || job.applyUrl} target="_blank" rel="noreferrer noopener" className="hover:text-brand-600 hover:underline">
              {job.title}
            </a>
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
            <span>·</span>
            <span>{job.location || "—"}</span>
            {job.postedAt && (
              <>
                <span>·</span>
                <span>{formatDate(job.postedAt, lang)}</span>
              </>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={() => toggleFavorite(job)}
            className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
              fav
                ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-400"
                : "border-slate-200 text-slate-400 hover:border-rose-300 hover:text-rose-500 dark:border-slate-700 dark:hover:border-rose-800"
            }`}
            title={fav ? t("card.unfavorite") : t("card.favorite")}
          >
            <svg viewBox="0 0 24 24" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d={icons.star} strokeLinejoin="round" />
            </svg>
          </button>

          <div className="relative">
            <button
              onClick={() => setOpenList((x) => !x)}
              className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
                lists.some((l) => l.jobs.some((j) => j.id === job.id))
                  ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                  : "border-slate-200 text-slate-400 hover:border-brand-300 hover:text-brand-600 dark:border-slate-700"
              }`}
              title={t("card.saveTo")}
            >
              <Ico path={icons.folder} className="h-4 w-4" />
            </button>
            {openList && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setOpenList(false)} />
                <div className="absolute right-0 z-30 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-1 px-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">{t("card.saveTo")}</div>
                  {lists.map((l) => {
                    const inList = l.jobs.some((j) => j.id === job.id);
                    return (
                      <button
                        key={l.id}
                        onClick={() => toggleInList(l.id, job)}
                        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <span className="truncate">{l.name}</span>
                        <span className={inList ? "text-brand-600" : "text-slate-300 dark:text-slate-600"}>{inList ? "✓" : "○"}</span>
                      </button>
                    );
                  })}
                  <div className="mt-1.5 flex gap-1 border-t border-slate-100 pt-1.5 dark:border-slate-800">
                    <input
                      className="input !py-1 !text-xs"
                      placeholder={t("card.newList")}
                      value={newList}
                      onChange={(e) => setNewList(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newList.trim()) {
                          const id = createList(newList.trim());
                          toggleInList(id, job);
                          setNewList("");
                        }
                      }}
                    />
                    <button
                      className="btn !px-2"
                      onClick={() => {
                        if (newList.trim()) {
                          const id = createList(newList.trim());
                          toggleInList(id, job);
                          setNewList("");
                        }
                      }}
                    >
                      <Ico path={icons.plus} className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button onClick={() => setPanel("lists")} className="mt-1 w-full rounded-md px-2 py-1 text-left text-[11px] text-brand-600 hover:bg-slate-50 dark:hover:bg-slate-800">
                    {t("card.manageLists")}
                  </button>
                </div>
              </>
            )}
          </div>

          <a href={job.url || job.applyUrl} target="_blank" rel="noreferrer noopener" className="btn !px-2" title={t("card.openSource")}>
            <Ico path={icons.external} className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Metadatos */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {salary && <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">💰 {salary}</span>}
        {job.seniority !== "unknown" && <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{t(SENIORITY_KEY[job.seniority])}</span>}
        {job.experience && (
          <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {job.experience.max ? `${job.experience.min}–${job.experience.max}` : `${job.experience.min}+`} {t("card.years")}
          </span>
        )}
        <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Ico path={icons.clock} className="h-3 w-3" /> {hoursLabel(job.hoursPerWeek, lang)}
        </span>
        <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">📄 {contractLabel}</span>
        {job.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="badge bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            {tag}
          </span>
        ))}
      </div>

      {/* Por qué (transparencia) */}
      <button
        onClick={() => setOpenWhy((x) => !x)}
        className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brand-600 dark:text-slate-400"
      >
        {t("card.why")} {openWhy ? "▲" : "▼"}
      </button>
      {openWhy && (
        <ul className="mt-1.5 space-y-1 rounded-lg bg-slate-50 p-2.5 text-[11.5px] leading-relaxed text-slate-600 dark:bg-slate-950/60 dark:text-slate-300">
          {job.geo.reasons.map((r, i) => (
            <li key={i} className="flex gap-1.5">
              <span className="mt-0.5 text-brand-500">▸</span>
              <span>
                <strong>{t(`geo.${r.code}`)}</strong>
                {r.quote ? <span className="text-slate-400 dark:text-slate-500"> — «{r.quote}»</span> : null}
              </span>
            </li>
          ))}
          <li className="pt-1 text-[10.5px] text-slate-400 dark:text-slate-500">{t("card.disclaimer")}</li>
        </ul>
      )}

      {/* Descripción */}
      {(() => {
        const fullText = (job.description || job.excerpt || "").trim();
        const needsClamp = fullText.length > 260;
        const preview = needsClamp ? fullText.slice(0, 260).trimEnd() + "…" : fullText;
        return (
          <div className="mt-2">
            <p className={`text-[12.5px] leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300 ${openDesc ? "" : "line-clamp-3"}`}>
              {openDesc ? fullText : preview}
            </p>
            {needsClamp && (
              <button onClick={() => setOpenDesc((x) => !x)} className="mt-1 text-[11px] font-semibold text-brand-600 hover:underline">
                {openDesc ? t("card.less") : t("card.more")}
              </button>
            )}
          </div>
        );
      })()}

      {/* Pie: fuente + acciones */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Ico path={icons.globe} className="h-3.5 w-3.5" />
          <span>{t("card.source")}</span>
          <a href={job.url || job.applyUrl} target="_blank" rel="noreferrer noopener" className="font-bold text-slate-700 hover:text-brand-600 hover:underline dark:text-slate-200">
            {job.sourceName} ↗
          </a>
          <span className={`badge ${job.demo ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
            {job.demo ? t("card.demoBadge") : t("card.apiBadge")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPanel(panel === "manual" ? null : "manual")} className="text-[11px] text-slate-400 hover:text-brand-600">
            {t("card.moreSources")}
          </button>
          <a href={job.url || job.applyUrl} target="_blank" rel="noreferrer noopener" className="btn btn-primary !py-1">
            {t("card.apply")} ↗
          </a>
        </div>
      </div>
    </article>
  );
}
