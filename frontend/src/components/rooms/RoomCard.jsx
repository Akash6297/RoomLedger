import { Link } from 'react-router-dom';
import { FiUsers, FiArrowRight } from 'react-icons/fi';
import { formatCurrency } from '../../utils/formatCurrency';

export default function RoomCard({ room }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className="card group flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <div>
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl2 bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold text-white">
            {room.name.charAt(0).toUpperCase()}
          </div>
          <FiArrowRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-500" />
        </div>
        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">{room.name}</h3>
        {room.description && <p className="mt-0.5 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">{room.description}</p>}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <FiUsers size={14} />
          {room.member_count} members
        </div>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(room.total_expense, room.currency)}</span>
      </div>
    </Link>
  );
}
