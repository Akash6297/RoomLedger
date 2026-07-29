import clsx from 'clsx';

export default function StatCard({ label, value, icon: Icon, accent = 'brand', sub }) {
  const accents = {
    brand: 'from-brand-500 to-brand-700',
    green: 'from-emerald-500 to-emerald-700',
    amber: 'from-amber-500 to-amber-600',
    rose: 'from-rose-500 to-rose-600',
    slate: 'from-slate-500 to-slate-700',
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{sub}</p>}
        </div>
        {Icon && (
          <div className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl2 bg-gradient-to-br text-white', accents[accent])}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}
