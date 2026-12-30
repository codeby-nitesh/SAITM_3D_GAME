import React, { useState } from 'react';
import { Award, CheckCircle2, MapPin, Navigation, Target, X } from 'lucide-react';
import { ACHIEVEMENTS, MISSIONS } from '../../data/missionsData';
import { CAMPUS_LOCATIONS } from '../../data/campusData';
import { getMissionProgressCount, useGameStore } from '../../store/useGameStore';

export const MissionsModal: React.FC = () => {
  const state = useGameStore();
  const {
    activeMissionId,
    completedMissions,
    unlockedBadges,
    screen,
    setActiveMissionId,
    setActiveModal,
    teleportTo,
    continueGame,
  } = state;

  const [tab, setTab] = useState<'missions' | 'badges'>('missions');

  const handleTrackAndClose = (id: string) => {
    setActiveMissionId(id);
    setActiveModal(null);
  };

  const handleGoToMission = (locationId: string) => {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    if (screen === 'menu') continueGame();
    teleportTo(loc.spawnPoint, loc.name);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-4xl max-h-[88vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">Campus Missions & Badges</h2>
              <p className="text-xs text-slate-400">
                Completed {completedMissions.length} of {MISSIONS.length} SAITM Missions • {unlockedBadges.length}{' '}
                Badges Unlocked
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-900 rounded-xl p-1 border border-slate-700 text-xs font-bold">
              <button
                onClick={() => setTab('missions')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  tab === 'missions' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                Missions ({MISSIONS.length})
              </button>
              <button
                onClick={() => setTab('badges')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  tab === 'badges' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                Badges ({unlockedBadges.length}/{ACHIEVEMENTS.length})
              </button>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {tab === 'missions' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                const active = activeMissionId === m.id;
                const count = getMissionProgressCount(m.id, state);
                const pct = Math.min(100, Math.round((count / m.requiredCount) * 100));

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                      done
                        ? 'bg-emerald-950/35 border-emerald-500/40'
                        : active
                        ? 'glass-gold'
                        : 'bg-slate-900/70 border-slate-700/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                          Mission {m.number}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" /> Completed
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-sky-300">
                            +{m.xpReward} XP • +{m.coinsReward} Coins
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-base text-white mt-1">{m.title}</h3>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{m.description}</p>
                      <p className="text-[11px] text-amber-200/80 mt-2 italic">Hint: {m.hint}</p>

                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                          <span>Progress</span>
                          <span>
                            {count} / {m.requiredCount}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${done ? 'bg-emerald-400' : 'bg-amber-400'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {!done && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          onClick={() => handleTrackAndClose(m.id)}
                          className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {active ? 'Tracking Active' : 'Track Mission'}
                        </button>
                        <button
                          onClick={() => handleGoToMission(m.targetLocationId)}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                          title="Fast Travel Near Objective"
                        >
                          <Navigation className="w-3.5 h-3.5 text-sky-400" /> Go
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {ACHIEVEMENTS.map((badge) => {
                const unlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-2xl border text-center flex flex-col items-center gap-2 ${
                      unlocked
                        ? 'glass-gold'
                        : 'bg-slate-900/50 border-slate-800 opacity-55 grayscale'
                    }`}
                  >
                    <div className="text-4xl">{badge.icon}</div>
                    <div className="font-bold text-sm text-white flex items-center gap-1">
                      {unlocked && <Award className="w-3.5 h-3.5 text-amber-400" />}
                      {badge.title}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">{badge.description}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
