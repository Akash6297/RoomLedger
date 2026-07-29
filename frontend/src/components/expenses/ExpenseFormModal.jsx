import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import { expenseApi } from '../../api/expenseApi';
import { useRoom } from '../../hooks/useRoom';

export default function ExpenseFormModal({ isOpen, onClose, onSaved, expense, categories }) {
  const { roomId, members } = useRoom();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!expense;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (isOpen) {
      reset({
        itemName: expense?.item_name || '',
        amount: expense?.amount || '',
        payerMemberId: expense?.payer_member_id || members[0]?.id || '',
        categoryId: expense?.category_id || '',
        expenseDate: expense ? expense.expense_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      });
    }
  }, [isOpen, expense, members, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    const payload = {
      itemName: values.itemName,
      amount: parseFloat(values.amount),
      payerMemberId: parseInt(values.payerMemberId, 10),
      categoryId: values.categoryId ? parseInt(values.categoryId, 10) : null,
      expenseDate: new Date(values.expenseDate).toISOString(),
    };

    try {
      if (isEdit) {
        await expenseApi.update(roomId, expense.id, payload);
        toast.success('Expense updated');
      } else {
        await expenseApi.create(roomId, payload);
        toast.success('Expense added');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save expense');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit expense' : 'Add expense'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Item name"
          placeholder="e.g. Rice"
          error={errors.itemName?.message}
          {...register('itemName', { required: 'Item name is required' })}
        />
        <Input
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be greater than 0' } })}
        />
        <Select label="Paid by" error={errors.payerMemberId?.message} {...register('payerMemberId', { required: true })}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.display_name}
            </option>
          ))}
        </Select>
        <Select label="Category" {...register('categoryId')}>
          <option value="">Auto-detect</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input label="Date" type="date" error={errors.expenseDate?.message} {...register('expenseDate', { required: true })} />
        <Button type="submit" className="w-full" loading={submitting}>
          {isEdit ? 'Save changes' : 'Add expense'}
        </Button>
      </form>
    </Modal>
  );
}
