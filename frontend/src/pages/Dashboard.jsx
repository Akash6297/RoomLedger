import { Link } from 'react-router-dom';
import { FiDollarSign, FiCalendar, FiTrendingUp, FiAward, FiUpload, FiArrowRight } from 'react-icons/fi';
import { useFetch } from '../hooks/useFetch';
import { useRoom } from '../hooks/useRoom';
import { dashboardApi } from '../api/dashboardApi';
import StatCard from '../components/dashboard/StatCard.jsx';
import { SkeletonCard, SkeletonRow } from '../components/ui/Skeleton.jsx';
import ExpenseTable from '../components/dashboard/ExpenseTable.jsx';
import TopCategories from '../components/dashboard/TopCategories.jsx';
import MemberRankings from '../components/dashboard/MemberRankings.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { formatCurrency } from '../utils/formatCurrency';

export default function Dashboard() {
  const { room, roomId } = useRoom();
  const { data, loading } = useFetch(() => dashboardApi.stats(roomId), [roomId]);
  const stats = data?.data;
  const currency = room?.currency || 'INR';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Overview of your room's expenses</p>
        </div>
        <Link to={`/rooms/${roomId}/import`}>
          <Button icon={FiUpload}>Import Chat</Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="This Month" value={formatCurrency(stats?.monthlyExpense, currency)} icon={FiCalendar} accent="brand" />
          <StatCard label="Today" value={formatCurrency(stats?.todayExpense, currency)} icon={FiDollarSign} accent="green" />
          <StatCard label="This Week" value={formatCurrency(stats?.weeklyExpense, currency)} icon={FiTrendingUp} accent="amber" />
          <StatCard label="Avg Daily Spend" value={formatCurrency(stats?.avgDailySpending, currency)} icon={FiAward} accent="rose" />
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Total Expense</p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats?.totalExpense, currency)}</p>
            <p className="mt-0.5 text-xs text-slate-400">{stats?.totalCount} transactions</p>
          </Card>
          <Card>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Highest Expense</p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
              {stats?.highest ? formatCurrency(stats.highest.amount, currency) : '—'}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">{stats?.highest?.item_name || 'No expenses yet'}</p>
          </Card>
          <Card>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Most Purchased</p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">{stats?.mostPurchasedItem?.item_name || '—'}</p>
            <p className="mt-0.5 text-xs text-slate-400">{stats?.mostPurchasedItem ? `Bought ${stats.mostPurchasedItem.count} times` : ''}</p>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recent Expenses</h2>
            <Link to={`/rooms/${roomId}/expenses`} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              View all <FiArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonRow key={i} />
              ))}
            </div>
          ) : (
            <ExpenseTable expenses={stats?.recentExpenses} currency={currency} />
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Top Categories</h2>
            {loading ? <SkeletonRow /> : <TopCategories categories={stats?.topCategories} currency={currency} />}
          </Card>
          <Card>
            <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Member Rankings</h2>
            {loading ? <SkeletonRow /> : <MemberRankings members={stats?.memberRankings} currency={currency} />}
          </Card>
        </div>
      </div>
    </div>
  );
}
