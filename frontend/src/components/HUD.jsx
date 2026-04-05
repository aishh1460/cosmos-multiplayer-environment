import React from 'react';

export default function HUD({ self, players, inProximity }) {
  const onlineCount = players.size + (self ? 1 : 0);

  return (
    <div className="pointer-events-none select-none">
      {/* Top-left: Player count */}
      <div className="absolute top-4 left-4 flex items-center gap-2 bg-[#12122a]/80 backdrop-blur-sm border border-[#2a2a4a] rounded-xl px-3 py-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs font-semibold text-[#e2e8f0]">{onlineCount} online</span>
      </div>

      {/* Top-right: Self info */}
      {self && (
        <div className="absolute top-4 right-4 flex items-center gap-2.5 bg-[#12122a]/80 backdrop-blur-sm border border-[#2a2a4a] rounded-xl px-3 py-2 shadow-lg">
          <div
            className="w-5 h-5 rounded-full border-2 border-[#a78bfa]"
            style={{ backgroundColor: self.avatar }}
          />
          <span className="text-xs font-semibold text-[#e2e8f0]">{self.username}</span>
        </div>
      )}

      {/* Proximity indicator */}
      {inProximity && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 animate-slide-up flex items-center gap-2 bg-[#7c3aed]/90 backdrop-blur-sm border border-[#a78bfa]/40 rounded-full px-4 py-1.5 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span className="text-xs font-semibold text-white">Nearby — chat opened!</span>
        </div>
      )}

      {/* Bottom: Controls hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-[#12122a]/70 backdrop-blur-sm border border-[#2a2a4a] rounded-xl px-4 py-2 shadow-lg">
        {['W', 'A', 'S', 'D'].map((k) => (
          <kbd key={k} className="w-6 h-6 flex items-center justify-center rounded bg-[#1e1e40] border border-[#2a2a4a] text-[10px] font-mono text-[#a78bfa]">
            {k}
          </kbd>
        ))}
        <span className="text-[10px] text-[#64748b] ml-1">Move · Chat when nearby</span>
      </div>
    </div>
  );
}
