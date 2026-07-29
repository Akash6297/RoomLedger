import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { formatCurrency } from '../../utils/formatCurrency';
import Card from '../ui/Card.jsx';

export default function SettlementSummary({ settlement, currency = 'INR' }) {
  const { totalExpense, memberCount, fairShare, balances, transfers } = settlement;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Total Spent</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalExpense, currency)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Members</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{memberCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Fair Share Each</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(fairShare, currency)}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Balances</h2>
        <div className="space-y-3">
          {balances.map((b) => (
            <div key={b.memberId} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{b.name}</p>
                <p className="text-xs text-slate-400">Paid {formatCurrency(b.paid, currency)}</p>
              </div>
              <p className={`text-sm font-bold ${b.balance >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {b.balance >= 0 ? '+' : ''}
                {formatCurrency(b.balance, currency)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Suggested Settlement</h2>
        {transfers.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-emerald-600">
            <FiCheckCircle /> Everyone is settled up!
          </div>
        ) : (
          <div className="space-y-3">
            {transfers.map((t, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gradient-to-r from-brand-50 to-transparent px-4 py-3 dark:from-brand-950/40"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                  <span>{t.from}</span>
                  <FiArrowRight className="text-brand-500" />
                  <span>{t.to}</span>
                </div>
                <span className="font-bold text-brand-700 dark:text-brand-300">{formatCurrency(t.amount, currency)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
