import { useRoom } from '../hooks/useRoom';
import { useFetch } from '../hooks/useFetch';
import { dashboardApi } from '../api/dashboardApi';
import Card from '../components/ui/Card.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import PieChartCard from '../components/charts/PieChartCard.jsx';
import TrendChart from '../components/charts/TrendChart.jsx';
import MemberComparisonChart from '../components/charts/MemberComparisonChart.jsx';

export default function Analytics() {
  const { room, roomId } = useRoom();
  const { data, loading } = useFetch(() => dashboardApi.analytics(roomId), [roomId]);
  const analytics = data?.data;
  const currency = room?.currency || 'INR';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Visual breakdown of your room's spending</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Category Breakdown</h2>
          {loading ? <Skeleton className="h-72 w-full" /> : <PieChartCard data={analytics?.categoryBreakdown} currency={currency} />}
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Member Comparison</h2>
          {loading ? <Skeleton className="h-72 w-full" /> : <MemberComparisonChart data={analytics?.memberComparison} currency={currency} />}
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Monthly Trend</h2>
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <TrendChart
              labels={analytics?.monthlyTrend.map((m) => m.month)}
              values={analytics?.monthlyTrend.map((m) => m.total)}
              currency={currency}
            />
          )}
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Weekly Trend</h2>
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <TrendChart
              labels={analytics?.weeklyTrend.map((w) => w.week)}
              values={analytics?.weeklyTrend.map((w) => w.total)}
              currency={currency}
            />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Expense Timeline</h2>
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <TrendChart
              labels={analytics?.timeline.map((t) => t.date)}
              values={analytics?.timeline.map((t) => t.total)}
              currency={currency}
            />
          )}
        </Card>
      </div>
    </div>
  );
}
