import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { roomApi } from '../../api/roomApi';

export default function JoinRoomModal({ isOpen, onClose, onJoined }) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { data } = await roomApi.join(values.inviteCode.trim().toUpperCase());
      toast.success(`Joined ${data.room.name}!`);
      reset();
      onJoined(data.room);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not join room');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Join a room">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Invite code"
          placeholder="e.g. A933A3F2"
          className="uppercase tracking-widest"
          error={errors.inviteCode?.message}
          {...register('inviteCode', { required: 'Invite code is required' })}
        />
        <Button type="submit" className="w-full" loading={submitting}>
          Join room
        </Button>
      </form>
    </Modal>
  );
}
