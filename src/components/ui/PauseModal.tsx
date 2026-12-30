import React from 'react';
import { Gamepad2, Home, Map as MapIcon, Play, Save, Settings, Target, User } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const PauseModal: React.FC = () => {
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const openMiniGames = useGameStore((s) => s.openMiniGames);
  const setScreen = useGameStore((s) => s.setScreen);
  const saveProgress = useGameStore((s) => s.saveProgress);
  const pushToast = useGameStore((s) => s.pushToast);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-sm p-6 animate-popIn text-center">
        <div className="text-xs font-extrabold tracking-[0.2em] text-amber-400 uppercase">Game Paused</div>
        <h2 className="font-display font-black text-2xl text-white mt-1">SAITM CAMPUS ADVENTURE</h2>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={() => setActiveModal(null)}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            Resume Exploring
          </button>

          <button
            onClick={() => openMiniGames('hub')}
            className="w-full py-2.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-amber-300" />
            Mini-Games Arcade (4 Games)
          </button>

          <button
            onClick={() => setActiveModal('missions')}
            className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Target className="w-4 h-4 text-amber-400" />
            Missions & Achievements
          </button>

          <button
            onClick={() => setActiveModal('map')}
            className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-emerald-400" />
            Campus Map & Fast Travel
          </button>

          <button
            onClick={() => setActiveModal('character')}
            className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4 text-sky-400" />
            Customize Character
          </button>

          <button
            onClick={() => setActiveModal('settings')}
            className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-purple-400" />
            Settings
          </button>

          <button
            onClick={() => {
              saveProgress();
              pushToast({ title: 'Game Saved!', message: 'Campus progress saved to browser storage.', variant: 'info' });
              setActiveModal(null);
            }}
            className="w-full py-2.5 rounded-xl bg-emerald-900/50 hover:bg-emerald-800/70 border border-emerald-500/40 text-emerald-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Game
          </button>

          <button
            onClick={() => {
              saveProgress();
              setActiveModal(null);
              setScreen('menu');
            }}
            className="w-full py-2.5 rounded-xl bg-slate-900/90 hover:bg-rose-950/70 border border-slate-700 text-slate-300 hover:text-rose-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer mt-1"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
