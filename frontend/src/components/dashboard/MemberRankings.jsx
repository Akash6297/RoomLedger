import { formatCurrency } from '../../utils/formatCurrency';

const MEDAL_COLORS = ['bg-amber-400', 'bg-slate-300', 'bg-amber-700'];

export default function MemberRankings({ members, currency = 'INR' }) {
  if (!members || members.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-400">No members yet</p>;
  }

  return (
    <div className="space-y-3">
      {members.map((m, i) => (
        <div key={m.member_id} className="flex items-center gap-3">
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
              MEDAL_COLORS[i] || 'bg-slate-200 text-slate-600 dark:bg-slate-700'
            }`}
          >
            {i + 1}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{m.name}</p>
            <p className="text-xs text-slate-400">{m.count} expenses</p>
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(m.total, currency)}</p>
        </div>
      ))}
    </div>
  );
}
