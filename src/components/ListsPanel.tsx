import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { PanelShell, Ico } from "./PanelShell";
import { icons } from "./Header";
import type { Job } from "../lib/types";
import { formatSalary } from "../lib/format";

function SavedJob({ job, onRemove, label }: { job: Job; onRemove: () => void; label?: string }) {
  const { t, lang } = useI18n();
  return (
    <div className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
      <div className="min-w-0 flex-1">
        <a href={job.url || job.applyUrl} target="_blank" rel="noreferrer noopener" className="block truncate text-[13px] font-semibold hover:text-brand-600">
          {job.title}
        </a>
        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
          {job.company} · {job.sourceName} {formatSalary(job.salary, lang) ? `· ${formatSalary(job.salary, lang)}` : ""}
        </div>
        {label && <span className="mt-1 inline-block text-[10px] text-slate-400">{label}</span>}
      </div>
      <button onClick={onRemove} className="btn !px-2 !py-1 shrink-0" title={t("lists.remove")}>
        <Ico path={icons.x} className="h-3 w-3" />
      </button>
    </div>
  );
}

export function ListsPanel() {
  const { t } = useI18n();
  const { favorites, toggleFavorite, lists, createList, deleteList, toggleInList, setPanel } = useApp();
  const [name, setName] = useState("");

  return (
    <PanelShell title={t("lists.title")} subtitle={t("lists.subtitle")} onClose={() => setPanel(null)}>
      {/* Favoritos */}
      <section className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-bold">
            <span className="text-rose-500">★</span> {t("lists.favorites")}{" "}
            <span className="rounded-full bg-slate-100 px-1.5 text-[11px] text-slate-500 dark:bg-slate-800">{favorites.length}</span>
          </h3>
        </div>
        {favorites.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400">{t("lists.favoritesEmpty")}</p>
        ) : (
          <div className="space-y-2">
            {favorites.map((j) => (
              <SavedJob key={j.id} job={j} onRemove={() => toggleFavorite(j)} />
            ))}
          </div>
        )}
      </section>

      {/* Listas */}
      <section>
        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
          <Ico path={icons.folder} className="h-4 w-4 text-brand-600" /> {t("lists.myLists")}
        </h3>

        <div className="mb-3 flex gap-1.5">
          <input
            className="input !py-1.5 !text-xs"
            placeholder={t("lists.newPlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && name.trim()) {
                createList(name.trim());
                setName("");
              }
            }}
          />
          <button
            className="btn btn-primary !py-1.5"
            onClick={() => {
              if (name.trim()) {
                createList(name.trim());
                setName("");
              }
            }}
          >
            <Ico path={icons.plus} className="h-3.5 w-3.5" /> {t("lists.create")}
          </button>
        </div>

        <div className="space-y-3">
          {lists.map((list) => (
            <div key={list.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="truncate text-[13px] font-bold">
                  {list.name} <span className="ml-1 rounded-full bg-brand-50 px-1.5 text-[11px] text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">{list.jobs.length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button className="btn !px-2 !py-0.5 !text-[11px]" onClick={() => deleteList(list.id)} title={t("lists.delete")}>
                    {t("lists.delete")} ✕
                  </button>
                </div>
              </div>

              {list.jobs.length === 0 ? (
                <p className="text-[11.5px] text-slate-400">{t("lists.listEmpty")}</p>
              ) : (
                <div className="space-y-2">
                  {list.jobs.map((j) => (
                    <SavedJob key={j.id} job={j} onRemove={() => toggleInList(list.id, j)} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <p className="mt-5 rounded-lg bg-slate-50 p-3 text-[11.5px] leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">{t("lists.note")}</p>
    </PanelShell>
  );
}
