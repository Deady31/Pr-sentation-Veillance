import { COMPARISON_ROWS, type ComparisonVerdict } from '../data/content';

const VERDICT_LABEL: Record<ComparisonVerdict, string> = {
  advantage: 'Notre approche',
  neutral: 'Différent',
  gap: 'À rattraper',
};

const VERDICT_CLASS: Record<ComparisonVerdict, string> = {
  advantage: 'bg-emerald-400/15 text-emerald-700 border-emerald-400/30',
  neutral: 'bg-[#0B1220]/[0.06] text-[#0B1220]/70 border-[#0B1220]/15',
  gap: 'bg-amber-400/15 text-amber-700 border-amber-400/30',
};

export function ComparisonView() {
  const advantages = COMPARISON_ROWS.filter((r) => r.verdict === 'advantage');
  const gaps = COMPARISON_ROWS.filter((r) => r.verdict === 'gap');

  return (
    <section
      aria-labelledby="comparison-title"
      className="relative min-h-screen w-full px-6 lg:px-12 pt-28 pb-24 flex justify-center"
    >
      <div className="w-full max-w-[1120px] space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] text-[#0B1220]/60">COMPARATIF</p>
          <h1
            id="comparison-title"
            className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0B1220] text-balance"
          >
            Veillance face à un radar plafond.
          </h1>
          <p className="text-sm text-[#0B1220]/65">
            Même technologie de départ, deux façons d’en faire un outil de soin. Là où nous
            sommes en retard, nous le disons.
          </p>
        </div>

        <div className="rounded-[24px] border border-[#0B1220]/[0.09] bg-[#0B1220]/[0.03] overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-6 px-6 py-3 text-[11px] font-mono text-[#0B1220]/60 border-b border-[#0B1220]/[0.08]">
            <div className="col-span-2">CRITÈRE</div>
            <div className="col-span-4 text-[#1D4ED8]">VEILLANCE</div>
            <div className="col-span-4">RADAR PLAFOND (CLOUD)</div>
            <div className="col-span-2 text-right">LECTURE</div>
          </div>

          <ul className="divide-y divide-[#0B1220]/[0.07]">
            {COMPARISON_ROWS.map((row) => (
              <li
                key={row.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-2 px-6 py-5 items-start"
              >
                <h2 className="md:col-span-2 text-sm font-semibold text-[#0B1220]">
                  {row.criterion}
                </h2>
                <p className="md:col-span-4 text-sm text-[#0B1220]/85 leading-relaxed">
                  <span className="md:hidden block text-[11px] font-mono text-[#1D4ED8] mb-0.5">
                    VEILLANCE
                  </span>
                  {row.veillance}
                </p>
                <p className="md:col-span-4 text-sm text-[#0B1220]/70 leading-relaxed">
                  <span className="md:hidden block text-[11px] font-mono text-[#0B1220]/60 mb-0.5">
                    RADAR PLAFOND (CLOUD)
                  </span>
                  {row.other}
                </p>
                <div className="md:col-span-2 md:text-right">
                  <span
                    className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${VERDICT_CLASS[row.verdict]}`}
                  >
                    {VERDICT_LABEL[row.verdict]}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[20px] border border-[#0B1220]/[0.09] bg-[#0B1220]/[0.03] p-6 space-y-2">
            <p className="text-xs font-medium text-emerald-700">Ce que nous faisons autrement</p>
            <p className="text-sm text-[#0B1220]/80 leading-relaxed">
              {advantages.map((r) => r.criterion.toLowerCase()).join(' · ')}.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#0B1220]/[0.09] bg-[#0B1220]/[0.03] p-6 space-y-2">
            <p className="text-xs font-medium text-amber-700">Ce qu’il nous reste à prouver</p>
            <p className="text-sm text-[#0B1220]/80 leading-relaxed">
              {gaps.map((r) => r.criterion.toLowerCase()).join(' · ')}.
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[#0B1220]/60 leading-relaxed max-w-3xl">
          Colonne de droite : affirmations d’un fournisseur de radar plafond, relevées sur sa
          page technologie publique le 4 décembre 2026 et non vérifiées de façon indépendante.
          Colonne de gauche : caractéristiques du démonstrateur Veillance, à confirmer par des
          essais.
        </p>
      </div>
    </section>
  );
}
