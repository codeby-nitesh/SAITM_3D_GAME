import React from 'react';
import {
  Compass,
  Gamepad2,
  Map as MapIcon,
  Play,
  RotateCcw,
  Settings,
  Target,
  User,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const MainMenu: React.FC = () => {
  const hasSaveData = useGameStore((s) => s.hasSaveData);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const openMiniGames = useGameStore((s) => s.openMiniGames);
  const completedMissions = useGameStore((s) => s.completedMissions);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none bg-gradient-to-r from-slate-950/88 via-slate-950/45 to-transparent">
      {/* Top Badge */}
      <div className="flex items-center justify-between pointer-events-auto">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass-gold text-amber-300 text-xs md:text-sm font-semibold tracking-wide">
          <Sparkles className="w-4 h-4 text-amber-400" />
          ST. ANDREWS INSTITUTE OF TECHNOLOGY & MANAGEMENT
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs text-slate-300">
          <Compass className="w-3.5 h-3.5 text-sky-400" />
          3D Open World Edition
        </div>
      </div>

      {/* Main Left Hero + Menu Buttons */}
      <div className="max-w-lg my-auto pointer-events-auto animate-popIn">
        <div className="inline-block px-3 py-1 mb-3 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-[0.2em] uppercase">
          Interactive 3D Campus Simulator
        </div>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.03] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
          SAITM{' '}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 bg-clip-text text-transparent">
            CAMPUS
          </span>{' '}
          ADVENTURE
        </h1>

        <p className="mt-3 text-base sm:text-lg text-slate-200 font-medium">
          Explore Your College. Create Your Memories.
        </p>

        {/* Primary Menu Stack */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {hasSaveData && (
            <button
              onClick={continueGame}
              className="sm:col-span-2 flex items-center justify-between px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-base shadow-[0_10px_28px_rgba(245,158,11,0.4)] transition transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Play className="w-5 h-5 fill-slate-950" />
                CONTINUE GAME
              </span>
              <span className="text-xs font-bold bg-slate-950/20 px-2.5 py-0.5 rounded-full">
                {completedMissions.length}/8 Missions
              </span>
            </button>
          )}

          <button
            onClick={startNewGame}
            className={`${
              hasSaveData
                ? 'glass-panel hover:bg-slate-800/80 text-white'
                : 'sm:col-span-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.4)]'
            } flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base transition transform hover:-translate-y-0.5 cursor-pointer`}
          >
            {hasSaveData ? <RotateCcw className="w-4 h-4 text-amber-400" /> : <Play className="w-5 h-5 fill-slate-950" />}
            {hasSaveData ? 'START NEW GAME' : 'START GAME'}
          </button>

          <button
            onClick={() => setActiveModal('character')}
            className="glass-panel hover:border-sky-400/60 hover:bg-slate-800/75 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm text-white transition cursor-pointer"
          >
            <User className="w-4 h-4 text-sky-400" />
            Select Character
          </button>

          <button
            onClick={() => setActiveModal('map')}
            className="glass-panel hover:border-emerald-400/60 hover:bg-slate-800/75 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm text-white transition cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-emerald-400" />
            Campus Map
          </button>

          <button
            onClick={() => setActiveModal('missions')}
            className="glass-panel hover:border-amber-400/60 hover:bg-slate-800/75 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm text-white transition cursor-pointer"
          >
            <Target className="w-4 h-4 text-amber-400" />
            Missions (8)
          </button>

          <button
            onClick={() => setActiveModal('settings')}
            className="glass-panel hover:border-purple-400/60 hover:bg-slate-800/75 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm text-white transition cursor-pointer"
          >
            <Settings className="w-4 h-4 text-purple-400" />
            Settings
          </button>

          <button
            onClick={() => openMiniGames('hub')}
            className="sm:col-span-2 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 hover:from-indigo-500 hover:to-purple-500 border border-indigo-300/35 flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl font-bold text-sm text-white shadow-lg transition cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-amber-300" />
            Mini-Games Arcade (Bus Dash • Penalty • Cricket • Quiz)
          </button>
        </div>
      </div>

      {/* Bottom Highlights Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300/90 pointer-events-auto">
        <div className="flex flex-wrap gap-2">
          {['5 Academic Blocks', 'College Temple', '3 Hostels', '3 Interactive Playgrounds', 'Library', 'SAITM Canteen'].map(
            (feat) => (
              <span key={feat} className="px-2.5 py-1 rounded-full bg-slate-900/75 border border-slate-700/70">
                {feat}
              </span>
            )
          )}
        </div>
        <span className="text-slate-400">WASD Move • Drag Mouse to Look • E Interact • M Map</span>
      </div>
    </div>
  );
};
