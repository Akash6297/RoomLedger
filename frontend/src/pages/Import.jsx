import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useRoom } from '../hooks/useRoom';
import { importApi } from '../api/importApi';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import ChatUploader from '../components/import/ChatUploader.jsx';
import ParsePreviewTable from '../components/import/ParsePreviewTable.jsx';

export default function Import() {
  const { room, roomId, refresh } = useRoom();
  const navigate = useNavigate();
  const [parsing, setParsing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const currency = room?.currency || 'INR';

  const handleFileSelected = async (file) => {
    setParsing(true);
    setPreview(null);
    try {
      const { data } = await importApi.preview(roomId, file);
      setPreview({ ...data, fileName: file.name });
      if (data.matchedLines === 0) {
        toast('No expenses were detected in this chat export', { icon: 'ℹ️' });
      } else {
        toast.success(`Found ${data.matchedLines} expense${data.matchedLines === 1 ? '' : 's'}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not parse chat file');
    } finally {
      setParsing(false);
    }
  };

  const toggleInclude = (tempId) => {
    setPreview((p) => ({
      ...p,
      expenses: p.expenses.map((e) => (e.tempId === tempId ? { ...e, include: !e.include } : e)),
    }));
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      const { data } = await importApi.confirm(roomId, { fileName: preview.fileName, expenses: preview.expenses });
      toast.success(`Imported ${data.imported} expenses!`);
      await refresh();
      navigate(`/rooms/${roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed');
    } finally {
      setConfirming(false);
    }
  };

  const includedCount = preview?.expenses.filter((e) => e.include).length || 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Import WhatsApp Chat</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Export your roommate group without media, then upload the .txt file below.
        </p>
      </div>

      <Card padded={false} className="p-1">
        <ChatUploader onFileSelected={handleFileSelected} loading={parsing} />
      </Card>

      {preview && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card padded className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{preview.totalLines}</p>
              <p className="text-xs text-slate-500">Messages scanned</p>
            </Card>
            <Card padded className="text-center">
              <p className="flex items-center justify-center gap-1.5 text-2xl font-bold text-emerald-600">
                <FiCheckCircle size={18} /> {preview.matchedLines}
              </p>
              <p className="text-xs text-slate-500">Expenses found</p>
            </Card>
            <Card padded className="text-center">
              <p className="flex items-center justify-center gap-1.5 text-2xl font-bold text-amber-500">
                <FiAlertCircle size={18} /> {preview.unmatchedLines}
              </p>
              <p className="text-xs text-slate-500">Ignored messages</p>
            </Card>
            <Card padded className="text-center">
              <p className="text-2xl font-bold text-brand-600">{preview.newMembers.length}</p>
              <p className="text-xs text-slate-500">New members</p>
            </Card>
          </div>

          {preview.expenses.length > 0 ? (
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Review before importing</h2>
                <span className="text-xs text-slate-400">{includedCount} of {preview.expenses.length} selected</span>
              </div>
              <ParsePreviewTable expenses={preview.expenses} onToggleInclude={toggleInclude} currency={currency} />
              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Button variant="secondary" onClick={() => setPreview(null)}>
                  Discard
                </Button>
                <Button onClick={handleConfirm} loading={confirming} disabled={includedCount === 0}>
                  Import {includedCount} expense{includedCount === 1 ? '' : 's'}
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <p className="text-center text-sm text-slate-500">
                No expense-style messages were detected. Make sure your chat uses formats like "Water - 12" or "Milk 40".
              </p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
