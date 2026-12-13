import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { ALL_CRITERIA } from "../lib/filters";
import type { CriterionId } from "../lib/types";
import { icons } from "./Header";

function Ico({ path, className = "h-3.5 w-3.5" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

/**
 * Barra de prioridades: arrastra los criterios hacia la izquierda para que
 * pesen más. El orden es literalmente el orden de la comparación al ordenar
 * (el primero desempata a todos los demás).
 */
export function PriorityBar() {
  const { t, lang } = useI18n();
  const { criteria, addCriterion, removeCriterion, flipCriterion, moveCriterion, visible } = useApp();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const available = ALL_CRITERIA.filter((c) => !criteria.some((x) => x.id === c.id));

  return (
    <div className="card mx-4 mt-3 px-3 py-2.5 lg:mx-6">
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <span
            className="cursor-help text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400"
            title={t("priority.hint")}
          >
            {t("priority.title")}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">← {t("priority.hint")}</span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {criteria.map((c, i) => {
            const meta = ALL_CRITERIA.find((m) => m.id === c.id);
            return (
              <div
                key={c.id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(i);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(i));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverIndex(i);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null) moveCriterion(dragIndex, i);
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                title={lang === "es" ? meta?.helpEs : meta?.helpEn}
                className={`group flex shrink-0 cursor-grab items-center gap-1 rounded-lg border px-1.5 py-1 text-xs font-medium transition active:cursor-grabbing ${
                  i === 0
                    ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500 dark:bg-brand-900/40 dark:text-brand-200"
                    : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                } ${overIndex === i ? "ring-2 ring-brand-400" : ""} ${dragIndex === i ? "drag-ghost" : ""}`}
              >
                <span className="cursor-grab px-0.5 text-slate-400 group-hover:text-slate-600">
                  <Ico path={icons.grip} />
                </span>
                <span className={`grid h-4 w-4 place-items-center rounded text-[10px] font-bold ${i === 0 ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"}`}>
                  {i + 1}
                </span>
                <span>{t(`crit.${c.id}`)}</span>
                <button
                  onClick={() => flipCriterion(c.id)}
                  className="rounded px-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title={c.dir === "desc" ? t("priority.sortDesc") : t("priority.sortAsc")}
                >
                  <Ico path={c.dir === "desc" ? icons.arrowDown : icons.arrowUp} className="h-3 w-3" />
                </button>
                <button
                  onClick={() => removeCriterion(c.id)}
                  className="rounded px-1 text-slate-400 hover:text-rose-600"
                  aria-label={t("priority.remove")}
                >
                  <Ico path={icons.x} className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {criteria.length === 0 && <span className="text-xs text-slate-400">{t("priority.empty")}</span>}

          <div className="relative shrink-0">
            <button onClick={() => setAdding((v) => !v)} className="btn !py-1 !text-[11px]">
              <Ico path={icons.plus} /> {t("priority.add")}
            </button>
            {adding && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setAdding(false)} />
                <div className="absolute left-0 z-20 mt-1 w-64 rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  {available.length === 0 && <div className="p-2 text-xs text-slate-400">{t("priority.allAdded")}</div>}
                  {available.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        addCriterion(c.id as CriterionId);
                        setAdding(false);
                      }}
                      className="block w-full rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <div className="font-semibold">{t(`crit.${c.id}`)}</div>
                      <div className="text-[11px] text-slate-500">{lang === "es" ? c.helpEs : c.helpEn}</div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
          {t("priority.results", { n: visible.length })}
        </div>
      </div>
    </div>
  );
}
