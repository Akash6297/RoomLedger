import { getCategoryIcon } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatCurrency';

export default function TopCategories({ categories, currency = 'INR' }) {
  if (!categories || categories.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-400">No category data yet</p>;
  }

  const max = Math.max(...categories.map((c) => c.total), 1);

  return (
    <div className="space-y-4">
      {categories.map((c) => {
        const Icon = getCategoryIcon(c.icon);
        const pct = Math.round((c.total / max) * 100);
        return (
          <div key={c.category || 'other'}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                <Icon size={14} className="text-brand-500" />
                {c.category || 'Other'}
              </span>
              <span className="text-slate-500 dark:text-slate-400">{formatCurrency(c.total, currency)}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
