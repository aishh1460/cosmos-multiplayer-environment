import React, { useEffect, useRef, useCallback } from 'react';
import * as PIXI from 'pixi.js';
import { useMovement } from '../hooks/useMovement';

const CANVAS_WIDTH = 2000;
const CANVAS_HEIGHT = 1500;
const AVATAR_RADIUS = 22;
const PROXIMITY_RADIUS = 100;

function drawPlayer(graphics, text, player, isSelf) {
  const { x, y, avatar, username } = player;

  graphics.clear();

  if (isSelf) {
    graphics.lineStyle(2, 0xa78bfa, 0.3);
    graphics.drawCircle(0, 0, PROXIMITY_RADIUS);
    graphics.endFill();
  }

  const color = parseInt((avatar || '#7c3aed').replace('#', ''), 16);

  graphics.lineStyle(2, isSelf ? 0xa78bfa : 0xffffff, isSelf ? 0.9 : 0.5);
  graphics.beginFill(color, 0.9);
  graphics.drawCircle(0, 0, AVATAR_RADIUS);
  graphics.endFill();

  if (isSelf) {
    graphics.lineStyle(2, 0xa78bfa, 0.5);
    graphics.beginFill(color, 0.2);
    graphics.drawCircle(0, 0, AVATAR_RADIUS + 6);
    graphics.endFill();
  }

  graphics.x = x;
  graphics.y = y;

  if (text) {
    text.text = username || '?';
    text.x = x;
    text.y = y - AVATAR_RADIUS - 14;
  }
}

export default function GameCanvas({ self, players }) {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const selfGraphicsRef = useRef(null);
  const selfTextRef = useRef(null);
  const playerGraphicsRef = useRef(new Map());
  const cameraRef = useRef({ x: 0, y: 0 });
  const worldContainerRef = useRef(null);

  const updateSelfPosition = useCallback((x, y) => {
    if (!selfGraphicsRef.current || !worldContainerRef.current) return;

    selfGraphicsRef.current.x = x;
    selfGraphicsRef.current.y = y;
    if (selfTextRef.current) {
      selfTextRef.current.x = x;
      selfTextRef.current.y = y - AVATAR_RADIUS - 14;
    }

    // Camera follows self
    const app = appRef.current;
    if (!app) return;
    const targetX = app.screen.width / 2 - x;
    const targetY = app.screen.height / 2 - y;
    cameraRef.current = { x: targetX, y: targetY };
    worldContainerRef.current.x = targetX;
    worldContainerRef.current.y = targetY;
  }, []);

  useMovement(self, updateSelfPosition);

  // Initialize PIXI
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    const app = new PIXI.Application({
      width,
      height,
      backgroundColor: 0x0a0a1a,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    appRef.current = app;

    containerRef.current.appendChild(app.view);

    // World container (scrolled by camera)
    const world = new PIXI.Container();
    worldContainerRef.current = world;
    app.stage.addChild(world);

    // Background grid
    const bg = new PIXI.Graphics();
    drawGrid(bg);
    world.addChild(bg);

    // Stars
    const stars = new PIXI.Graphics();
    drawStars(stars);
    world.addChild(stars);

    // Border
    const border = new PIXI.Graphics();
    border.lineStyle(3, 0x2a2a4a, 1);
    border.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    world.addChild(border);

    // Handle resize
    function onResize() {
      if (containerRef.current && app.renderer) {
        app.renderer.resize(containerRef.current.clientWidth, containerRef.current.clientHeight);
      }
    }
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      playerGraphicsRef.current.clear();
      selfGraphicsRef.current = null;
      selfTextRef.current = null;
      
      if (app.view && containerRef.current?.contains(app.view)) {
        containerRef.current.removeChild(app.view);
      }
      
      app.destroy(true, { children: true });
      appRef.current = null;
    };
  }, []);

  // Draw self
  useEffect(() => {
    const world = worldContainerRef.current;
    if (!world || !self) return;

    if (!selfGraphicsRef.current) {
      const g = new PIXI.Graphics();
      const t = new PIXI.Text(self.username, {
        fontFamily: 'Inter, sans-serif',
        fontSize: 12,
        fill: 0xa78bfa,
        fontWeight: '600',
        align: 'center',
      });
      t.anchor.set(0.5, 1);
      world.addChild(g);
      world.addChild(t);
      selfGraphicsRef.current = g;
      selfTextRef.current = t;
    }

    drawPlayer(selfGraphicsRef.current, selfTextRef.current, self, true);
    updateSelfPosition(self.x, self.y);
  }, [self, updateSelfPosition]);

  // Draw remote players
  useEffect(() => {
    const world = worldContainerRef.current;
    if (!world) return;

    const knownIds = new Set(players.keys());

    // Remove stale
    for (const [uid, { g, t }] of playerGraphicsRef.current.entries()) {
      if (!knownIds.has(uid)) {
        world.removeChild(g);
        world.removeChild(t);
        g.destroy();
        t.destroy();
        playerGraphicsRef.current.delete(uid);
      }
    }

    // Add/update
    for (const [uid, player] of players.entries()) {
      if (!playerGraphicsRef.current.has(uid)) {
        const g = new PIXI.Graphics();
        const t = new PIXI.Text(player.username, {
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          fill: 0xe2e8f0,
          fontWeight: '500',
          align: 'center',
        });
        t.anchor.set(0.5, 1);
        world.addChildAt(g, 1);
        world.addChild(t);
        playerGraphicsRef.current.set(uid, { g, t });
      }

      const { g, t } = playerGraphicsRef.current.get(uid);
      drawPlayer(g, t, player, false);
    }
  }, [players]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full block"
      tabIndex={0}
    />
  );
}

function drawGrid(g) {
  g.lineStyle(1, 0x1a1a3a, 0.6);
  const step = 80;
  for (let x = 0; x <= CANVAS_WIDTH; x += step) {
    g.moveTo(x, 0);
    g.lineTo(x, CANVAS_HEIGHT);
  }
  for (let y = 0; y <= CANVAS_HEIGHT; y += step) {
    g.moveTo(0, y);
    g.lineTo(CANVAS_WIDTH, y);
  }
}

function drawStars(g) {
  g.beginFill(0xffffff);
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * CANVAS_HEIGHT;
    const r = Math.random() * 1.5 + 0.3;
    g.drawCircle(x, y, r);
  }
  g.endFill();
  g.beginFill(0xa78bfa, 0.6);
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * CANVAS_HEIGHT;
    g.drawCircle(x, y, Math.random() * 2 + 1);
  }
  g.endFill();
}
