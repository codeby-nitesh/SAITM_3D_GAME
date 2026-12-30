import React from 'react';
import { Check, User, X, Backpack } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

const SHIRT_COLORS = ['#2563eb', '#dc2626', '#10b981', '#7c3aed', '#f59e0b', '#ec4899', '#0f172a', '#0ea5e9'];
const PANTS_COLORS = ['#1e293b', '#334155', '#1e3a8a', '#3f3f46', '#78350f', '#0f172a'];
const HAIR_COLORS = ['#1c1917', '#451a03', '#78350f', '#52525b', '#9a3412'];
const SKIN_COLORS = ['#f3cfb3', '#e0ac7c', '#d99b66', '#c68642', '#9c6234'];

export const CharacterModal: React.FC = () => {
  const character = useGameStore((s) => s.character);
  const updateCharacter = useGameStore((s) => s.updateCharacter);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-popIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">Customize Your SAITM Student</h2>
              <p className="text-xs text-slate-400">Choose Male or Female character, outfit colors & name</p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-6 overflow-y-auto">
          {/* Stylized Live Preview Card */}
          <div className="md:col-span-2 rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-950/90 border border-slate-700/80 p-5 flex flex-col items-center justify-center">
            <div className="relative w-32 h-52 flex flex-col items-center justify-center">
              {/* Hair + Head */}
              <div
                className="w-14 h-14 rounded-full relative z-10 border-2 border-black/20 shadow-lg flex items-center justify-center"
                style={{ backgroundColor: character.skinColor }}
              >
                <div
                  className="absolute -top-1.5 left-0 right-0 h-7 rounded-t-full"
                  style={{ backgroundColor: character.hairColor }}
                />
                {character.gender === 'female' && (
                  <div
                    className="absolute top-3 -right-2.5 w-4 h-12 rounded-full -z-10"
                    style={{ backgroundColor: character.hairColor }}
                  />
                )}
                <div className="flex gap-3 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                </div>
              </div>

              {/* Torso + Backpack */}
              <div className="relative mt-1 flex items-start justify-center">
                {character.hasBackpack && (
                  <div className="absolute -right-3 top-1 w-4 h-14 rounded-md bg-slate-800 border border-slate-600" />
                )}
                <div
                  className={`${character.gender === 'female' ? 'w-14' : 'w-16'} h-16 rounded-xl shadow-lg flex flex-col items-center pt-2 relative`}
                  style={{ backgroundColor: character.shirtColor }}
                >
                  <div className="w-3 h-4 rounded-sm bg-amber-400 border border-amber-200/70" title="SAITM ID" />
                </div>
              </div>

              {/* Legs */}
              <div className="flex gap-2 mt-1">
                <div className="w-5 h-16 rounded-b-lg shadow" style={{ backgroundColor: character.pantsColor }} />
                <div className="w-5 h-16 rounded-b-lg shadow" style={{ backgroundColor: character.pantsColor }} />
              </div>
            </div>

            <div className="mt-3 text-center">
              <div className="font-bold text-white text-base">{character.name || 'SAITM Explorer'}</div>
              <div className="text-xs text-amber-300 capitalize">
                {character.gender} Student • {character.hasBackpack ? 'With Backpack' : 'No Backpack'}
              </div>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="md:col-span-3 space-y-4">
            {/* Student Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Player Name
              </label>
              <input
                type="text"
                maxLength={22}
                value={character.name}
                onChange={(e) => updateCharacter({ name: e.target.value })}
                placeholder="Enter your name..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-white text-sm font-semibold"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Character Style
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => updateCharacter({ gender: g })}
                    className={`py-2.5 rounded-xl font-bold text-sm capitalize border transition cursor-pointer ${
                      character.gender === g
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-900/70 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {g === 'male' ? '👦 Male Student' : '👧 Female Student'}
                  </button>
                ))}
              </div>
            </div>

            {/* Hoodie / Shirt Color */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                College Hoodie / Shirt
              </label>
              <div className="flex flex-wrap gap-2">
                {SHIRT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => updateCharacter({ shirtColor: c })}
                    style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition ${
                      character.shirtColor === c ? 'border-white scale-110 ring-2 ring-amber-400' : 'border-slate-700'
                    }`}
                  >
                    {character.shirtColor === c && <Check className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Pants & Skin & Hair */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Trousers
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PANTS_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateCharacter({ pantsColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        character.pantsColor === c ? 'border-amber-400 scale-110' : 'border-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Skin Tone
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SKIN_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateCharacter({ skinColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        character.skinColor === c ? 'border-amber-400 scale-110' : 'border-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Hair Color
                </label>
                <div className="flex gap-1.5">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateCharacter({ hairColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        character.hairColor === c ? 'border-amber-400 scale-110' : 'border-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => updateCharacter({ hasBackpack: !character.hasBackpack })}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                  character.hasBackpack
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                <Backpack className="w-4 h-4" />
                Backpack: {character.hasBackpack ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-700/60 flex justify-end">
          <button
            onClick={() => setActiveModal(null)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm cursor-pointer"
          >
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
};
