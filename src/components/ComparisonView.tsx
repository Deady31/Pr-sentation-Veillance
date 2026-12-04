import { Check, Clock, Minus, X } from 'lucide-react';
import {
  COMPARISON_GROUPS,
  type CheckState,
  type ComparisonItem,
} from '../data/content';

const STATE_META: Record<CheckState, { label: string; className: string; Icon: typeof Check }> = {
  yes: { label: 'Oui', className: 'bg-emerald-100 text-emerald-700', Icon: Check },
  no: { label: 'Non', className: 'bg-red-100 text-red-700', Icon: X },
  unknown: { label: 'Non documenté', className: 'bg-[#0B1220]/[0.06] text-[#0B1220]/50', Icon: Minus },
  todo: { label: 'À construire', className: 'bg-amber-100 text-amber-700', Icon: Clock },
};

function Mark({ state }: { state: CheckState }) {
  const { label, className, Icon } = STATE_META[state];
  return (
    <span
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${className}`}
    >
      <Icon className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function ComparisonView() {
  const all: ComparisonItem[] = COMPARISON_GROUPS.flatMap((g) => g.items);
  const onlyUs = all.filter((i) => i.veillance === 'yes' && i.other !== 'yes');
  const onlyThem = all.filter((i) => i.other === 'yes' && i.veillance !== 'yes');

  return (
    <section
      aria-labelledby="comparison-title"
      className="relative min-h-screen w-full px-6 lg:px-12 pt-28 pb-24 flex justify-center"
    >
      <div className="w-full max-w-[1120px] space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] text-[#0B1220]/60">CAHIER DES CHARGES</p>
          <h1
            id="comparison-title"
            className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0B1220] text-balance"
          >
            Ce que nous cochons. Ce que la concurrence ne montre pas.
          </h1>
          <p className="text-sm text-[#0B1220]/65">
            Les critères viennent de notre cahier des charges. Là où nous n’avons pas encore la
            case, nous le disons.
          </p>
        </div>

        <div className="rounded-[24px] border border-[#0B1220]/[0.1] bg-white overflow-hidden shadow-[0_20px_60px_-30px_rgba(11,18,32,0.25)]">
          {/* En-tête de tableau agrandi */}
          <div className="grid grid-cols-[minmax(0,1fr)_88px_88px] sm:grid-cols-[minmax(0,1fr)_170px_170px] items-end gap-2 sm:gap-4 px-4 sm:px-6 py-5 border-b border-[#0B1220]/[0.1] bg-[#0B1220]/[0.03]">
            <div className="text-[11px] font-mono text-[#0B1220]/60">CRITÈRE</div>
            <div className="text-center text-[11px] sm:text-2xl font-semibold tracking-tight text-[#1D4ED8]">
              VEILLANCE
            </div>
            <div className="text-center text-[11px] sm:text-2xl font-semibold tracking-tight text-[#0B1220]">
              CONCURRENCE
            </div>
          </div>

          {COMPARISON_GROUPS.map((group) => (
            <div key={group.id}>
              <h2 className="px-4 sm:px-6 py-2.5 text-[11px] font-mono tracking-wide text-[#0B1220]/70 bg-[#0B1220]/[0.04] border-b border-[#0B1220]/[0.08]">
                {group.label.toUpperCase()}
              </h2>
              <ul className="divide-y divide-[#0B1220]/[0.07]">
                {group.items.map((item) => (
                  <li
                    key={item.id}
                    className="grid grid-cols-[minmax(0,1fr)_88px_88px] sm:grid-cols-[minmax(0,1fr)_170px_170px] items-center gap-2 sm:gap-4 px-4 sm:px-6 py-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B1220]">{item.criterion}</p>
                      {item.note && (
                        <p className="mt-0.5 text-xs text-[#0B1220]/60 leading-relaxed">{item.note}</p>
                      )}
                    </div>
                    <div className="flex justify-center">
                      <Mark state={item.veillance} />
                    </div>
                    <div className="flex justify-center">
                      <Mark state={item.other} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 sm:px-6 py-4 border-t border-[#0B1220]/[0.1] bg-[#0B1220]/[0.03] text-xs text-[#0B1220]/70">
            {(Object.keys(STATE_META) as CheckState[]).map((k) => (
              <span key={k} className="inline-flex items-center gap-2">
                <Mark state={k} />
                {STATE_META[k].label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[20px] border border-[#0B1220]/[0.1] bg-white p-6 space-y-3">
            <p className="text-sm font-semibold text-emerald-700">
              Cochés chez nous, pas montrés par la concurrence ({onlyUs.length})
            </p>
            <ul className="text-sm text-[#0B1220]/75 leading-relaxed space-y-1.5 list-disc pl-5">
              {onlyUs.map((i) => (
                <li key={i.id}>{i.criterion}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-[#0B1220]/[0.1] bg-white p-6 space-y-3">
            <p className="text-sm font-semibold text-amber-700">
              Cochés chez eux, pas encore chez nous ({onlyThem.length})
            </p>
            <ul className="text-sm text-[#0B1220]/75 leading-relaxed space-y-1.5 list-disc pl-5">
              {onlyThem.map((i) => (
                <li key={i.id}>{i.criterion}</li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-[11px] text-[#0B1220]/55 leading-relaxed max-w-3xl">
          « Non documenté » veut dire que la page publique de la concurrence, consultée le
          4 décembre 2026, ne mentionne pas le point : il peut exister sans être cité. Leurs
          affirmations n’ont pas été vérifiées de façon indépendante. Nos cases décrivent le
          démonstrateur Veillance et restent à confirmer par des essais.
        </p>
      </div>
    </section>
  );
}
