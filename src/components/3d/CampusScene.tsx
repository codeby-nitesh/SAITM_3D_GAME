import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACADEMIC_BLOCKS, HOSTELS } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';
import { SkyAndWeather } from './SkyAndWeather';
import { CampusGround } from './CampusGround';
import { AcademicBlock } from './AcademicBlock';
import { CollegeTemple } from './CollegeTemple';
import { HostelBuilding } from './HostelBuilding';
import { LibraryBuilding } from './LibraryBuilding';
import { CanteenBuilding } from './CanteenBuilding';
import { SportsGrounds } from './SportsGrounds';
import { PlayerCharacter } from './PlayerCharacter';
import { NPCSystem } from './NPCSystem';
import { WorldInteractables } from './WorldInteractables';

export const CampusScene: React.FC = () => {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const dpr: [number, number] =
    graphicsQuality === 'high' ? [1, 1.75] : graphicsQuality === 'medium' ? [1, 1.25] : [0.75, 1];

  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas
        shadows={graphicsQuality !== 'low'}
        dpr={dpr}
        camera={{ fov: 55, near: 0.25, far: 380, position: [0, 12, 108] }}
        gl={{ antialias: graphicsQuality !== 'low', powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <SkyAndWeather />
          <CampusGround />

          {/* Five Academic Blocks (A–E) */}
          {ACADEMIC_BLOCKS.map((block) => (
            <AcademicBlock key={block.id} spec={block} />
          ))}

          {/* SAITM College Temple */}
          <CollegeTemple />

          {/* Three Campus Hostels */}
          {HOSTELS.map((hostel) => (
            <HostelBuilding key={hostel.id} spec={hostel} />
          ))}

          {/* Library & Canteen */}
          <LibraryBuilding />
          <CanteenBuilding />

          {/* Three Interactive Sports Playgrounds */}
          <SportsGrounds />

          {/* Playable 3rd-Person Student Character & Controls */}
          <PlayerCharacter />

          {/* Walking & Interactive Campus NPCs */}
          <NPCSystem />

          {/* Collectibles, Checkpoints & Waypoint Beacon */}
          <WorldInteractables />
        </Suspense>
      </Canvas>
    </div>
  );
};
