import { useState, useEffect } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { PanelShell, Ico } from "./PanelShell";
import { icons } from "./Header";
import { ROLES, hasFitData } from "../lib/filters";

const COUNTRIES = [
  { id: "ES", es: "España", en: "Spain" },
  { id: "PT", es: "Portugal", en: "Portugal" },
  { id: "FR", es: "Francia", en: "France" },
  { id: "DE", es: "Alemania", en: "Germany" },
  { id: "GB", es: "Reino Unido", en: "United Kingdom" },
  { id: "MX", es: "México", en: "Mexico" },
  { id: "AR", es: "Argentina", en: "Argentina" },
  { id: "CO", es: "Colombia", en: "Colombia" },
];

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function EntryRows({
  items,
  onRemove,
  nameLabel,
  yearsLabel,
}: {
  items: { id: string; name: string; years: number }[];
  onRemove: (id: string) => void;
  nameLabel: string;
  yearsLabel: string;
}) {
  const { t } = useI18n();
  if (!items.length) return <p className="text-[11.5px] text-slate-400">{t("profile.empty")}</p>;
  return (
    <div className="space-y-1.5">
      {items.map((it) => (
        <div key={it.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-800">
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{it.name}</span>
          <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            {it.years} {t("profile.yearsShort")}
          </span>
          <button onClick={() => onRemove(it.id)} className="text-slate-400 hover:text-rose-600" aria-label={t("profile.remove")}>
            <Ico path={icons.x} className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <p className="text-[10.5px] text-slate-400">
        {nameLabel} · {yearsLabel}
      </p>
    </div>
  );
}

export function ProfilePanel() {
  const { t, lang } = useI18n();
  const {
    profile,
    setProfile,
    setPanel,
    applyProfileMode,
    profiles,
    activeProfileId,
    setActiveProfile,
    addProfile,
    duplicateProfile,
    renameProfile,
    deleteProfile,
  } = useApp();

  const [techName, setTechName] = useState("");
  const [techYears, setTechYears] = useState(2);
  const [roleName, setRoleName] = useState("");
  const [roleYears, setRoleYears] = useState(1);
  const [nameDraft, setNameDraft] = useState(profile?.name || "");

  // El nombre editable sigue al perfil activo
  useEffect(() => setNameDraft(profile?.name || ""), [activeProfileId, profile?.name]);

  const activeName = nameDraft.trim() || t("profile.defaultName");

  const addTech = () => {
    const name = techName.trim();
    if (!name) return;
    setProfile({ techs: [...profile.techs, { id: uid(), name, years: techYears }] });
    setTechName("");
  };
  const addRole = () => {
    const name = roleName.trim();
    if (!name) return;
    setProfile({ roles: [...profile.roles, { id: uid(), name, years: roleYears }] });
    setRoleName("");
  };

  const toggleTargetRole = (id: string) =>
    setProfile({
      targetRoles: profile.targetRoles.includes(id) ? profile.targetRoles.filter((x) => x !== id) : [...profile.targetRoles, id],
    });

  return (
    <PanelShell title={t("profile.title")} subtitle={t("profile.subtitle")} onClose={() => setPanel(null)} wide>
      {/* SELECTOR DE PERFILES */}
      <section className="mb-4 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
        <span className="label">{t("profile.myProfiles")}</span>
        <div className="flex flex-wrap gap-1.5">
          {profiles.map((p) => (
            <button
              key={p.id}
              className={`chip max-w-[11rem] truncate ${p.id === activeProfileId ? "chip-on" : ""}`}
              onClick={() => setActiveProfile(p.id)}
              title={t("profile.editingThis")}
            >
              {p.name || t("profile.defaultName")}
              {p.id === activeProfileId && <span className="ml-1 opacity-70">●</span>}
            </button>
          ))}
          <button className="chip" onClick={() => addProfile(t("profile.newProfileName"))}>
            + {t("profile.new")}
          </button>
          <button
            className="chip"
            onClick={() => duplicateProfile(activeProfileId, t("profile.copyName", { n: activeName }))}
            title={t("profile.duplicateHint")}
          >
            ⧉ {t("profile.duplicate")}
          </button>
        </div>

        <div className="mt-2.5 flex gap-1.5">
          <input
            className="input !py-1.5 !text-xs"
            placeholder={t("profile.namePlaceholder")}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={() => renameProfile(activeProfileId, nameDraft.trim())}
            onKeyDown={(e) => {
              if (e.key === "Enter") renameProfile(activeProfileId, nameDraft.trim());
            }}
          />
          <button
            className="btn !text-rose-600 disabled:opacity-40"
            disabled={profiles.length <= 1}
            title={profiles.length <= 1 ? t("profile.deleteLast") : t("profile.deleteConfirm", { n: activeName })}
            onClick={() => {
              if (profiles.length <= 1) return;
              if (window.confirm(t("profile.deleteConfirm", { n: activeName }))) deleteProfile(activeProfileId);
            }}
          >
            {t("profile.delete")}
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{t("profile.multipleHint")}</p>
      </section>

      {/* DÓNDE TRABAJO */}
      <section className="mb-5">
        <span className="label">{t("profile.whereFrom")}</span>
        <div className="flex flex-wrap gap-1.5">
          {COUNTRIES.map((c) => (
            <button
              key={c.id}
              className={`chip ${profile.country === c.id ? "chip-on" : ""}`}
              onClick={() => setProfile({ country: c.id })}
            >
              {c[lang]}
            </button>
          ))}
        </div>
        <label className="mt-2.5 flex cursor-pointer items-start gap-2 rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-2 text-xs font-semibold text-brand-800 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
            checked={profile.remoteFromSpain}
            onChange={(e) => setProfile({ remoteFromSpain: e.target.checked })}
          />
          <span>
            {t("profile.remoteFromSpain")}
            <span className="mt-0.5 block text-[10.5px] font-normal opacity-80">{t("profile.remoteFromSpainHint")}</span>
          </span>
        </label>
      </section>

      {/* AÑOS TOTALES */}
      <section className="mb-5">
        <span className="label">{t("profile.totalYears")}</span>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={30}
            value={profile.yearsTotal}
            onChange={(e) => setProfile({ yearsTotal: Number(e.target.value) })}
            className="w-full accent-brand-600"
          />
          <span className="w-16 shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-center text-xs font-bold dark:bg-slate-800">
            {profile.yearsTotal} {t("profile.yearsShort")}
          </span>
        </div>
      </section>

      {/* TECNOLOGÍAS */}
      <section className="mb-5">
        <span className="label">{t("profile.techs")}</span>
        <div className="flex gap-1.5">
          <input className="input !py-1.5 !text-xs" placeholder={t("profile.techName")} value={techName} onChange={(e) => setTechName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTech()} />
          <input
            type="number"
            min={0}
            max={30}
            className="input !w-20 !py-1.5 !text-xs"
            title={t("profile.techYears")}
            value={techYears}
            onChange={(e) => setTechYears(Number(e.target.value) || 0)}
          />
          <button className="btn btn-primary !px-2.5" onClick={addTech} aria-label={t("profile.add")}>
            <Ico path={icons.plus} className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2">
          <EntryRows items={profile.techs} onRemove={(id) => setProfile({ techs: profile.techs.filter((x) => x.id !== id) })} nameLabel={t("profile.techName")} yearsLabel={t("profile.techYears")} />
        </div>
      </section>

      {/* PUESTOS */}
      <section className="mb-5">
        <span className="label">{t("profile.roles")}</span>
        <div className="flex gap-1.5">
          <input className="input !py-1.5 !text-xs" placeholder={t("profile.roleName")} value={roleName} onChange={(e) => setRoleName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addRole()} />
          <input
            type="number"
            min={0}
            max={30}
            className="input !w-20 !py-1.5 !text-xs"
            title={t("profile.roleYears")}
            value={roleYears}
            onChange={(e) => setRoleYears(Number(e.target.value) || 0)}
          />
          <button className="btn btn-primary !px-2.5" onClick={addRole} aria-label={t("profile.add")}>
            <Ico path={icons.plus} className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2">
          <EntryRows items={profile.roles} onRemove={(id) => setProfile({ roles: profile.roles.filter((x) => x.id !== id) })} nameLabel={t("profile.roleName")} yearsLabel={t("profile.roleYears")} />
        </div>
      </section>

      {/* PERFIL QUE BUSCO */}
      <section className="mb-5">
        <span className="label">{t("profile.targetRoles")}</span>
        <div className="flex flex-wrap gap-1.5">
          {ROLES.map((r) => (
            <button key={r.id} className={`chip ${profile.targetRoles.includes(r.id) ? "chip-on" : ""}`} onClick={() => toggleTargetRole(r.id)}>
              {r[lang]}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">{t("profile.targetRolesHint")}</p>
      </section>

      {/* CTA */}
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="mb-2.5 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
          {hasFitData(profile) ? t("profile.ready") : t("profile.needData")}
        </p>
        <button className="btn btn-primary w-full !py-2.5 !text-sm" onClick={applyProfileMode}>
          {t("profile.bestJobs")}
        </button>
        <p className="mt-2 text-[10.5px] leading-relaxed text-slate-400">{t("profile.bestJobsHint")}</p>
      </section>

      <p className="mt-4 text-[11px] text-slate-400">{t("profile.autosave")}</p>
    </PanelShell>
  );
}
