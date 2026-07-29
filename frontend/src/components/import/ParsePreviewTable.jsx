import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';
import Badge from '../ui/Badge.jsx';

export default function ParsePreviewTable({ expenses, onToggleInclude, currency = 'INR' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="w-10 pb-3"></th>
            <th className="pb-3 pr-4 font-medium">Sender</th>
            <th className="pb-3 pr-4 font-medium">Item</th>
            <th className="pb-3 pr-4 font-medium">Category</th>
            <th className="pb-3 pr-4 font-medium">Date</th>
            <th className="pb-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {expenses.map((e) => (
            <tr key={e.tempId} className={!e.include ? 'opacity-40' : ''}>
              <td className="py-2.5">
                <input
                  type="checkbox"
                  checked={e.include}
                  onChange={() => onToggleInclude(e.tempId)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
              </td>
              <td className="py-2.5 pr-4">
                <div className="flex items-center gap-2">
                  {e.sender}
                  {e.isNewMember && <Badge color="brand">new</Badge>}
                </div>
              </td>
              <td className="py-2.5 pr-4 font-medium text-slate-800 dark:text-slate-100">{e.itemName}</td>
              <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{e.categoryName}</td>
              <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{formatDateTime(e.expenseDate)}</td>
              <td className="py-2.5 text-right font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(e.amount, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
