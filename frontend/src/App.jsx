import React, { useState, useEffect, useCallback } from 'react';
import LoginScreen from './components/LoginScreen';
import GameCanvas from './components/GameCanvas';
import ChatPanel from './components/ChatPanel';
import HUD from './components/HUD';
import { createSocket } from './socket/socketClient';
import { useGame } from './hooks/useGame';
import { useChat } from './hooks/useChat';

function GameView({ username }) {
  const { self, players } = useGame();
  const { activeRoom, activeRoomId, sendMessage } = useChat();

  return (
    <div className="relative w-full h-full overflow-hidden">
      <GameCanvas self={self} players={players} />
      <HUD self={self} players={players} inProximity={!!activeRoom} />

      {/* Chat panel overlay */}
      {activeRoom && (
        <div className="absolute bottom-16 right-4">
          <ChatPanel
            roomId={activeRoomId}
            room={activeRoom}
            sendMessage={sendMessage}
            self={self}
          />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState('login'); // 'login' | 'connecting' | 'game'
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      // Cleanup on unmount
    };
  }, []);

  const handleJoin = useCallback((name) => {
    setUsername(name);
    setPhase('connecting');

    const socket = createSocket(name);

    socket.on('connect', () => {
      setPhase('game');
      setError('');
    });

    socket.on('connect_error', (err) => {
      setError(`Connection failed: ${err.message}`);
      setPhase('login');
    });

    socket.on('error', ({ message }) => {
      setError(message);
      setPhase('login');
      socket.disconnect();
    });
  }, []);

  if (phase === 'login') {
    return (
      <div className="w-full h-full">
        <LoginScreen onJoin={handleJoin} />
        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-900/80 border border-red-500/40 text-red-200 text-sm px-4 py-2 rounded-xl">
            {error}
          </div>
        )}
      </div>
    );
  }

  if (phase === 'connecting') {
    return (
      <div className="w-full h-full flex items-center justify-center starfield">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-12 h-12 rounded-full border-2 border-[#7c3aed] border-t-transparent animate-spin" />
          <p className="text-[#a78bfa] text-sm font-medium">Entering Cosmos…</p>
        </div>
      </div>
    );
  }

  return <GameView username={username} />;
}
