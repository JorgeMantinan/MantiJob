import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nProvider, useI18n } from "./i18n/I18nProvider";
import { AppProvider } from "./state/store";
import App from "./App";
import "./styles/index.css";

/** Puente: AppProvider necesita el idioma/tema que viven en I18nProvider. */
function Bridge({ children }: { children: React.ReactNode }) {
  const { lang, theme } = useI18n();
  return <AppProvider lang={lang} theme={theme}>{children}</AppProvider>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <Bridge>
        <App />
      </Bridge>
    </I18nProvider>
  </StrictMode>
);
