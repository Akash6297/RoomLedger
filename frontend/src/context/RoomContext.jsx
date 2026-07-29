import { createContext, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { roomApi } from '../api/roomApi';

export const RoomContext = createContext(null);

export function RoomProvider({ children }) {
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [myRole, setMyRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!roomId) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await roomApi.get(roomId);
      setRoom(data.room);
      setMembers(data.members);
      setMyRole(data.myRole);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load room');
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isAdmin = myRole === 'owner' || myRole === 'admin';

  return (
    <RoomContext.Provider value={{ room, members, myRole, isAdmin, loading, error, refresh, roomId }}>
      {children}
    </RoomContext.Provider>
  );
}
