import React from 'react';
import {
  Cloud,
  CloudRain,
  Gamepad2,
  Monitor,
  RotateCcw,
  Save,
  Settings,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { GraphicsQuality, WeatherType } from '../../types/game';

export const SettingsModal: React.FC = () => {
  const {
    muted,
    volume,
    timeOfDay,
    autoTimeCycle,
    weather,
    graphicsQuality,
    showMobileControls,
    toggleMute,
    setVolume,
    setTimeOfDay,
    setAutoTimeCycle,
    setWeather,
    setGraphicsQuality,
    setShowMobileControls,
    saveProgress,
    resetProgress,
    pushToast,
    setActiveModal,
  } = useGameStore();

  const handleSave = () => {
    saveProgress();
    pushToast({ title: 'Progress Saved', message: 'Your SAITM Campus save has been stored locally.', variant: 'info' });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">Game Settings</h2>
              <p className="text-xs text-slate-400">Audio, Day/Night Cycle, Weather, Graphics & Controls</p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings List */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Audio */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
                Sound & Campus Ambience
              </span>
              <button
                onClick={toggleMute}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  muted ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                {muted ? 'Muted' : 'Audio On'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-24">Master Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 accent-amber-400"
              />
              <span className="text-xs font-bold text-white w-10 text-right">{Math.round(volume * 100)}%</span>
            </div>
          </div>

          {/* Day/Night & Weather */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" />
                Time of Day & Weather
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoTimeCycle}
                  onChange={(e) => setAutoTimeCycle(e.target.checked)}
                  className="accent-amber-400"
                />
                Auto Day/Night Cycle
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '🌅 Dawn', h: 6.5 },
                { label: '☀️ Noon', h: 12.0 },
                { label: '🌇 Sunset', h: 17.6 },
                { label: '🌙 Night', h: 21.5 },
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => setTimeOfDay(p.h)}
                  className="py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold text-slate-200 transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-24">Clock Slider</span>
              <input
                type="range"
                min={0}
                max={23.9}
                step={0.1}
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                className="flex-1 accent-amber-400"
              />
              <span className="text-xs font-bold text-amber-300 w-12 text-right">
                {Math.floor(timeOfDay).toString().padStart(2, '0')}:00
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {(['sunny', 'cloudy', 'rainy'] as WeatherType[]).map((w) => (
                <button
                  key={w}
                  onClick={() => setWeather(w)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize flex items-center justify-center gap-1.5 border cursor-pointer ${
                    weather === w
                      ? 'bg-sky-500 text-slate-950 border-sky-300'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700'
                  }`}
                >
                  {w === 'sunny' ? <Sun className="w-3.5 h-3.5" /> : w === 'cloudy' ? <Cloud className="w-3.5 h-3.5" /> : <CloudRain className="w-3.5 h-3.5" />}
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics & Controls */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="font-bold text-sm text-white flex items-center gap-2">
              <Monitor className="w-4 h-4 text-sky-400" />
              Graphics Quality & Mobile HUD
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => setGraphicsQuality(q)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                    graphicsQuality === q
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {q} Quality
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-300 flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-emerald-400" />
                On-Screen Touch Joystick
              </span>
              <button
                onClick={() => setShowMobileControls(!showMobileControls)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  showMobileControls ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {showMobileControls ? 'Visible' : 'Hidden'}
              </button>
            </div>
          </div>

          {/* Save Management */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              onClick={handleSave}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Progress Now
            </button>
            <button
              onClick={() => {
                resetProgress();
                setActiveModal(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
