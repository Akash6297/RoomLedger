import { useRef, useState } from 'react';
import { FiUploadCloud, FiFileText } from 'react-icons/fi';
import clsx from 'clsx';

export default function ChatUploader({ onFileSelected, loading }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt')) {
      alert('Please select a .txt WhatsApp chat export file');
      return;
    }
    onFileSelected(file);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={clsx(
        'flex cursor-pointer flex-col items-center justify-center rounded-xl2 border-2 border-dashed px-6 py-14 text-center transition',
        dragActive ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30' : 'border-slate-200 hover:border-brand-300 dark:border-slate-700'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".txt"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
        {loading ? <FiFileText size={26} className="animate-pulse" /> : <FiUploadCloud size={26} />}
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
        {loading ? 'Parsing chat...' : 'Drop your WhatsApp chat export here'}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Export a chat from WhatsApp without media, then upload the .txt file. We'll find every expense automatically.
      </p>
    </div>
  );
}
