import { useI18n } from "../i18n/I18nProvider";
import { useApp } from "../state/store";
import { PanelShell } from "./PanelShell";

interface Idea {
  n: number;
  es: [string, string];
  en: [string, string];
}

const IDEAS: Idea[] = [
  {
    n: 1,
    es: [
      "Ordena primero por Compatibilidad con España",
      "Con 200 ofertas, el criterio número 1 debe descartar lo imposible: pon «Compat. España» a la izquierda de la barra de prioridades y solo después mira salario. Las bloqueadas se van al final automáticamente.",
    ],
    en: [
      "Sort by Spain compatibility first",
      "With 200 listings the first criterion should discard the impossible: put 'Spain fit' at the left end of the priority bar and only then look at salary. Blocked ones drop to the bottom automatically.",
    ],
  },
  {
    n: 2,
    es: [
      "Activa el solape mínimo de 4 h con EE.UU.",
      "Un remoto de San Francisco con jornada 9–17 PT tiene 0 h de solape con Madrid: es inviable sin turno de madrugada. Con 4 h (franja Este) sí funciona. El filtro está en Compatibilidad.",
    ],
    en: [
      "Turn on a 4 h minimum overlap for the US",
      "A San Francisco role working 9–17 PT overlaps Madrid by 0 h: unworkable unless you do nights. With 4 h (East Coast window) it works. The filter lives under Compatibility.",
    ],
  },
  {
    n: 3,
    es: [
      "El salario bruto no es el salario real",
      "Como autónomo pierdes vacaciones pagadas, baja y prestaciones: resta ~25–35% a la hora para comparar. MantiJob convierte todo a €/año para que la ordenación sea justa.",
    ],
    en: [
      "Gross salary is not real salary",
      "As a contractor you lose paid leave, sick pay and benefits: subtract ~25–35% to compare fairly. MantiJob converts everything to €/year so sorting stays honest.",
    ],
  },
  {
    n: 4,
    es: [
      "EOR si quieres estabilidad, contractor si quieres techo",
      "EOR = contrato local en España (vacaciones, paro, finiquito). Contractor = más dinero bruto pero Hacienda, facturación y riesgo a tu cuenta. Filtra por contrato según el momento de tu vida.",
    ],
    en: [
      "EOR for stability, contractor for ceiling",
      "EOR = a local Spanish contract (leave, severance, unemployment). Contractor = higher gross but you handle tax and invoices. Filter by contract depending on your life stage.",
    ],
  },
  {
    n: 5,
    es: [
      "Combina años + puesto en las palabras clave",
      "Sube «mis años» a 3 y añade chips «Senior Developer» y «Fullstack» con modo «todos»: verás solo lo que encaja con tu perfil real, no con lo que sueñas.",
    ],
    en: [
      "Combine years + role in keywords",
      "Set 'my years' to 3 and add 'Senior Developer' and 'Fullstack' chips in 'all' mode: you only see what matches your actual profile, not your wishlist.",
    ],
  },
  {
    n: 6,
    es: [
      "Usa listas como embudo de candidaturas",
      "Listas ya creadas: USA, España, Junior, Remoto. Guarda ahí las que te interesan y repásalas cada 2-3 días: las ofertas remotas buenas cierran en días, no semanas.",
    ],
    en: [
      "Use lists as an application funnel",
      "Preset lists: USA, Spain, Junior, Remote. Save interesting ones there and review every 2-3 days: good remote roles close in days, not weeks.",
    ],
  },
  {
    n: 7,
    es: [
      "Verifica la cita antes de descartar",
      "El veredicto es automático: ~la mitad de las restricciones de país están implícitas en el texto. Abre «Por qué» y comprueba la frase literal en la oferta original.",
    ],
    en: [
      "Check the quote before discarding",
      "The verdict is automatic: about half of country restrictions are implicit in the text. Open 'Why' and confirm the literal wording on the original listing.",
    ],
  },
  {
    n: 8,
    es: [
      "Búsqueda semanal a mano en HN y LinkedIn",
      "«Búsquedas extras a mano» trae enlaces ya construidos con tu término: Hacker News (Who is hiring), LinkedIn remoto, Indeed por país… Es lo legal cuando no hay API.",
    ],
    en: [
      "Weekly manual pass on HN and LinkedIn",
      "'Manual extra searches' ships links pre-filled with your term: Hacker News (Who is hiring), remote LinkedIn, Indeed per country… That is the legal route when no API exists.",
    ],
  },
  {
    n: 9,
    es: [
      "Investiga la empresa antes de aplicar",
      "Glassdoor, Blind y levels.fysi (salarios de tech) no se pueden automatizar: usa el panel para abrirlos y validar cultura, paga real y estabilidad de la empresa.",
    ],
    en: [
      "Research the company before applying",
      "Glassdoor, Blind and levels.fyi (tech salaries) cannot be automated: use the panel to open them and validate culture, real pay and stability.",
    ],
  },
  {
    n: 10,
    es: [
      "Filtra por horas si el tiempo es tu prioridad",
      "≤35 h o semana de 4 días cambia tu vida más que +10k€. Pocos anuncios lo declaran (lo detectamos cuando dicen «35 horas» o «4 day week»), pero el orden por horas te los pone delante.",
    ],
    en: [
      "Filter by hours if time is the priority",
      "≤35 h or a 4-day week changes your life more than +10k€. Few listings declare it (we catch '35 hours' or '4 day week'), but sorting by hours pushes them to the top.",
    ],
  },
  {
    n: 11,
    es: [
      "Cambia tu huso en Ajustes si no eres de Madrid",
      "El solape se calcula con tu zona IANA real y con horario de verano (los desfases EE.UU.–Europa cambian 2 veces al año).",
    ],
    en: [
      "Set your real timezone in Settings",
      "Overlap is computed with your actual IANA zone and daylight saving (US–Europe offsets shift twice a year).",
    ],
  },
  {
    n: 12,
    es: [
      "Ordena por Antigüedad cuando ya tengas tu lista",
      "Cuando ya sabes qué buscas, pon «Antigüedad» el primero: postular a los 1-2 días multiplica la respuesta frente a ofertas de hace una semana.",
    ],
    en: [
      "Sort by Recency once you know what you want",
      "When your profile is clear, put 'Recency' first: applying within 1-2 days massively beats week-old listings.",
    ],
  },
];

export function IdeasPanel() {
  const { lang } = useI18n();
  const { setPanel, criteria, setPanel: _close } = useApp();
  void _close;

  return (
    <PanelShell title={lang === "es" ? "Ideas para encontrar mejor empleo" : "Ideas to land a better job"} subtitle={lang === "es" ? "Consejos de búsqueda para programadores" : "Search advice for developers"} onClose={() => setPanel(null)} wide>
      <div className="mb-4 rounded-lg bg-brand-50 p-3 text-[11.5px] leading-relaxed text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
        {lang === "es"
          ? `Tienes ${criteria.length} criterios de orden activos en la barra de prioridades: ${criteria.map((c) => c.id).join(" › ")}. Se pueden añadir, quitar y arrastrar.`
          : `You have ${criteria.length} active sort criteria in the priority bar. They can be added, removed and dragged.`}
      </div>

      <ol className="space-y-3">
        {IDEAS.map((idea) => {
          const [title, body] = idea[lang];
          return (
            <li key={idea.n} className="card p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{idea.n}</span>
                <div>
                  <h3 className="text-[13.5px] leading-snug font-bold">{title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">{body}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </PanelShell>
  );
}
