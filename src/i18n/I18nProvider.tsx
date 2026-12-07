import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { es } from "./es";
import { en } from "./en";
import { storage, type Lang, type Theme } from "../lib/storage";

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  theme: Theme;
  toggleTheme: () => void;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => storage.getLang());
  const [theme, setTheme] = useState<Theme>(() => storage.getTheme());

  useEffect(() => {
    document.documentElement.lang = lang;
    storage.setLang(lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    storage.setTheme(theme);
  }, [theme]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = lang === "es" ? es : en;
      let str = dict[key] ?? es[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
      return str;
    },
    [lang]
  );

  const value = useMemo<I18nCtx>(
    () => ({ lang, setLang: setLangState, t, theme, toggleTheme: () => setTheme((prev) => (prev === "dark" ? "light" : "dark")) }),
    [lang, t, theme]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n fuera del I18nProvider");
  return ctx;
}
