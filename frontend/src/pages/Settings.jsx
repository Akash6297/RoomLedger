import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiCopy, FiRefreshCw, FiTrash2, FiUserPlus, FiDownload, FiUpload, FiAlertTriangle } from 'react-icons/fi';
import { useRoom } from '../hooks/useRoom';
import { roomApi } from '../api/roomApi';
import { settingsApi } from '../api/settingsApi';
import { expenseApi } from '../api/expenseApi';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Badge from '../components/ui/Badge.jsx';
import { CURRENCIES } from '../constants/categories';
import { currentMonthValue } from '../utils/formatDate';

export default function Settings() {
  const { room, members, roomId, isAdmin, refresh } = useRoom();
  const navigate = useNavigate();
  const [savingRoom, setSavingRoom] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [resetMonth, setResetMonth] = useState(currentMonthValue());
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const restoreInputRef = useRef(null);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (room) reset({ name: room.name, description: room.description || '', currency: room.currency });
  }, [room, reset]);

  const onSaveRoom = async (values) => {
    setSavingRoom(true);
    try {
      await roomApi.update(roomId, values);
      await settingsApi.update(roomId, { currency: values.currency });
      await refresh();
      toast.success('Room settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save settings');
    } finally {
      setSavingRoom(false);
    }
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(room.invite_code);
    toast.success('Invite code copied');
  };

  const regenerateInvite = async () => {
    try {
      await roomApi.regenerateInvite(roomId);
      await refresh();
      toast.success('New invite code generated');
    } catch {
      toast.error('Could not regenerate invite code');
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    setAddingMember(true);
    try {
      await roomApi.addMember(roomId, newMemberName.trim());
      setNewMemberName('');
      await refresh();
      toast.success('Member added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add member');
    } finally {
      setAddingMember(false);
    }
  };

  const removeMember = async (member) => {
    try {
      await roomApi.removeMember(roomId, member.id);
      await refresh();
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove member');
    }
  };

  const handleResetMonth = async () => {
    try {
      const { data } = await expenseApi.resetMonth(roomId, resetMonth);
      toast.success(`Cleared ${data.deleted} expenses`);
      setResetOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reset month');
    }
  };

  const handleBackup = async () => {
    try {
      const blob = await settingsApi.backup(roomId);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `roomledger-backup-${roomId}.sqlite`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Backup downloaded');
    } catch {
      toast.error('Backup failed');
    }
  };

  const handleRestore = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await settingsApi.restore(roomId, file);
      toast.success('Database restored. Please restart the backend server.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Restore failed');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteRoom = async () => {
    try {
      await roomApi.remove(roomId);
      toast.success('Room deleted');
      navigate('/rooms');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete room');
    }
  };

  if (!room) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Manage room details, members, and data</p>
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Room Details</h2>
        <form onSubmit={handleSubmit(onSaveRoom)} className="space-y-4">
          <Input label="Room name" disabled={!isAdmin} {...register('name', { required: true })} />
          <Input label="Description" disabled={!isAdmin} {...register('description')} />
          <Select label="Currency" disabled={!isAdmin} {...register('currency')}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <Button type="submit" loading={savingRoom}>
              Save changes
            </Button>
          )}
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Invite Members</h2>
        <div className="flex items-center gap-2">
          <div className="input flex-1 font-mono tracking-widest">{room.invite_code}</div>
          <Button variant="secondary" icon={FiCopy} onClick={copyInvite}>
            Copy
          </Button>
          {isAdmin && (
            <Button variant="secondary" icon={FiRefreshCw} onClick={regenerateInvite}>
              New code
            </Button>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-400">Share this code so roommates can join via "Join room"</p>
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Members ({members.length})</h2>
        <div className="mb-4 space-y-2">
          {members.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{m.display_name}</span>
                {m.role !== 'member' && <Badge color="brand">{m.role}</Badge>}
                {m.is_placeholder ? <Badge>from chat</Badge> : m.user_email ? <Badge color="green">registered</Badge> : null}
              </div>
              {isAdmin && m.role !== 'owner' && (
                <button onClick={() => removeMember(m)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950">
                  <FiTrash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
        {isAdmin && (
          <form onSubmit={addMember} className="flex gap-2">
            <Input placeholder="Member display name" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} className="flex-1" />
            <Button type="submit" icon={FiUserPlus} loading={addingMember}>
              Add
            </Button>
          </form>
        )}
      </Card>

      {isAdmin && (
        <>
          <Card>
            <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Data & Backup</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={FiDownload} onClick={handleBackup}>
                Backup database
              </Button>
              <Button variant="secondary" icon={FiUpload} onClick={() => restoreInputRef.current?.click()}>
                Restore database
              </Button>
              <input ref={restoreInputRef} type="file" accept=".sqlite,.db" className="hidden" onChange={handleRestore} />
              <Button variant="danger" icon={FiRefreshCw} onClick={() => setResetOpen(true)}>
                Reset a month
              </Button>
            </div>
          </Card>

          <Card className="border-red-100 dark:border-red-950">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-600">
              <FiAlertTriangle size={15} /> Danger Zone
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Deleting this room permanently removes all expenses, members, and history.
            </p>
            <Button variant="danger" icon={FiTrash2} onClick={() => setDeleteOpen(true)}>
              Delete this room
            </Button>
          </Card>
        </>
      )}

      <Modal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset a month"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleResetMonth}>
              Clear expenses
            </Button>
          </>
        }
      >
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">This permanently deletes all expenses for the selected month.</p>
        <Input type="month" value={resetMonth} onChange={(e) => setResetMonth(e.target.value)} />
      </Modal>

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete room?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteRoom}>
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently delete <span className="font-semibold">{room.name}</span> and all of its data. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
