import type { ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { icons } from "./Header";

export function Ico({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

export function PanelShell({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
  full = false,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  /** Modo casi-pantalla completa: margen pequeño en los cuatro ejes. */
  full?: boolean;
}) {
  const { t } = useI18n();

  const header = (
    <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
      <div className="min-w-0">
        <h2 className="text-base font-bold">{title}</h2>
        {subtitle && <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      <button onClick={onClose} className="btn !px-2" aria-label={t("panel.close")}>
        <Ico path={icons.x} className="h-4 w-4" />
      </button>
    </div>
  );

  if (full) {
    return (
      <>
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-[1px]" onClick={onClose} />
        <div className="fixed inset-2 z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950 sm:inset-4">
          {header}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">{children}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div
        className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950 sm:w-full ${
          wide ? "sm:max-w-2xl" : "sm:max-w-md"
        }`}
      >
        {header}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </>
  );
}
