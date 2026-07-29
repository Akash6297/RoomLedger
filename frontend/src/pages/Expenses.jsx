import { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FiPlus } from 'react-icons/fi';
import { useRoom } from '../hooks/useRoom';
import { expenseApi } from '../api/expenseApi';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { SkeletonRow } from '../components/ui/Skeleton.jsx';
import ExpenseTable from '../components/dashboard/ExpenseTable.jsx';
import ExpenseFilters from '../components/expenses/ExpenseFilters.jsx';
import ExpenseFormModal from '../components/expenses/ExpenseFormModal.jsx';
import Modal from '../components/ui/Modal.jsx';

export default function Expenses() {
  const { room, roomId, members } = useRoom();
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const currency = room?.currency || 'INR';

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await expenseApi.list(roomId, cleanFilters);
      setExpenses(data.expenses);
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [roomId, filters]);

  useEffect(() => {
    expenseApi.categories(roomId).then(({ data }) => setCategories(data.categories));
  }, [roomId]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleDelete = async () => {
    try {
      await expenseApi.remove(roomId, deleteTarget.id);
      toast.success('Expense deleted');
      setDeleteTarget(null);
      loadExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete expense');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Expenses</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{expenses.length} expenses found</p>
        </div>
        <Button
          icon={FiPlus}
          onClick={() => {
            setEditingExpense(null);
            setFormOpen(true);
          }}
        >
          Add expense
        </Button>
      </div>

      <Card>
        <ExpenseFilters filters={filters} onChange={setFilters} categories={categories} members={members} />
      </Card>

      <Card>
        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        ) : (
          <ExpenseTable
            expenses={expenses}
            currency={currency}
            editable
            onEdit={(e) => {
              setEditingExpense(e);
              setFormOpen(true);
            }}
            onDelete={(e) => setDeleteTarget(e)}
          />
        )}
      </Card>

      <ExpenseFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={loadExpenses}
        expense={editingExpense}
        categories={categories}
      />

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete expense?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently remove <span className="font-semibold">{deleteTarget?.item_name}</span> from your expense history.
        </p>
      </Modal>
    </div>
  );
}
