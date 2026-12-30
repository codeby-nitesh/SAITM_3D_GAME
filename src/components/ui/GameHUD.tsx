import React, { useRef, useState } from 'react';
import {
  Cloud,
  CloudRain,
  Coins,
  Compass,
  Hand,
  Map as MapIcon,
  Moon,
  Pause,
  Sun,
  Target,
  Volume2,
  VolumeX,
  Zap,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Award,
  Gamepad2,
} from 'lucide-react';
import { MISSIONS } from '../../data/missionsData';
import {
  getLevelFromXP,
  getMissionProgressCount,
  useGameStore,
} from '../../store/useGameStore';
import { MiniMap } from './MiniMap';

function formatGameTime(hours: number): string {
  const h24 = Math.floor(hours) % 24;
  const mins = Math.floor((hours - Math.floor(hours)) * 60);
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${ampm}`;
}

export const GameHUD: React.FC = () => {
  const state = useGameStore();
  const {
    character,
    xp,
    coins,
    currentZoneName,
    timeOfDay,
    weather,
    muted,
    toggleMute,
    activeMissionId,
    completedMissions,
    nearbyInteractable,
    toasts,
    showMobileControls,
    mobileInput,
    footballGoals,
    basketballScores,
    cricketRuns,
    currentZoneId,
    setActiveModal,
    openMiniGames,
    setMobileMove,
    toggleMobileRun,
    requestMobileJump,
    requestMobileInteract,
  } = state;

  const [missionCollapsed, setMissionCollapsed] = useState(false);
  const joyBaseRef = useRef<HTMLDivElement>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyActiveRef = useRef(false);

  const levelInfo = getLevelFromXP(xp);
  const currentMission = MISSIONS.find((m) => m.id === activeMissionId) ?? MISSIONS[0];
  const missionDone = completedMissions.includes(currentMission.id);
  const missionCount = getMissionProgressCount(currentMission.id, state);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    setMobileMove(dx / maxR, -dy / maxR);
  };

  const resetJoystick = () => {
    joyActiveRef.current = false;
    setJoyKnob({ x: 0, y: 0 });
    setMobileMove(0, 0);
  };

  const inSportsZone =
    currentZoneId === 'football_ground' ||
    currentZoneId === 'basketball_court' ||
    currentZoneId === 'cricket_ground';

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none p-3 sm:p-4 flex flex-col justify-between">
      {/* === TOP BAR === */}
      <div className="flex items-start justify-between gap-3">
        {/* TOP LEFT: Player Name, Level, XP, Coins & Current Zone */}
        <div className="flex flex-col gap-2 pointer-events-auto max-w-[270px] sm:max-w-xs">
          <div className="glass-panel rounded-2xl p-3 flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-inner border border-white/20 shrink-0"
              style={{ backgroundColor: character.shirtColor }}
            >
              {levelInfo.level}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-white truncate">{character.name}</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 shrink-0">
                  <Coins className="w-3.5 h-3.5" />
                  {coins}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-300 mt-0.5">
                <span>Level {levelInfo.level}</span>
                <span className="text-sky-300 font-semibold">{xp} XP</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Current Zone Pill */}
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full glass-panel text-xs font-semibold text-amber-200">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            {currentZoneName}
          </div>

          {/* Collapsible Mission Panel */}
          <div className="glass-gold rounded-2xl p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setActiveModal('missions')}
                className="flex items-center gap-1.5 font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                <span>MISSIONS ({completedMissions.length}/{MISSIONS.length})</span>
              </button>
              <button
                onClick={() => setMissionCollapsed((v) => !v)}
                className="text-slate-300 hover:text-white p-0.5 cursor-pointer"
                aria-label="Toggle Mission Panel"
              >
                {missionCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {!missionCollapsed && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-[13px]">
                    M{currentMission.number}: {currentMission.title}
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">
                    {missionDone ? 'DONE ✓' : `${missionCount}/${currentMission.requiredCount}`}
                  </span>
                </div>
                <p className="text-slate-300 leading-snug text-[11px]">{currentMission.subtitle}</p>
                <div className="w-full h-1.5 bg-slate-900/90 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      missionDone ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.round((missionCount / currentMission.requiredCount) * 100))}%`,
                    }}
                  />
                </div>
                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Overall Campus Progress</span>
                  <span>{Math.round((completedMissions.length / MISSIONS.length) * 100)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER TOASTS + SPORTS SCOREBOARD */}
        <div className="hidden md:flex flex-col items-center gap-2 max-w-md">
          {inSportsZone && (
            <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-4 text-xs font-bold">
              <span className="text-emerald-400">⚽ Goals: {footballGoals}</span>
              <span className="text-orange-400">🏀 Hoops: {basketballScores}</span>
              <span className="text-yellow-300">🏏 Runs: {cricketRuns}</span>
            </div>
          )}

          {toasts.map((t) => (
            <div
              key={t.id}
              className={`animate-popIn px-4 py-2.5 rounded-xl border shadow-xl text-center ${
                t.variant === 'mission' || t.variant === 'achievement'
                  ? 'glass-gold text-amber-100'
                  : t.variant === 'sport'
                  ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-100'
                  : 'glass-panel text-white'
              }`}
            >
              <div className="font-extrabold text-sm flex items-center justify-center gap-1.5">
                {t.variant === 'achievement' && <Award className="w-4 h-4 text-amber-400" />}
                {t.title}
              </div>
              <div className="text-xs text-slate-200 mt-0.5">{t.message}</div>
            </div>
          ))}
        </div>

        {/* TOP RIGHT: Mini-Map, In-Game Time, Weather, Audio & Quick Pause */}
        <div className="flex flex-col items-end gap-2.5 pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="glass-panel rounded-full px-3 py-1.5 flex items-center gap-2.5 text-xs font-semibold">
              <span className="flex items-center gap-1 text-amber-300">
                {isNight ? <Moon className="w-3.5 h-3.5 text-sky-300" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
                {formatGameTime(timeOfDay)}
              </span>
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1 capitalize text-slate-200">
                {weather === 'rainy' ? (
                  <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                ) : weather === 'cloudy' ? (
                  <Cloud className="w-3.5 h-3.5 text-slate-300" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-yellow-300" />
                )}
                {weather}
              </span>
            </div>

            <button
              onClick={toggleMute}
              className="glass-panel p-2 rounded-full text-slate-200 hover:text-amber-300 cursor-pointer"
              title={muted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setActiveModal('pause')}
              className="glass-panel p-2 rounded-full text-slate-200 hover:text-amber-300 cursor-pointer"
              title="Pause Game (ESC)"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          <MiniMap />
        </div>
      </div>

      {/* === CENTER INTERACTION PROMPT === */}
      <div className="flex flex-col items-center gap-2 mb-2">
        {nearbyInteractable && (
          <button
            onClick={requestMobileInteract}
            className="pointer-events-auto animate-popIn glass-gold px-5 py-2.5 rounded-full flex items-center gap-3 hover:scale-105 transition cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center shadow">
              E
            </span>
            <div className="text-left">
              <div className="text-sm font-bold text-white leading-tight">{nearbyInteractable.label}</div>
              {nearbyInteractable.sublabel && (
                <div className="text-[11px] text-amber-300 leading-tight">{nearbyInteractable.sublabel}</div>
              )}
            </div>
          </button>
        )}
      </div>

      {/* === BOTTOM BAR: Mobile Controls / Desktop Controls + Action Buttons === */}
      <div className="flex items-end justify-between gap-3">
        {/* BOTTOM LEFT: Virtual Joystick (Mobile) OR Controls Legend (Desktop) */}
        <div className="pointer-events-auto">
          {showMobileControls ? (
            <div
              ref={joyBaseRef}
              onPointerDown={(e) => {
                joyActiveRef.current = true;
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                updateJoystick(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (joyActiveRef.current) updateJoystick(e.clientX, e.clientY);
              }}
              onPointerUp={resetJoystick}
              onPointerCancel={resetJoystick}
              className="w-32 h-32 rounded-full glass-panel border-2 border-white/20 relative flex items-center justify-center touch-none"
            >
              <div className="w-12 h-12 rounded-full border border-white/15" />
              <div
                className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg absolute border-2 border-white/70"
                style={{
                  transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
                }}
              />
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl glass-panel text-[11px] text-slate-300">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-bold">WASD</kbd> Move
              <span className="text-slate-600">•</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-bold">SHIFT</kbd> Run
              <span className="text-slate-600">•</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-bold">SPACE</kbd> Jump
              <span className="text-slate-600">•</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-bold">Drag</kbd> 360° Look
              <span className="text-slate-600">•</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-bold">Scroll</kbd> Zoom
            </div>
          )}
        </div>

        {/* BOTTOM RIGHT: Action Buttons (Games, Map, Run, Jump, Interact) */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            onClick={() => {
              const ctxGame =
                currentZoneId === 'football_ground'
                  ? 'penalty'
                  : currentZoneId === 'cricket_ground'
                  ? 'cricket'
                  : 'hub';
              openMiniGames(ctxGame);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 border border-indigo-300/40 shadow-[0_0_18px_rgba(99,102,241,0.45)] text-xs font-extrabold text-white cursor-pointer"
            title="Open Campus Mini-Games Arcade (G)"
          >
            <Gamepad2 className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Games [G]</span>
          </button>

          <button
            onClick={() => setActiveModal('map')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl glass-panel hover:border-emerald-400/60 text-xs font-bold text-slate-100 cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-emerald-400" />
            Map
          </button>

          <button
            onClick={toggleMobileRun}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center gap-0.5 font-bold text-[10px] transition cursor-pointer ${
              mobileInput.running
                ? 'bg-sky-500 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                : 'glass-panel text-slate-200 hover:border-sky-400/60'
            }`}
            title="Toggle Sprint (SHIFT)"
          >
            <Zap className="w-4 h-4" />
            RUN
          </button>

          <button
            onClick={requestMobileJump}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl glass-panel hover:border-amber-400/60 flex flex-col items-center justify-center gap-0.5 font-bold text-[10px] text-white active:scale-95 transition cursor-pointer"
            title="Jump (SPACE)"
          >
            <ArrowUp className="w-4 h-4 text-amber-400" />
            JUMP
          </button>

          <button
            onClick={requestMobileInteract}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-0.5 font-extrabold text-[11px] active:scale-95 transition cursor-pointer ${
              nearbyInteractable
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.55)]'
                : 'glass-panel text-slate-300'
            }`}
            title="Interact (E)"
          >
            <Hand className="w-5 h-5" />
            USE
          </button>
        </div>
      </div>
    </div>
  );
};
