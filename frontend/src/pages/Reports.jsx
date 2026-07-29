import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiFileText, FiFile, FiGrid } from 'react-icons/fi';
import { useRoom } from '../hooks/useRoom';
import { useFetch } from '../hooks/useFetch';
import { reportApi } from '../api/reportApi';
import { importApi } from '../api/importApi';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { formatDateTime } from '../utils/formatDate';

const REPORT_TYPES = [
  { key: 'csv', label: 'CSV', description: 'Raw expense rows — great for spreadsheets', icon: FiGrid, action: 'downloadCsv' },
  { key: 'excel', label: 'Excel', description: 'Expenses + settlement summary, formatted', icon: FiFileText, action: 'downloadExcel' },
  { key: 'pdf', label: 'PDF', description: 'Print-ready expense & settlement report', icon: FiFile, action: 'downloadPdf' },
];

export default function Reports() {
  const { roomId } = useRoom();
  const [downloading, setDownloading] = useState(null);
  const { data } = useFetch(() => importApi.history(roomId), [roomId]);
  const history = data?.data?.history || [];

  const handleDownload = async (type) => {
    setDownloading(type.key);
    try {
      await reportApi[type.action](roomId);
    } catch (err) {
      toast.error('Download failed');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Export your room's expense history</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {REPORT_TYPES.map((type) => (
          <Card key={type.key} className="flex flex-col">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl2 bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
              <type.icon size={20} />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">{type.label} Export</h3>
            <p className="mt-1 flex-1 text-xs text-slate-500 dark:text-slate-400">{type.description}</p>
            <Button variant="secondary" className="mt-4 w-full" loading={downloading === type.key} onClick={() => handleDownload(type)}>
              Download {type.label}
            </Button>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Import History</h2>
        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No imports yet</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{h.file_name}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(h.created_at)}</p>
                </div>
                <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                  <p>{h.imported_expenses} expenses imported</p>
                  <p>{h.matched_lines} of {h.total_lines} messages matched</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
