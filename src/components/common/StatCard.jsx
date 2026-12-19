/**
 * Consistent executive KPI stat card with subtle elevation and role-colored icon well.
 * Shared across the Pplus Architectural Design & Build suite.
 */
export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'neutral'
}) {
  const toneMap = {
    neutral: {
      iconBox: 'bg-stone-100 text-zinc-800 border-stone-200/80',
      valueText: 'text-zinc-900'
    },
    amber: {
      iconBox: 'bg-amber-50 text-amber-700 border-amber-200/80',
      valueText: 'text-amber-700'
    },
    emerald: {
      iconBox: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      valueText: 'text-emerald-700'
    },
    rose: {
      iconBox: 'bg-rose-50 text-rose-700 border-rose-200/80',
      valueText: 'text-rose-700'
    },
    sky: {
      iconBox: 'bg-sky-50 text-sky-700 border-sky-200/80',
      valueText: 'text-sky-700'
    }
  };

  const styles = toneMap[tone] || toneMap.neutral;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md hover:border-stone-300/90 transition-all duration-200 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
          {label}
        </span>
        <p
          className={`text-lg xl:text-xl font-extrabold mt-1 tabular-nums tracking-tight whitespace-nowrap ${styles.valueText}`}
        >
          {value}
        </p>
        {subtext && (
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{subtext}</p>
        )}
      </div>
      {Icon && (
        <div
          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBox}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
