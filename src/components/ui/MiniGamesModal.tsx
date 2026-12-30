import React from 'react';
import { ArrowLeft, Gamepad2, Trophy, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameId } from '../../types/game';
import { PenaltyShootoutGame } from '../games/PenaltyShootoutGame';
import { SuperOverCricketGame } from '../games/SuperOverCricketGame';
import { CampusDashGame } from '../games/CampusDashGame';
import { TechTriviaGame } from '../games/TechTriviaGame';

interface ArcadeCard {
  id: Exclude<MiniGameId, 'hub'>;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  gradient: string;
  unit: string;
}

const ARCADE_GAMES: ArcadeCard[] = [
  {
    id: 'dash',
    title: 'SAITM Bus Dash',
    subtitle: '3-lane 60fps runner! Dodge yellow SAITM buses & cones on your way to 8:30 AM class while grabbing coins & chai.',
    emoji: '🚌',
    badge: 'ENDLESS RUNNER',
    gradient: 'from-amber-500/25 via-orange-600/20 to-slate-900',
    unit: 'm',
  },
  {
    id: 'penalty',
    title: 'Penalty Shootout',
    subtitle: 'Aim at 5 corners, time the green power sweet spot, and beat the diving goalkeeper in a 5-kick football thriller!',
    emoji: '⚽',
    badge: 'SPORTS CHALLENGE',
    gradient: 'from-emerald-500/25 via-green-700/20 to-slate-900',
    unit: '/5 Goals',
  },
  {
    id: 'cricket',
    title: 'Super Over Cricket',
    subtitle: '6 balls, express pace & googly spin — time your swing at the gold crease to smash massive 6s and 4s!',
    emoji: '🏏',
    badge: 'SAITM PREMIER LEAGUE',
    gradient: 'from-sky-500/25 via-emerald-700/20 to-slate-900',
    unit: ' Runs',
  },
  {
    id: 'trivia',
    title: 'Tech Fest Quiz Blitz',
    subtitle: '12-second timer per question! Test your CSE, AI, 3D Graphics & SAITM Campus IQ with streak multipliers.',
    emoji: '💻',
    badge: 'BRAIN CHALLENGE',
    gradient: 'from-indigo-500/25 via-purple-700/20 to-slate-900',
    unit: ' pts',
  },
];

export const MiniGamesModal: React.FC = () => {
  const activeMiniGame = useGameStore((s) => s.activeMiniGame);
  const highScores = useGameStore((s) => s.miniGameHighScores);
  const setActiveMiniGame = useGameStore((s) => s.setActiveMiniGame);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const activeMeta = ARCADE_GAMES.find((g) => g.id === activeMiniGame);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-gradient-to-r from-indigo-950/70 via-slate-900/70 to-amber-950/50">
          <div className="flex items-center gap-3">
            {activeMiniGame !== 'hub' ? (
              <button
                onClick={() => setActiveMiniGame('hub')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 cursor-pointer"
                title="Back to Arcade Hub"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
                <Gamepad2 className="w-5 h-5" />
              </div>
            )}
            <div>
              <h2 className="font-display font-bold text-xl text-white">
                {activeMeta ? `${activeMeta.emoji} ${activeMeta.title}` : 'SAITM Campus Mini-Games Arcade'}
              </h2>
              <p className="text-xs text-slate-300">
                {activeMeta
                  ? 'Earn XP, SAITM Coins & set new campus high scores!'
                  : 'Play 4 exciting campus mini-games anytime to earn XP, Coins & beat your records'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {activeMiniGame === 'hub' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ARCADE_GAMES.map((g) => {
                const best = highScores[g.id] ?? 0;
                return (
                  <button
                    key={g.id}
                    onClick={() => setActiveMiniGame(g.id)}
                    className={`text-left p-5 rounded-2xl border border-slate-700/80 hover:border-amber-400/70 bg-gradient-to-br ${g.gradient} transition transform hover:-translate-y-1 flex flex-col justify-between gap-4 cursor-pointer group`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-4xl group-hover:scale-110 transition-transform">{g.emoji}</span>
                        <span className="px-2.5 py-1 rounded-full bg-slate-950/70 border border-white/15 text-[10px] font-extrabold tracking-wider text-amber-300">
                          {g.badge}
                        </span>
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-white mt-3">{g.title}</h3>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{g.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" /> Best: {best}
                        {g.unit}
                      </span>
                      <span className="px-3.5 py-1.5 rounded-xl bg-amber-500 group-hover:bg-amber-400 text-slate-950 font-black text-xs">
                        PLAY NOW →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeMiniGame === 'penalty' && <PenaltyShootoutGame />}
          {activeMiniGame === 'cricket' && <SuperOverCricketGame />}
          {activeMiniGame === 'dash' && <CampusDashGame />}
          {activeMiniGame === 'trivia' && <TechTriviaGame />}
        </div>
      </div>
    </div>
  );
};
