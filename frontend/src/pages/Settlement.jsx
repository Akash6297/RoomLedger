import { useState } from 'react';
import { useRoom } from '../hooks/useRoom';
import { useFetch } from '../hooks/useFetch';
import { dashboardApi } from '../api/dashboardApi';
import Input from '../components/ui/Input.jsx';
import Card from '../components/ui/Card.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import SettlementSummary from '../components/settlement/SettlementSummary.jsx';

export default function Settlement() {
  const { room, roomId } = useRoom();
  const [month, setMonth] = useState('');
  const { data, loading } = useFetch(() => dashboardApi.settlement(roomId, month ? { month } : {}), [roomId, month]);
  const currency = room?.currency || 'INR';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settlement</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Who owes whom — settled in one click</p>
        </div>
        <div className="w-44">
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} placeholder="All time" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Card>
            <Skeleton className="h-24 w-full" />
          </Card>
          <Card>
            <Skeleton className="h-40 w-full" />
          </Card>
        </div>
      ) : (
        data?.data && <SettlementSummary settlement={data.data} currency={currency} />
      )}
    </div>
  );
}
