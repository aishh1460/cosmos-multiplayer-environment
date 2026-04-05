import { useState, useEffect, useCallback, useRef } from 'react';
import { getSocket } from '../socket/socketClient';

export function useGame() {
  const [self, setSelf] = useState(null);
  const [players, setPlayers] = useState(new Map());
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socketRef.current = socket;

    function onWorldState({ self: me, players: others }) {
      setSelf(me);
      const map = new Map();
      others.forEach((p) => map.set(p.userId, p));
      setPlayers(map);
    }

    function onUserJoined(player) {
      setPlayers((prev) => {
        const next = new Map(prev);
        next.set(player.userId, player);
        return next;
      });
    }

    function onUserLeft({ userId }) {
      setPlayers((prev) => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
    }

    function onPositionUpdate(data) {
      if (data.self) {
        setSelf((prev) => prev ? { ...prev, x: data.x, y: data.y } : prev);
        return;
      }
      setPlayers((prev) => {
        const next = new Map(prev);
        const existing = next.get(data.userId);
        if (existing) {
          next.set(data.userId, { ...existing, x: data.x, y: data.y });
        } else {
          next.set(data.userId, data);
        }
        return next;
      });
    }

    socket.on('world_state', onWorldState);
    socket.on('user_joined', onUserJoined);
    socket.on('user_left', onUserLeft);
    socket.on('position_update', onPositionUpdate);

    return () => {
      socket.off('world_state', onWorldState);
      socket.off('user_joined', onUserJoined);
      socket.off('user_left', onUserLeft);
      socket.off('position_update', onPositionUpdate);
    };
  }, []);

  const updateSelfPosition = useCallback((x, y) => {
    setSelf((prev) => prev ? { ...prev, x, y } : prev);
  }, []);

  return { self, players, updateSelfPosition };
}
