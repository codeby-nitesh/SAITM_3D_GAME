import React from 'react';
import { CampusScene } from './components/3d/CampusScene';
import { MainMenu } from './components/ui/MainMenu';
import { GameHUD } from './components/ui/GameHUD';
import { FullMapModal } from './components/ui/FullMapModal';
import { DialogueModal } from './components/ui/DialogueModal';
import { CanteenModal } from './components/ui/CanteenModal';
import { CharacterModal } from './components/ui/CharacterModal';
import { MissionsModal } from './components/ui/MissionsModal';
import { SettingsModal } from './components/ui/SettingsModal';
import { PauseModal } from './components/ui/PauseModal';
import { MiniGamesModal } from './components/ui/MiniGamesModal';
import { useGameStore } from './store/useGameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const activeModal = useGameStore((s) => s.activeModal);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Live 3D SAITM Open-World Campus */}
      <CampusScene />

      {/* Main Menu or Live Gameplay HUD */}
      {screen === 'menu' ? <MainMenu /> : <GameHUD />}

      {/* Interactive Modals */}
      {activeModal === 'map' && <FullMapModal />}
      {activeModal === 'dialogue' && <DialogueModal />}
      {activeModal === 'canteen' && <CanteenModal />}
      {activeModal === 'character' && <CharacterModal />}
      {activeModal === 'missions' && <MissionsModal />}
      {activeModal === 'settings' && <SettingsModal />}
      {activeModal === 'pause' && <PauseModal />}
      {activeModal === 'games' && <MiniGamesModal />}
    </div>
  );
}

export default App;
