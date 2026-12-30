import React, { useState } from 'react';
import { Compass, MapPin, Navigation, X, CheckCircle2 } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';
import { CampusLocation } from '../../types/game';

export const FullMapModal: React.FC = () => {
  const playerPos = useGameStore((s) => s.playerPos);
  const visitedLocations = useGameStore((s) => s.visitedLocations);
  const waypoint = useGameStore((s) => s.waypoint);
  const screen = useGameStore((s) => s.screen);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const continueGame = useGameStore((s) => s.continueGame);

  const [selected, setSelected] = useState<CampusLocation>(CAMPUS_LOCATIONS[2]);

  // Convert world X (-125..125) and Z (-120..115) into SVG percentage
  const toPercent = (x: number, z: number) => ({
    left: `${((x + 125) / 250) * 100}%`,
    top: `${((z + 120) / 235) * 100}%`,
  });

  const playerStyle = toPercent(playerPos[0], playerPos[2]);

  const handleFastTravel = (loc: CampusLocation) => {
    if (screen === 'menu') {
      continueGame();
    }
    teleportTo(loc.spawnPoint, loc.name);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">SAITM Interactive Campus Map</h2>
              <p className="text-xs text-slate-400">
                Click any landmark to inspect, set a sky waypoint beacon, or Fast Travel immediately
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
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-y-auto">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-2 p-5">
            <div className="relative w-full aspect-[1.08] rounded-2xl bg-[#11241b] border border-slate-700 overflow-hidden shadow-inner">
              {/* Road Grid Overlay */}
              <div className="absolute left-1/2 top-[15%] bottom-[4%] w-3 -translate-x-1/2 bg-slate-600/70" />
              <div className="absolute left-[10%] right-[10%] top-[22%] h-2.5 bg-slate-600/70" />
              <div className="absolute left-[8%] right-[8%] top-[44%] h-2.5 bg-slate-600/70" />
              <div className="absolute left-[8%] right-[8%] top-[76%] h-2.5 bg-slate-600/70" />
              <div className="absolute left-[27%] top-[22%] bottom-[22%] w-2 bg-slate-600/70" />
              <div className="absolute left-[72%] top-[22%] bottom-[22%] w-2 bg-slate-600/70" />

              {/* Zone Watermark Labels */}
              <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.25em] text-cyan-300/60">
                NORTH — HOSTEL AVENUE
              </span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.25em] text-amber-300/60">
                SOUTH — MAIN GATE & SPORTS
              </span>

              {/* Location Pins */}
              {CAMPUS_LOCATIONS.map((loc) => {
                const pos = toPercent(loc.position[0], loc.position[2]);
                const visited = visitedLocations.includes(loc.id);
                const isSelected = selected.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    onClick={() => setSelected(loc)}
                    style={{ left: pos.left, top: pos.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer transition-transform ${
                      isSelected ? 'scale-115 z-20' : 'hover:scale-110 z-10'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 shadow-lg ${
                        isSelected ? 'border-white ring-4 ring-amber-400/50' : 'border-slate-950'
                      }`}
                      style={{ backgroundColor: loc.color }}
                    />
                    <span
                      className={`mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900/90 text-slate-100 border border-slate-700/80'
                      }`}
                    >
                      {loc.shortName} {visited ? '✓' : ''}
                    </span>
                  </button>
                );
              })}

              {/* Player Live Position Dot */}
              <div
                style={{ left: playerStyle.left, top: playerStyle.top }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
              >
                <span className="block w-4 h-4 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_14px_#38bdf8] animate-pulse" />
              </div>
            </div>
          </div>

          {/* Right Inspector Panel */}
          <div className="p-5 border-t lg:border-t-0 lg:border-l border-slate-700/60 flex flex-col justify-between gap-4 bg-slate-900/40">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-slate-950"
                  style={{ backgroundColor: selected.color }}
                >
                  {selected.category}
                </span>
                {visitedLocations.includes(selected.id) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Discovered
                  </span>
                )}
              </div>

              <h3 className="font-display font-bold text-2xl text-white mt-3">{selected.name}</h3>
              <p className="text-xs font-semibold text-amber-300 mt-0.5">{selected.subtitle}</p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">{selected.description}</p>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  onClick={() => handleFastTravel(selected)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  Fast Travel Here
                </button>
                <button
                  onClick={() => {
                    setWaypoint({ position: selected.spawnPoint, label: selected.name });
                    setActiveModal(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-amber-400" />
                  Set Golden Sky Waypoint
                </button>
                {waypoint && (
                  <button
                    onClick={() => setWaypoint(null)}
                    className="text-xs text-slate-400 hover:text-rose-300 py-1 cursor-pointer"
                  >
                    Clear Active Waypoint ({waypoint.label})
                  </button>
                )}
              </div>
            </div>

            {/* Quick Location List */}
            <div className="border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Discovered: {visitedLocations.length} / {CAMPUS_LOCATIONS.length} Locations
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                {CAMPUS_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => setSelected(loc)}
                    className={`text-left px-2.5 py-1.5 rounded-lg text-xs truncate cursor-pointer ${
                      selected.id === loc.id
                        ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200 font-semibold'
                        : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    {loc.shortName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
