import { NavLink, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { FiHome, FiList, FiUpload, FiPieChart, FiRepeat, FiFileText, FiSettings, FiX, FiLayers } from 'react-icons/fi';

const links = (roomId) => [
  { to: `/rooms/${roomId}`, label: 'Dashboard', icon: FiHome, end: true },
  { to: `/rooms/${roomId}/expenses`, label: 'Expenses', icon: FiList },
  { to: `/rooms/${roomId}/import`, label: 'Import Chat', icon: FiUpload },
  { to: `/rooms/${roomId}/analytics`, label: 'Analytics', icon: FiPieChart },
  { to: `/rooms/${roomId}/settlement`, label: 'Settlement', icon: FiRepeat },
  { to: `/rooms/${roomId}/reports`, label: 'Reports', icon: FiFileText },
  { to: `/rooms/${roomId}/settings`, label: 'Settings', icon: FiSettings },
];

export default function MobileNav({ isOpen, onClose }) {
  const { roomId } = useParams();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'tween', duration: 0.2 }}
            className="relative flex h-full w-64 flex-col bg-white px-3 py-5 dark:bg-slate-900"
          >
            <div className="mb-6 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                  <FiLayers size={16} />
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-white">RoomLedger</span>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {roomId &&
                links(roomId).map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                      )
                    }
                  >
                    <Icon size={17} />
                    {label}
                  </NavLink>
                ))}
            </nav>

            <NavLink
              to="/rooms"
              onClick={onClose}
              className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <FiLayers size={17} />
              All Rooms
            </NavLink>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
