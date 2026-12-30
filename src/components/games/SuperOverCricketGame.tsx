import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { soundManager } from '../../audio/SoundManager';
import { useGameStore } from '../../store/useGameStore';

export const SuperOverCricketGame: React.FC = () => {
  const rewardMiniGame = useGameStore((s) => s.rewardMiniGame);
  const bestRuns = useGameStore((s) => s.miniGameHighScores['cricket'] ?? 0);

  const [ballNum, setBallNum] = useState(1);
  const [runs, setRuns] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [phase, setPhase] = useState<'ready' | 'bowling' | 'result' | 'over'>('ready');
  const [ballProgress, setBallProgress] = useState(0); // 0 = bowler hand, 100 = stumps, sweet spot = 76..86
  const [ballSpeedLabel, setBallSpeedLabel] = useState('Fast Pace');
  const [statusText, setStatusText] = useState('Press BOWL BALL, then hit SWING (or SPACE) in the gold zone!');

  const progressRef = useRef(0);
  const speedRef = useRef(1.55);
  const swungRef = useRef(false);

  const bowlNext = () => {
    if (phase !== 'ready') return;
    swungRef.current = false;
    progressRef.current = 0;
    setBallProgress(0);
    const speeds = [
      { label: '⚡ Express 142 km/h', speed: 2.05 },
      { label: '🔥 Medium Fast 128 km/h', speed: 1.65 },
      { label: '🌀 Googly Spin 96 km/h', speed: 1.25 },
    ];
    const pick = speeds[Math.floor(Math.random() * speeds.length)];
    speedRef.current = pick.speed;
    setBallSpeedLabel(pick.label);
    setStatusText(`${pick.label} — Watch the crease!`);
    setPhase('bowling');
  };

  const finishDelivery = (outcome: string, runsAdd: number, isOut: boolean) => {
    setPhase('result');
    const nextRuns = runs + runsAdd;
    const nextWickets = wickets + (isOut ? 1 : 0);
    const nextLog = [...log, outcome];
    setRuns(nextRuns);
    setWickets(nextWickets);
    setLog(nextLog);

    if (runsAdd >= 4) soundManager.playWhistleCheer();
    else if (runsAdd > 0) soundManager.playKick();
    else soundManager.playClick();

    setTimeout(() => {
      if (ballNum >= 6 || nextWickets >= 2) {
        setPhase('over');
        setStatusText(`Innings Complete! Total: ${nextRuns}/${nextWickets}`);
        const xp = 30 + nextRuns * 6;
        const coins = 20 + nextRuns * 4;
        rewardMiniGame('cricket', nextRuns, xp, coins, nextRuns >= 6);
      } else {
        setBallNum((b) => b + 1);
        setBallProgress(0);
        setPhase('ready');
        setStatusText(`Ball ${ballNum + 1} of 6 ready — Bowl when set!`);
      }
    }, 1050);
  };

  const swingBat = () => {
    if (phase !== 'bowling' || swungRef.current) return;
    swungRef.current = true;
    const p = progressRef.current;
    // Sweet spot centered at 81
    const diff = Math.abs(p - 81);
    if (diff <= 4.8) {
      setStatusText('🏏 MASSIVE SIX!! Out of SAITM Stadium!!');
      finishDelivery('6', 6, false);
    } else if (diff <= 10.5) {
      setStatusText('🏏 CRACKING FOUR! Swept past the boundary!');
      finishDelivery('4', 4, false);
    } else if (diff <= 17) {
      setStatusText('🏃 Quick Double! Good running between wickets.');
      finishDelivery('2', 2, false);
    } else if (diff <= 24) {
      setStatusText('🏏 Edge for a Single.');
      finishDelivery('1', 1, false);
    } else {
      setStatusText('💥 CAUGHT OUT! Mistimed lofted shot!');
      finishDelivery('W', 0, true);
    }
  };

  useEffect(() => {
    if (phase !== 'bowling') return;
    let raf = 0;
    const step = () => {
      progressRef.current += speedRef.current;
      setBallProgress(progressRef.current);
      if (progressRef.current >= 100 && !swungRef.current) {
        swungRef.current = true;
        setStatusText('🎯 CLEAN BOWLED! Missed the delivery!');
        finishDelivery('W', 0, true);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'ready') bowlNext();
        else if (phase === 'bowling') swingBat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, runs, wickets, ballNum, log]);

  const reset = () => {
    setBallNum(1);
    setRuns(0);
    setWickets(0);
    setLog([]);
    setBallProgress(0);
    setPhase('ready');
    setStatusText('Press BOWL BALL, then hit SWING (or SPACE) in the gold zone!');
  };

  return (
    <div className="space-y-4">
      {/* Live Cricket Broadcast Scoreboard */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-sm">
            🏏 SAITM XI: {runs} / {wickets}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-200">
            Over 0.{Math.min(log.length, 6)} / 1.0
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black border ${
                log[i] === '6'
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : log[i] === '4'
                  ? 'bg-sky-400 text-slate-950 border-sky-200'
                  : log[i] === 'W'
                  ? 'bg-rose-600 text-white border-rose-400'
                  : log[i]
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-slate-900 text-slate-500 border-slate-700'
              }`}
            >
              {log[i] ?? '·'}
            </span>
          ))}
          <span className="ml-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Best: {bestRuns}
          </span>
        </div>
      </div>

      {/* Animated Pitch Track */}
      <div className="relative h-56 rounded-2xl overflow-hidden border border-emerald-500/40 bg-gradient-to-b from-emerald-950 via-emerald-800 to-emerald-700 flex flex-col justify-between p-4">
        <div className="flex justify-between text-[11px] font-bold text-amber-300">
          <span>{ballSpeedLabel}</span>
          <span>2 Wickets Max • 6 Balls</span>
        </div>

        {/* Clay Pitch Strip */}
        <div className="relative w-full h-20 rounded-xl bg-[#c9a87c] border-2 border-amber-200/40 flex items-center overflow-hidden">
          {/* Bowler Stumps Left */}
          <div className="absolute left-3 inset-y-3 w-2 bg-amber-400 rounded" />
          {/* Sweet Spot Batting Crease (76%..86%) */}
          <div className="absolute left-[75%] w-[12%] inset-y-0 bg-amber-400/55 border-x-2 border-white flex items-center justify-center">
            <span className="text-[10px] font-black text-slate-950 rotate-90 tracking-widest">SIX!</span>
          </div>
          {/* Batter Stumps Right */}
          <div className="absolute right-3 inset-y-3 w-2 bg-amber-400 rounded" />

          {/* Moving Cricket Ball */}
          <div
            style={{ left: `${Math.min(96, Math.max(4, ballProgress))}%` }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-gradient-to-br from-red-500 to-red-800 border-2 border-white/80 shadow-[0_0_16px_rgba(239,68,68,0.8)]"
          />
        </div>

        <div className="text-center text-sm font-extrabold text-white drop-shadow">{statusText}</div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center justify-center gap-3">
        {phase === 'ready' && (
          <button
            onClick={bowlNext}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-950 font-black text-sm shadow-lg cursor-pointer"
          >
            🏏 BOWL BALL {ballNum} (SPACE)
          </button>
        )}
        {phase === 'bowling' && (
          <button
            onClick={swingBat}
            className="px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-base shadow-[0_0_24px_rgba(245,158,11,0.5)] active:scale-95 transition cursor-pointer"
          >
            💥 SWING BAT! (SPACE)
          </button>
        )}
        {phase === 'over' && (
          <button
            onClick={reset}
            className="px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Play Another Super Over
          </button>
        )}
      </div>
    </div>
  );
};
