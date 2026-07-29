import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { getCategoryIcon } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import EmptyState from '../ui/EmptyState.jsx';
import { FiInbox } from 'react-icons/fi';

export default function ExpenseTable({ expenses, currency = 'INR', onEdit, onDelete, editable = false }) {
  if (!expenses || expenses.length === 0) {
    return <EmptyState icon={FiInbox} title="No expenses yet" description="Add an expense manually or import your WhatsApp chat." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="pb-3 pr-4 font-medium">Item</th>
            <th className="pb-3 pr-4 font-medium">Payer</th>
            <th className="pb-3 pr-4 font-medium">Category</th>
            <th className="pb-3 pr-4 font-medium">Date</th>
            <th className="pb-3 pr-4 text-right font-medium">Amount</th>
            {editable && <th className="pb-3 pl-4 text-right font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {expenses.map((e) => {
            const Icon = getCategoryIcon(e.category_icon);
            return (
              <tr key={e.id} className="group">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
                      <Icon size={14} />
                    </div>
                    <span className="font-medium text-slate-800 dark:text-slate-100">{e.item_name}</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{e.payer_name}</td>
                <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{e.category_name || 'Other'}</td>
                <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{formatDate(e.expense_date)}</td>
                <td className="py-3 pr-4 text-right font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(e.amount, currency)}</td>
                {editable && (
                  <td className="py-3 pl-4">
                    <div className="flex justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        onClick={() => onEdit?.(e)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => onDelete?.(e)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
