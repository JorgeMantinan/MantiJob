import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { PanelShell, Ico } from "./PanelShell";
import { icons } from "./Header";
import { parseSearchQuery } from "../lib/query";
import { REGIONS } from "../lib/filters";
import type { ManualCategory, ManualItem } from "../lib/types";

/** Región detectada en la consulta -> categoría de enlaces que corresponde. */
const REGION_CATEGORY: Record<string, string> = { us: "usa", es: "espana", eu: "europa" };

function ItemCard({ item, q, location, openLabel }: { item: ManualItem; q: string; location: string; openLabel: string }) {
  const { lang } = useI18n();
  const url = useMemo(
    () =>
      item.url
        .replace(/\{q\}/g, encodeURIComponent(q))
        .replace(/\{location\}/g, encodeURIComponent(location)),
    [item.url, q, location]
  );
  return (
    <div className="card flex h-full flex-col p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold">{item.name}</div>
          {item.note && <p className="mt-0.5 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">{item.note[lang]}</p>}
        </div>
        <a href={url} target="_blank" rel="noreferrer noopener" className="btn shrink-0 !py-1">
          {openLabel} <Ico path={icons.external} className="h-3 w-3" />
        </a>
      </div>
      <code className="mt-2 block truncate rounded bg-slate-100 px-2 py-1 text-[10.5px] text-slate-500 dark:bg-slate-900 dark:text-slate-500" title={url}>
        {url}
      </code>
    </div>
  );
}

export function ManualSearches() {
  const { t, lang } = useI18n();
  const { setPanel, search, manual: categories, manualLoading: loading } = useApp();
  const [localQ, setLocalQ] = useState(search);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => setLocalQ(search), [search]);

  const parsed = useMemo(() => parseSearchQuery(localQ), [localQ]);
  const q = parsed.keywords || localQ.trim() || t("manual.defaultQuery");

  const activeRegion = parsed.region && REGION_CATEGORY[parsed.region] ? REGION_CATEGORY[parsed.region] : null;
  const visibleCats = activeRegion && !showAll ? categories.filter((c) => c.id === activeRegion) : categories;
  const regionLabel = parsed.region ? (REGIONS.find((r) => r.id === parsed.region)?.[lang] ?? "") : "";

  const chips: { key: string; label: string }[] = [];
  if (parsed.keywords) chips.push({ key: "kw", label: `🔍 ${parsed.keywords}` });
  if (parsed.role) chips.push({ key: "role", label: `⚙ ${t("manual.chipRole")}: ${parsed.role}` });
  if (parsed.level) chips.push({ key: "level", label: `📈 ${t("manual.chipLevel")}: ${parsed.level}` });
  if (parsed.years !== null) chips.push({ key: "years", label: `📅 ${parsed.years} ${t("manual.chipYears")}` });
  if (parsed.region) chips.push({ key: "region", label: `🌍 ${regionLabel}` });
  if (parsed.remote) chips.push({ key: "remote", label: `🏠 ${t("manual.chipRemote")}` });

  return (
    <PanelShell title={t("manual.title")} subtitle={t("manual.subtitle")} onClose={() => setPanel(null)} full>
      {/* Escritura de la búsqueda + lo que se ha entendido */}
      <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-slate-200 bg-white/95 px-4 pb-3 backdrop-blur sm:-mx-6 sm:px-6 dark:border-slate-800 dark:bg-slate-950/95">
        <label className="label" htmlFor="manual-query">
          {t("manual.queryLabel")}
        </label>
        <div className="flex gap-2">
          <input
            id="manual-query"
            className="input"
            value={localQ}
            onChange={(e) => setLocalQ(e.target.value)}
            placeholder={t("manual.queryPlaceholder")}
          />
          {localQ !== search && (
            <button className="btn shrink-0" onClick={() => setLocalQ(search)}>
              ⟲ {t("manual.useMainSearch")}
            </button>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">{t("manual.parsed")}:</span>
          {chips.length === 0 && <span className="text-[11px] text-slate-400">{t("manual.parsedNothing")}</span>}
          {chips.map((c) => (
            <span key={c.key} className="chip !py-1 !text-[11px]">
              {c.label}
            </span>
          ))}
        </div>

        {parsed.years !== null && <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">⚠ {t("manual.yearsNote", { n: parsed.years })}</p>}
        {activeRegion && !showAll && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              {t("manual.regionFilter", { region: regionLabel })}
            </span>
            <button className="btn !py-0.5 !text-[10px]" onClick={() => setShowAll(true)}>
              {t("manual.showAll")}
            </button>
          </div>
        )}
        {activeRegion && showAll && (
          <button className="mt-1.5 btn !py-0.5 !text-[10px]" onClick={() => setShowAll(false)}>
            ↩ {t("manual.hideOthers")}
          </button>
        )}
      </div>

      <div className="mb-4 rounded-lg border border-dashed border-slate-300 p-3 text-[11.5px] leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-400">
        <strong>{t("manual.whyTitle")}</strong> {t("manual.whyBody")}
      </div>

      <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[11.5px] leading-relaxed text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        <strong>{t("manual.residencyTitle")}</strong> {t("manual.residencyNote")}
      </div>

      {loading && <p className="text-xs text-slate-400">{t("manual.loading")}</p>}

      {/* Categorías con tarjetas en 3 columnas (PC) / 1 columna (móvil) */}
      <div className="space-y-8">
        {visibleCats.map((cat) => (
          <section key={cat.id}>
            <div className="mb-2.5 flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300">
                <Ico path={icons.globe} className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-bold">{cat.label[lang]}</h3>
              <span className="text-[11px] text-slate-400">{cat.items.length}</span>
              <span className="truncate text-[11px] text-slate-400">· {t("manual.locationLabel")}: {cat.location || "—"}</span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {cat.items.map((item) => (
                <ItemCard key={item.id} item={item} q={q} location={cat.location || ""} openLabel={t("manual.open")} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-6 rounded-lg bg-slate-50 p-3 text-[11.5px] leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        <strong>{t("manual.legalTitle")}</strong> {t("manual.legalBody")}
      </div>
    </PanelShell>
  );
}
