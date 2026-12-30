import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Trophy } from 'lucide-react';
import { soundManager } from '../../audio/SoundManager';
import { useGameStore } from '../../store/useGameStore';

interface Obstacle {
  lane: number; // 0, 1, 2
  y: number;
  kind: 'bus' | 'cone' | 'coin' | 'chai';
  collected?: boolean;
}

/**
 * "Late for 8:30 AM Lecture!" — 60fps 3-Lane SAITM Campus Dash Runner
 * Dodge yellow SAITM buses & traffic cones on the interlocking paver avenue
 * while grabbing golden SAITM Coins & Kulhad Chai boosts!
 */
export const CampusDashGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rewardMiniGame = useGameStore((s) => s.rewardMiniGame);
  const bestScore = useGameStore((s) => s.miniGameHighScores['dash'] ?? 0);

  const [status, setStatus] = useState<'idle' | 'running' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [coinsHit, setCoinsHit] = useState(0);

  const laneRef = useRef(1);
  const visualXRef = useRef(1);
  const statusRef = useRef<'idle' | 'running' | 'over'>('idle');
  const scoreRef = useRef(0);
  const coinsRef = useRef(0);
  const speedRef = useRef(4.2);
  const itemsRef = useRef<Obstacle[]>([]);
  const spawnTimerRef = useRef(0);
  const roadOffsetRef = useRef(0);

  const moveLane = (delta: number) => {
    if (statusRef.current !== 'running') return;
    laneRef.current = Math.max(0, Math.min(2, laneRef.current + delta));
    soundManager.playClick();
  };

  const startGame = () => {
    laneRef.current = 1;
    visualXRef.current = 1;
    scoreRef.current = 0;
    coinsRef.current = 0;
    speedRef.current = 4.4;
    itemsRef.current = [];
    spawnTimerRef.current = 0;
    statusRef.current = 'running';
    setScore(0);
    setCoinsHit(0);
    setStatus('running');
    soundManager.playClick();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (statusRef.current !== 'running') {
        if (e.code === 'Space') {
          e.preventDefault();
          startGame();
        }
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLane(-1);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') moveLane(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 420;
    const H = 360;
    const laneXs = [105, 210, 315];
    const playerY = 296;
    let raf = 0;

    const loop = () => {
      // Background grass margins
      ctx.fillStyle = '#2d5e2b';
      ctx.fillRect(0, 0, W, H);

      // Interlocking SAITM paver road
      ctx.fillStyle = '#8b8a88';
      ctx.fillRect(52, 0, 316, H);

      // Scrolling terracotta paver bands + black/white curbs
      if (statusRef.current === 'running') {
        roadOffsetRef.current = (roadOffsetRef.current + speedRef.current) % 48;
      }
      for (let y = -48; y < H + 48; y += 48) {
        const py = y + roadOffsetRef.current;
        ctx.fillStyle = 'rgba(168, 98, 96, 0.32)';
        ctx.fillRect(54, py, 312, 20);
        // Black-and-white SAITM curb stones
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(42, py, 10, 24);
        ctx.fillRect(368, py, 10, 24);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(42, py + 24, 10, 24);
        ctx.fillRect(368, py + 24, 10, 24);
      }

      // Lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.setLineDash([16, 16]);
      ctx.lineWidth = 3;
      [158, 262].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Update game logic
      if (statusRef.current === 'running') {
        scoreRef.current += 0.28;
        speedRef.current = Math.min(9.5, 4.4 + scoreRef.current * 0.008);
        setScore(Math.floor(scoreRef.current));

        spawnTimerRef.current += 1;
        const interval = Math.max(24, 48 - Math.floor(scoreRef.current / 35));
        if (spawnTimerRef.current >= interval) {
          spawnTimerRef.current = 0;
          const lane = Math.floor(Math.random() * 3);
          const r = Math.random();
          const kind: Obstacle['kind'] =
            r < 0.34 ? 'bus' : r < 0.56 ? 'cone' : r < 0.88 ? 'coin' : 'chai';
          itemsRef.current.push({ lane, y: -55, kind });
        }

        // Move & check collisions
        for (const item of itemsRef.current) {
          item.y += speedRef.current;
          if (!item.collected && item.lane === laneRef.current && Math.abs(item.y - playerY) < 32) {
            if (item.kind === 'coin') {
              item.collected = true;
              coinsRef.current += 1;
              scoreRef.current += 15;
              setCoinsHit(coinsRef.current);
              soundManager.playClick();
            } else if (item.kind === 'chai') {
              item.collected = true;
              scoreRef.current += 35;
              soundManager.playCollect();
            } else {
              // Crash!
              statusRef.current = 'over';
              setStatus('over');
              soundManager.playKick();
              const finalScore = Math.floor(scoreRef.current);
              const xp = Math.max(20, Math.round(finalScore * 0.5));
              const coins = Math.max(15, coinsRef.current * 8 + Math.round(finalScore * 0.2));
              rewardMiniGame('dash', finalScore, xp, coins, false);
            }
          }
        }
        itemsRef.current = itemsRef.current.filter((it) => it.y < H + 60 && !it.collected);
      }

      // Draw items & obstacles
      for (const item of itemsRef.current) {
        const ix = laneXs[item.lane];
        if (item.kind === 'bus') {
          // Iconic Yellow SAITM Bus obstacle
          ctx.fillStyle = '#facc15';
          ctx.fillRect(ix - 28, item.y - 42, 56, 84);
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(ix - 26, item.y - 12, 52, 22);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(ix - 22, item.y + 18, 44, 16);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('SAITM', ix, item.y + 2);
        } else if (item.kind === 'cone') {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(ix, item.y - 18);
          ctx.lineTo(ix - 16, item.y + 16);
          ctx.lineTo(ix + 16, item.y + 16);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ix - 9, item.y - 2, 18, 6);
        } else if (item.kind === 'coin') {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(ix, item.y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('₹', ix, item.y + 4);
        } else {
          // Kulhad Chai boost
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('☕', ix, item.y + 8);
        }
      }

      // Draw Player Student smoothly gliding between lanes
      visualXRef.current += (laneRef.current - visualXRef.current) * 0.28;
      const px = laneXs[0] + visualXRef.current * (laneXs[1] - laneXs[0]);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(px, playerY + 18, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Backpack + Hoodie + Head
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px - 14, playerY - 12, 28, 22);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(px - 16, playerY - 16, 32, 26);
      ctx.fillStyle = '#f3cfb3';
      ctx.beginPath();
      ctx.arc(px, playerY - 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(px, playerY - 24, 11, Math.PI, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [rewardMiniGame]);

  return (
    <div className="space-y-3 flex flex-col items-center">
      {/* Score Header */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/40">
            🏃 Distance: {score}m
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
            🪙 Coins: {coinsHit}
          </span>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
          <Trophy className="w-3.5 h-3.5" /> Best: {bestScore}m
        </span>
      </div>

      {/* Interactive 60fps Runner Canvas */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={420}
          height={360}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            if (statusRef.current === 'running') {
              laneRef.current = relX < 0.35 ? 0 : relX > 0.65 ? 2 : 1;
            }
          }}
          className="block max-w-full h-auto cursor-pointer"
        />

        {status !== 'running' && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-5 text-center">
            <div className="text-3xl mb-1">{status === 'over' ? '🚌💨' : '⚡'}</div>
            <h3 className="font-display font-black text-xl text-white">
              {status === 'over' ? `Caught by the Bus! (${score}m)` : 'SAITM Bus Dash — 8:30 AM Rush!'}
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xs">
              Dodge yellow SAITM buses & cones using A / D, Arrow Keys, or tapping lanes. Collect coins & ☕ chai!
            </p>
            <button
              onClick={startGame}
              className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              {status === 'over' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
              {status === 'over' ? 'Run Again' : 'Start Dash'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile / Mouse Lane Buttons */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => moveLane(-1)}
          className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Left (A)
        </button>
        <button
          onClick={() => moveLane(1)}
          className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
        >
          Right (D) <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
