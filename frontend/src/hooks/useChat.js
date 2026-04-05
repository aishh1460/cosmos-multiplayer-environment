import { useState, useEffect, useCallback } from 'react';
import { getSocket } from '../socket/socketClient';

export function useChat() {
  // rooms: Map<roomId, { peerId, messages: [] }>
  const [rooms, setRooms] = useState(new Map());
  const [activeRoomId, setActiveRoomId] = useState(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    function onProximityEnter({ roomId, peerId, history }) {
      setRooms((prev) => {
        const next = new Map(prev);
        next.set(roomId, {
          peerId,
          messages: history || [],
        });
        return next;
      });
      setActiveRoomId(roomId);
    }

    function onProximityExit({ roomId }) {
      setRooms((prev) => {
        const next = new Map(prev);
        next.delete(roomId);
        return next;
      });
      setActiveRoomId((prev) => (prev === roomId ? null : prev));
    }

    function onChatMessage(msg) {
      setRooms((prev) => {
        if (!prev.has(msg.roomId)) return prev;
        const next = new Map(prev);
        const room = { ...next.get(msg.roomId) };
        room.messages = [...room.messages, msg];
        next.set(msg.roomId, room);
        return next;
      });
    }

    socket.on('proximity_enter', onProximityEnter);
    socket.on('proximity_exit', onProximityExit);
    socket.on('chat_message', onChatMessage);

    return () => {
      socket.off('proximity_enter', onProximityEnter);
      socket.off('proximity_exit', onProximityExit);
      socket.off('chat_message', onChatMessage);
    };
  }, []);

  const sendMessage = useCallback((roomId, content) => {
    const socket = getSocket();
    if (!socket || !roomId || !content.trim()) return;
    socket.emit('send_message', { roomId, content: content.trim() });
  }, []);

  const activeRoom = activeRoomId ? rooms.get(activeRoomId) : null;

  return {
    rooms,
    activeRoomId,
    activeRoom,
    setActiveRoomId,
    sendMessage,
  };
}
