import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import { roomApi } from '../../api/roomApi';
import { CURRENCIES } from '../../constants/categories';

export default function CreateRoomModal({ isOpen, onClose, onCreated }) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { currency: 'INR' } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { data } = await roomApi.create(values);
      toast.success('Room created!');
      reset();
      onCreated(data.room);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create room');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a new room">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Room name"
          placeholder="e.g. Flat 302"
          error={errors.name?.message}
          {...register('name', { required: 'Room name is required', minLength: { value: 2, message: 'Too short' } })}
        />
        <Input label="Description (optional)" placeholder="e.g. 3BHK near campus" {...register('description')} />
        <Select label="Currency" {...register('currency')}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </Select>
        <Button type="submit" className="w-full" loading={submitting}>
          Create room
        </Button>
      </form>
    </Modal>
  );
}
