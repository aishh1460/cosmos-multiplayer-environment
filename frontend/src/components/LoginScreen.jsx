import React, { useState } from 'react';

export default function LoginScreen({ onJoin }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError('Please enter a username');
      return;
    }
    if (trimmed.length < 2) {
      setError('Username must be at least 2 characters');
      return;
    }
    if (trimmed.length > 30) {
      setError('Username must be 30 characters or less');
      return;
    }
    onJoin(trimmed);
  }

  return (
    <div className="w-full h-full flex items-center justify-center starfield">
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-[#7c3aed]/5 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm px-4 animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#7c3aed]/20 border border-[#7c3aed]/30 mb-5 glow-accent">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-[#a78bfa]">
              <path d="M12 2a10 10 0 100 20A10 10 0 0012 2zm0 1.5a8.5 8.5 0 110 17 8.5 8.5 0 010-17z" opacity={0.3}/>
              <circle cx="12" cy="12" r="3" fill="#a78bfa"/>
              <circle cx="12" cy="4.5" r="1.5" fill="#a78bfa" opacity={0.7}/>
              <circle cx="12" cy="19.5" r="1.5" fill="#a78bfa" opacity={0.7}/>
              <circle cx="4.5" cy="12" r="1.5" fill="#a78bfa" opacity={0.7}/>
              <circle cx="19.5" cy="12" r="1.5" fill="#a78bfa" opacity={0.7}/>
            </svg>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white glow-text">Cosmos</h1>
          <p className="mt-2 text-[#64748b] text-sm">A real-time multiplayer virtual universe</p>
        </div>

        {/* Card */}
        <div className="bg-[#12122a]/80 backdrop-blur-md border border-[#2a2a4a] rounded-2xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-xs font-semibold text-[#a78bfa] mb-1.5 uppercase tracking-wider">
                Choose your username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                placeholder="e.g. StarWalker"
                maxLength={30}
                autoFocus
                autoComplete="off"
                className="w-full bg-[#0a0a1a] border border-[#2a2a4a] focus:border-[#7c3aed] focus:ring-1 focus:ring-[#7c3aed] rounded-xl px-4 py-3 text-[#e2e8f0] placeholder-[#64748b] outline-none transition text-sm"
              />
              {error && (
                <p className="mt-1.5 text-xs text-red-400">{error}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold text-sm transition-all duration-200 hover:shadow-[0_0_20px_rgba(124,58,237,0.4)] active:scale-95"
            >
              Enter Cosmos →
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#2a2a4a]">
            <p className="text-xs text-[#64748b] text-center">
              Move with <kbd className="px-1.5 py-0.5 rounded bg-[#1e1e40] text-[#a78bfa] font-mono text-[10px]">WASD</kbd> or Arrow keys · Chat when nearby
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
