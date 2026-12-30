import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { soundManager } from '../../audio/SoundManager';
import { useGameStore } from '../../store/useGameStore';

interface ShotResult {
  scored: boolean;
  label: string;
}

const TARGETS = [
  { id: 0, label: 'Top Left', x: 20, y: 24 },
  { id: 1, label: 'Top Center', x: 50, y: 20 },
  { id: 2, label: 'Top Right', x: 80, y: 24 },
  { id: 3, label: 'Bottom Left', x: 22, y: 66 },
  { id: 4, label: 'Bottom Right', x: 78, y: 66 },
];

export const PenaltyShootoutGame: React.FC = () => {
  const rewardMiniGame = useGameStore((s) => s.rewardMiniGame);
  const bestScore = useGameStore((s) => s.miniGameHighScores['penalty'] ?? 0);

  const [round, setRound] = useState(1);
  const [goals, setGoals] = useState(0);
  const [results, setResults] = useState<ShotResult[]>([]);
  const [phase, setPhase] = useState<'aim' | 'flying' | 'over'>('aim');
  const [power, setPower] = useState(50);
  const [keeperPos, setKeeperPos] = useState({ x: 50, y: 58 });
  const [ballPos, setBallPos] = useState({ x: 50, y: 92, scale: 1 });
  const [banner, setBanner] = useState('Click any target zone when power hits the GREEN sweet spot!');

  const dirRef = useRef(1);

  // Oscillating power meter during aim phase
  useEffect(() => {
    if (phase !== 'aim') return;
    let raf = 0;
    let val = 50;
    const speed = 1.65 + round * 0.22;
    const tick = () => {
      val += dirRef.current * speed;
      if (val >= 98) {
        val = 98;
        dirRef.current = -1;
      } else if (val <= 2) {
        val = 2;
        dirRef.current = 1;
      }
      setPower(val);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, round]);

  const shootAt = (targetId: number) => {
    if (phase !== 'aim') return;
    const target = TARGETS[targetId];
    setPhase('flying');
    soundManager.playKick();

    // Sweet spot is power 35..78; over 90 risks skied crossbar!
    const isSweet = power >= 35 && power <= 78;
    const isOverpowered = power > 90;

    // Keeper guesses a zone (smarter if player missed sweet spot)
    const keeperTargetIdx =
      !isSweet && Math.random() < 0.55
        ? targetId
        : Math.floor(Math.random() * TARGETS.length);
    const keeperTarget = TARGETS[keeperTargetIdx];

    setKeeperPos({ x: keeperTarget.x, y: keeperTarget.y + 10 });
    setBallPos({
      x: target.x,
      y: isOverpowered ? 6 : target.y,
      scale: 0.52,
    });

    const saved = keeperTargetIdx === targetId && (!isSweet || Math.random() < 0.55);
    const scored = !isOverpowered && !saved;

    setTimeout(() => {
      const label = isOverpowered ? 'OVER THE BAR!' : saved ? 'KEEPER SAVED!' : '⚽ GOOOAL!!';
      setBanner(label);
      if (scored) soundManager.playWhistleCheer();
      else soundManager.playClick();

      const nextGoals = scored ? goals + 1 : goals;
      const nextResults = [...results, { scored, label }];
      setGoals(nextGoals);
      setResults(nextResults);

      setTimeout(() => {
        if (round >= 5) {
          setPhase('over');
          const xp = 40 + nextGoals * 30;
          const coins = 25 + nextGoals * 20;
          rewardMiniGame('penalty', nextGoals, xp, coins, nextGoals > 0);
        } else {
          setRound((r) => r + 1);
          setBallPos({ x: 50, y: 92, scale: 1 });
          setKeeperPos({ x: 50, y: 58 });
          setBanner(`Round ${round + 1}/5 — Aim & shoot!`);
          setPhase('aim');
        }
      }, 950);
    }, 450);
  };

  const reset = () => {
    setRound(1);
    setGoals(0);
    setResults([]);
    setBallPos({ x: 50, y: 92, scale: 1 });
    setKeeperPos({ x: 50, y: 58 });
    setBanner('Click any target zone when power hits the GREEN sweet spot!');
    setPhase('aim');
  };

  return (
    <div className="space-y-4">
      {/* Top Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            ⚽ Goals: {goals} / 5
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-200">
            Kick {Math.min(round, 5)} of 5
          </span>
        </div>
        <div className="flex items-center gap-2">
          {results.map((r, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                r.scored ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500/80 text-white'
              }`}
            >
              {r.scored ? '✓' : '✕'}
            </span>
          ))}
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Best: {bestScore}/5
          </span>
        </div>
      </div>

      {/* Interactive Stadium Pitch & Goalpost */}
      <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-emerald-500/40 bg-gradient-to-b from-sky-900 via-emerald-900 to-emerald-700 select-none">
        {/* Stadium floodlights & crowd glow */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-950/70 to-transparent" />

        {/* Goal Frame */}
        <div className="absolute left-[12%] right-[12%] top-[14%] bottom-[26%] border-t-[6px] border-x-[6px] border-white rounded-t-md bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:14px_14px]">
          {/* Clickable Shoot Targets */}
          {phase === 'aim' &&
            TARGETS.map((t) => (
              <button
                key={t.id}
                onClick={() => shootAt(t.id)}
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-amber-300/90 bg-amber-400/20 hover:bg-amber-400/50 hover:scale-115 transition flex items-center justify-center text-[10px] font-black text-white shadow-lg cursor-pointer"
              >
                AIM
              </button>
            ))}
        </div>

        {/* Goalkeeper */}
        <div
          style={{ left: `${keeperPos.x}%`, top: `${keeperPos.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out pointer-events-none flex flex-col items-center"
        >
          <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-slate-900" />
          <div className="w-12 h-11 rounded-lg bg-rose-600 border-2 border-white flex items-center justify-center text-white text-[10px] font-black shadow-lg">
            GK
          </div>
        </div>

        {/* Football */}
        <div
          style={{
            left: `${ballPos.x}%`,
            top: `${ballPos.y}%`,
            transform: `translate(-50%, -50%) scale(${ballPos.scale})`,
          }}
          className="absolute transition-all duration-350 ease-out pointer-events-none text-4xl drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)]"
        >
          ⚽
        </div>

        {/* Status Banner */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-slate-950/85 border border-amber-400/40 text-xs font-extrabold text-amber-300 whitespace-nowrap">
          {banner}
        </div>
      </div>

      {/* Power Timing Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-bold text-slate-300">
          <span>SHOT POWER METER</span>
          <span className={power >= 35 && power <= 78 ? 'text-emerald-400' : power > 90 ? 'text-rose-400' : 'text-amber-300'}>
            {power >= 35 && power <= 78 ? 'GREEN SWEET SPOT!' : power > 90 ? 'TOO HIGH!' : 'WEAK SHOT'}
          </span>
        </div>
        <div className="relative h-4 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
          <div className="absolute left-[35%] w-[43%] inset-y-0 bg-emerald-500/45" />
          <div className="absolute left-[90%] right-0 inset-y-0 bg-rose-500/50" />
          <div
            style={{ left: `${power}%` }}
            className="absolute top-0 bottom-0 w-2 -translate-x-1/2 bg-white shadow-[0_0_12px_#fff] rounded-full"
          />
        </div>
      </div>

      {/* Game Over Bar */}
      {phase === 'over' && (
        <div className="p-4 rounded-2xl glass-gold flex flex-wrap items-center justify-between gap-3 animate-popIn">
          <div>
            <div className="font-display font-black text-lg text-amber-300">
              Shootout Complete — {goals} / 5 Goals!
            </div>
            <p className="text-xs text-slate-200">
              Rewards added to your SAITM student profile!
            </p>
          </div>
          <button
            onClick={reset}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>
        </div>
      )}
    </div>
  );
};
