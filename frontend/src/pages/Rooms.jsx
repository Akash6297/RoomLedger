import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiLogIn, FiHome } from 'react-icons/fi';
import { useFetch } from '../hooks/useFetch';
import { roomApi } from '../api/roomApi';
import Button from '../components/ui/Button.jsx';
import { SkeletonCard } from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RoomCard from '../components/rooms/RoomCard.jsx';
import CreateRoomModal from '../components/rooms/CreateRoomModal.jsx';
import JoinRoomModal from '../components/rooms/JoinRoomModal.jsx';

export default function Rooms() {
  const { data, loading, refetch } = useFetch(() => roomApi.list(), []);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const navigate = useNavigate();

  const rooms = data?.data?.rooms || [];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your Rooms</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Pick a room or create a new one to get started</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={FiLogIn} onClick={() => setJoinOpen(true)}>
            Join room
          </Button>
          <Button icon={FiPlus} onClick={() => setCreateOpen(true)}>
            New room
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={FiHome}
          title="No rooms yet"
          description="Create a room for your flat, invite your roommates, and start importing your WhatsApp expense chat."
          action={
            <Button icon={FiPlus} onClick={() => setCreateOpen(true)}>
              Create your first room
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}

      <CreateRoomModal isOpen={createOpen} onClose={() => setCreateOpen(false)} onCreated={(room) => navigate(`/rooms/${room.id}`)} />
      <JoinRoomModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} onJoined={() => refetch()} />
    </div>
  );
}
