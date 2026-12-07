import { useState } from "react";
import { Header } from "./components/Header";
import { PriorityBar } from "./components/PriorityBar";
import { FilterPanel } from "./components/FilterPanel";
import { JobList } from "./components/JobList";
import { ListsPanel } from "./components/ListsPanel";
import { ManualSearches } from "./components/ManualSearches";
import { SettingsPanel } from "./components/SettingsPanel";
import { IdeasPanel } from "./components/IdeasPanel";
import { ProfilePanel } from "./components/ProfilePanel";
import { useApp } from "./state/store";
import { useI18n } from "./i18n/I18nProvider";

function Footer() {
  const { t } = useI18n();
  const { sourceInfo, setPanel } = useApp();
  const active = sourceInfo.filter((s) => s.active);
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-5 text-[11.5px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 lg:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2">
        <p>
          <strong className="text-slate-700 dark:text-slate-200">{t("footer.sources")}:</strong>{" "}
          {active.map((s, i) => (
            <span key={s.key}>
              {i > 0 && " · "}
              {s.name}
            </span>
          ))}
          {active.length === 0 && "—"}
        </p>
        <p className="text-slate-400 dark:text-slate-500">{t("footer.legal")}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button className="text-brand-600 hover:underline" onClick={() => setPanel("manual")}>
            {t("manual.trigger")} →
          </button>
          <button className="text-brand-600 hover:underline" onClick={() => setPanel("settings")}>
            {t("settings.title")} →
          </button>
          <span className="ml-auto">MantiJob · {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const { panel } = useApp();
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <PriorityBar />
      <div className="flex min-h-0 flex-1">
        <FilterPanel open={filtersOpen} onClose={() => setFiltersOpen(false)} />
        <JobList onOpenFilters={() => setFiltersOpen(true)} />
      </div>
      <Footer />

      {panel === "lists" && <ListsPanel />}
      {panel === "manual" && <ManualSearches />}
      {panel === "settings" && <SettingsPanel />}
      {panel === "ideas" && <IdeasPanel />}
      {panel === "profile" && <ProfilePanel />}
    </div>
  );
}
