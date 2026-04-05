import React, { useState, useRef, useEffect } from 'react';

export default function ChatPanel({ room, roomId, sendMessage, self }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.messages]);

  if (!room) return null;

  function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(roomId, input);
    setInput('');
  }

  return (
    <div className="animate-slide-up flex flex-col w-80 h-96 rounded-2xl overflow-hidden border border-[#2a2a4a] bg-[#12122a]/90 backdrop-blur-md shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2a2a4a] bg-[#0f0f24]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-[#a78bfa]">Nearby Chat</span>
        </div>
        <span className="text-xs text-[#64748b]">{room.messages.length} msgs</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {room.messages.length === 0 && (
          <p className="text-center text-xs text-[#64748b] mt-6">Say hello! 👋</p>
        )}
        {room.messages.map((msg) => {
          const isSelf = msg.senderId === self?.userId;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
            >
              {!isSelf && (
                <span className="text-[10px] text-[#64748b] mb-0.5 px-1">
                  {msg.senderName || msg.username}
                </span>
              )}
              <div
                className={`max-w-[85%] px-3 py-1.5 rounded-xl text-sm leading-snug break-words ${
                  isSelf
                    ? 'bg-[#7c3aed] text-white rounded-br-sm'
                    : 'bg-[#1e1e40] text-[#e2e8f0] rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[9px] text-[#64748b] mt-0.5 px-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 px-3 py-2.5 border-t border-[#2a2a4a] bg-[#0f0f24]">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          maxLength={500}
          className="flex-1 bg-[#1e1e40] rounded-xl px-3 py-1.5 text-sm text-[#e2e8f0] placeholder-[#64748b] outline-none focus:ring-1 focus:ring-[#7c3aed] transition"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="w-8 h-8 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
            <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
