import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";

function Icon({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

export const icons = {
  search: "M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z",
  sun: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.36 6.36l-.7-.7M6.34 6.34l-.7-.7m12.72 0l-.7.7M6.34 17.66l-.7.7M16 12a4 4 0 11-8 0 4 4 0 018 0z",
  moon: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z",
  folder: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z",
  sliders: "M4 6h16M4 12h16M4 18h16M9 6v0M15 12v0M7 18v0",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18",
  lightbulb: "M9 18h6M10 21h4M12 3a6 6 0 00-3 11v2h6v-2a6 6 0 00-3-11z",
  key: "M14 10l4 4m-6-2l3-3M9.5 14.5L4 20v-3l2-2h2l1.5-1.5",
  external: "M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  arrowUp: "M12 19V5m0 0l-6 6m6-6l6 6",
  arrowDown: "M12 5v14m0 0l6-6m-6 6l-6-6",
  grip: "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01",
  clock: "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-3.3 3.6-6 8-6s8 2.7 8 6",
  coins: "M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5",
};

export function Header() {
  const { t, lang, setLang, theme, toggleTheme } = useI18n();
  const { searchInput, setSearchInput, applySearch, setPanel, panel, favorites, lists } = useApp();
  const [openLang, setOpenLang] = useState(false);

  const savedCount = favorites.length + lists.reduce((n, l) => n + l.jobs.length, 0);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-2.5">
        {/* Logo */}
        <a href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white shadow-sm">
            <Icon path={icons.folder} className="h-4.5 w-4.5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            <span className="text-slate-900 dark:text-white">Manti</span>
            <span className="text-brand-600 dark:text-brand-400">Job</span>
          </span>
        </a>

        {/* Buscador */}
        <form
          className="relative min-w-0 flex-1 max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            applySearch();
          }}
        >
          <Icon path={icons.search} className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("header.searchPlaceholder")}
            className="input !py-2 !pr-16 !pl-9"
            aria-label={t("header.searchPlaceholder")}
          />
          <button type="submit" className="btn btn-primary absolute top-1/2 right-1.5 !py-1.5 -translate-y-1/2">
            {t("header.search")}
          </button>
        </form>

        {/* Acciones */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => setPanel("profile")}
            className={`btn ${panel === "profile" ? "chip-on" : ""}`}
            title={t("profile.title")}
          >
            <Icon path={icons.user} />
            <span className="hidden md:inline">{t("profile.title")}</span>
          </button>

          <button
            onClick={() => setPanel("lists")}
            className={`btn ${panel === "lists" ? "chip-on" : ""}`}
            title={t("lists.title")}
          >
            <Icon path={icons.star} />
            <span className="hidden sm:inline">{t("lists.title")}</span>
            {savedCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[10px] text-white">{savedCount}</span>}
          </button>

          {/* Botón poco visible: búsquedas extra a mano */}
          <button
            onClick={() => setPanel("manual")}
            className={`btn border-dashed !border-slate-300 !bg-transparent text-slate-500 hover:!bg-slate-100 dark:!border-slate-700 dark:text-slate-400 dark:hover:!bg-slate-900 ${panel === "manual" ? "!bg-slate-100 dark:!bg-slate-900" : ""}`}
            title={t("manual.title")}
          >
            <Icon path={icons.globe} />
            <span className="hidden lg:inline">{t("manual.trigger")}</span>
          </button>

          <button onClick={() => setPanel("ideas")} className={`btn ${panel === "ideas" ? "chip-on" : ""}`} title={t("ideas.title")}>
            <Icon path={icons.lightbulb} />
          </button>

          <button onClick={() => setPanel("settings")} className={`btn ${panel === "settings" ? "chip-on" : ""}`} title={t("settings.title")}>
            <Icon path={icons.sliders} />
          </button>

          {/* Idioma */}
          <div className="relative">
            <button className="btn !px-2 font-bold" onClick={() => setOpenLang((v) => !v)} aria-label="Idioma">
              {lang.toUpperCase()}
            </button>
            {openLang && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpenLang(false)} />
                <div className="absolute right-0 z-20 mt-1 w-32 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  {(["es", "en"] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        setLang(l);
                        setOpenLang(false);
                      }}
                      className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${lang === l ? "font-bold text-brand-600" : ""}`}
                    >
                      {l === "es" ? "Español" : "English"}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button onClick={toggleTheme} className="btn !px-2" aria-label={t("header.theme")}>
            <Icon path={theme === "dark" ? icons.sun : icons.moon} />
          </button>
        </div>
      </div>
    </header>
  );
}
