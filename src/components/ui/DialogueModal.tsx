import React, { useEffect, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { NPCS } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';
import { DialogueOption } from '../../types/game';
import { soundManager } from '../../audio/SoundManager';

export const DialogueModal: React.FC = () => {
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setActiveMissionId = useGameStore((s) => s.setActiveMissionId);
  const pushToast = useGameStore((s) => s.pushToast);

  const npc = NPCS.find((n) => n.id === activeNpcId);
  const [speech, setSpeech] = useState(npc?.greeting ?? '');

  useEffect(() => {
    if (npc) setSpeech(npc.greeting);
  }, [npc]);

  if (!npc) return null;

  const handleOption = (opt: DialogueOption) => {
    soundManager.playClick();
    setSpeech(opt.reply);
    if (opt.action === 'open_canteen') {
      setTimeout(() => setActiveModal('canteen'), 280);
    } else if (opt.action === 'track_mission' && opt.missionId) {
      setActiveMissionId(opt.missionId);
      pushToast({
        title: 'Mission Waypoint Updated',
        message: 'Follow the golden sky beam & mini-map marker!',
        variant: 'info',
      });
    } else if (opt.action === 'close') {
      setTimeout(() => setActiveModal(null), 450);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-4 sm:p-8 bg-slate-950/35 backdrop-blur-[2px]">
      <div className="glass-gold rounded-3xl w-full max-w-2xl p-5 sm:p-6 animate-popIn">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg border border-white/25 shadow-lg"
              style={{ backgroundColor: npc.shirtColor }}
            >
              {npc.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white leading-tight">{npc.name}</h3>
              <span className="text-xs font-semibold text-amber-300">{npc.roleLabel}</span>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl hover:bg-slate-800/80 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 p-4 rounded-2xl bg-slate-950/65 border border-slate-700/60 text-slate-100 text-sm sm:text-base leading-relaxed flex gap-3">
          <MessageSquare className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p>“{speech}”</p>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {npc.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleOption(opt)}
              className="text-left px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 hover:border-amber-300 text-sm font-semibold text-slate-100 transition cursor-pointer"
            >
              ▸ {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
