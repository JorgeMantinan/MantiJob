import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { PanelShell, Ico } from "./PanelShell";
import { icons } from "./Header";

const ZONES = [
  "Europe/Madrid",
  "Europe/Lisbon",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Atlantic/Canary",
  "Africa/Casablanca",
  "America/New_York",
  "America/Los_Angeles",
];

export function SettingsPanel() {
  const { t, lang } = useI18n();
  const { profile, setProfile, setPanel, refetch, filters, patchFilters, sourceInfo: sources } = useApp();

  return (
    <PanelShell title={t("settings.title")} subtitle={t("settings.subtitle")} onClose={() => setPanel(null)} wide>
      {/* Perfil */}
      <section className="mb-6">
        <h3 className="mb-2 text-sm font-bold">{t("settings.profile")}</h3>
        <div className="card space-y-3 p-3">
          <div>
            <span className="label">{t("settings.zone")}</span>
            <select
              className="input !py-1.5 !text-xs"
              value={profile.zone}
              onChange={(e) => {
                setProfile({ zone: e.target.value });
                setTimeout(refetch, 50);
              }}
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-400">{t("settings.zoneHint")}</p>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t("settings.workday")}</span>
            <strong>
              {profile.workStart}:00 – {profile.workEnd}:00 ({t("settings.workdayLocal")})
            </strong>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t("settings.minOverlap")}</span>
            <div className="flex gap-1.5">
              {[0, 2, 4, 6].map((h) => (
                <button
                  key={h}
                  className={`chip !py-1 ${filters.minOverlap === h ? "chip-on" : ""}`}
                  onClick={() => patchFilters({ minOverlap: h })}
                  title={t("settings.minOverlapHint")}
                >
                  {h === 0 ? t("settings.anyHours") : `${h} h`}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">{t("settings.profileNote")}</p>
      </section>

      {/* Fuentes */}
      <section className="mb-6">
        <h3 className="mb-2 text-sm font-bold">{t("settings.sources")}</h3>
        <div className="space-y-2">
          {sources.length === 0 && <p className="text-xs text-slate-400">{t("settings.loading")}</p>}
          {sources.map((s) => (
            <div key={s.key} className="card p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.active ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"}`} />
                  <span className="text-[13px] font-semibold">{s.name}</span>
                  <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">{s.region}</span>
                </div>
                <span className={`text-[11px] font-bold ${s.active ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}`}>
                  {s.active ? t("settings.active") : t("settings.inactive")}
                </span>
              </div>
              {s.howto && (
                <p className="mt-1.5 rounded-md bg-slate-50 px-2 py-1.5 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <strong>{t("settings.toActivate")}:</strong> {s.howto}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Claves */}
      <section className="mb-6">
        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
          <Ico path={icons.key} className="h-4 w-4 text-brand-600" /> {t("settings.keys")}
        </h3>
        <div className="card space-y-2 p-3 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          <p>{t("settings.keysIntro")}</p>
          <ul className="list-inside list-disc space-y-1">
            <li>
              <strong>InfoJobs (España)</strong> — developer.infojobs.net → {t("settings.keysCopy")}
            </li>
            <li>
              <strong>Adzuna (ES/EU/US)</strong> — developer.adzuna.com → {t("settings.keysCopy")}
            </li>
            <li>
              <strong>USAJOBS (gobierno EE.UU.)</strong> — developer.usajobs.gov → {t("settings.keysCopy")}
            </li>
          </ul>
          <code className="block rounded bg-slate-100 p-2 text-[11px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
            cp .env.example .env
            <br />
            npm run dev
          </code>
          <p className="text-[11px] text-slate-400">{t("settings.keysNote")}</p>
        </div>
      </section>

      {/* Legal / scraping */}
      <section>
        <h3 className="mb-2 text-sm font-bold">{t("settings.legalTitle")}</h3>
        <div className="rounded-lg border border-dashed border-slate-300 p-3 text-[11.5px] leading-relaxed text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {t("settings.legalBody")}
        </div>
      </section>
    </PanelShell>
  );
}
