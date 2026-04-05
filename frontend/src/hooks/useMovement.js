import { useEffect, useRef, useCallback } from 'react';
import { getSocket } from '../socket/socketClient';

const SPEED = 4;
const EMIT_INTERVAL_MS = 33; // ~30 fps

const KEYS = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

export function useMovement(self, onPositionChange) {
  const keysHeld = useRef(new Set());
  const posRef = useRef({ x: 400, y: 300 });
  const lastEmit = useRef(0);
  const rafId = useRef(null);
  const selfRef = useRef(self);

  useEffect(() => { selfRef.current = self; }, [self]);

  useEffect(() => {
    if (self) {
      posRef.current = { x: self.x, y: self.y };
    }
  }, [self?.x, self?.y]);

  const gameLoop = useCallback(() => {
    const heldKeys = keysHeld.current;
    if (heldKeys.size > 0) {
      let dx = 0, dy = 0;
      for (const key of heldKeys) {
        const dir = KEYS[key];
        if (dir) {
          dx += dir[0];
          dy += dir[1];
        }
      }

      if (dx !== 0 || dy !== 0) {
        // Normalize diagonal movement
        const len = Math.sqrt(dx * dx + dy * dy);
        const nx = (dx / len) * SPEED;
        const ny = (dy / len) * SPEED;

        posRef.current = {
          x: Math.max(10, Math.min(1990, posRef.current.x + nx)),
          y: Math.max(10, Math.min(1490, posRef.current.y + ny)),
        };

        onPositionChange(posRef.current.x, posRef.current.y);

        const now = Date.now();
        if (now - lastEmit.current >= EMIT_INTERVAL_MS) {
          lastEmit.current = now;
          const socket = getSocket();
          if (socket?.connected) {
            socket.emit('move', posRef.current);
          }
        }
      }
    }
    rafId.current = requestAnimationFrame(gameLoop);
  }, [onPositionChange]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (KEYS[e.key]) {
        e.preventDefault();
        keysHeld.current.add(e.key);
      }
    };
    const onKeyUp = (e) => {
      keysHeld.current.delete(e.key);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    rafId.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [gameLoop]);
}
