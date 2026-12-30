import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLLECTIBLES } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';
import { getSignTexture } from '../../utils/textures';

const FloatingCollectible: React.FC<{
  position: [number, number, number];
  kind: 'book' | 'crest';
}> = ({ position, kind }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t * 2.8 + position[0]) * 0.22;
      ref.current.rotation.y = t * 1.8;
    }
  });

  return (
    <group ref={ref} position={position}>
      {kind === 'book' ? (
        <mesh castShadow>
          <boxGeometry args={[0.58, 0.74, 0.16]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#a78bfa"
            emissiveIntensity={1.4}
            roughness={0.25}
          />
        </mesh>
      ) : (
        <mesh castShadow>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={1.6}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
        <ringGeometry args={[0.45, 0.65, 24]} />
        <meshBasicMaterial
          color={kind === 'book' ? '#c4b5fd' : '#fde047'}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export const WorldInteractables: React.FC = () => {
  const collectedIds = useGameStore((s) => s.collectedIds);
  const completedMissions = useGameStore((s) => s.completedMissions);
  const waypoint = useGameStore((s) => s.waypoint);
  const arcadeSignTex = useMemo(
    () => getSignTexture('SAITM ARCADE', 'PRESS E • 4 MINI-GAMES', '#312e81', '#fde047'),
    []
  );

  const beaconRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const s = 0.85 + Math.sin(clock.getElapsedTime() * 4) * 0.15;
      beaconRef.current.scale.set(s, 1, s);
    }
  });

  return (
    <group>
      {/* Hidden Books (Library) & Golden Crests (Campus Secrets) */}
      {COLLECTIBLES.map((item) => {
        if (collectedIds.includes(item.id)) return null;
        return <FloatingCollectible key={item.id} position={item.position} kind={item.kind} />;
      })}

      {/* Mission 1 Glowing Classroom A-101 Check-in Ring */}
      {!completedMissions.includes('mission_classroom') && (
        <group position={[-7.2, 0.16, -42.5]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.3, 28]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}

      {/* Temple Bell Interaction Ring */}
      {!completedMissions.includes('mission_temple') && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-76.2, 0.85, 20]}>
          <ringGeometry args={[0.9, 1.3, 28]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Canteen Counter Interaction Ring */}
      {!completedMissions.includes('mission_canteen') && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[38.5, 0.15, 16]}>
          <ringGeometry args={[0.9, 1.3, 28]} />
          <meshBasicMaterial color="#f472b6" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* 3D Glowing SAITM Arcade Kiosk right beside Central Quad */}
      <group position={[9.5, 0, 22]} rotation={[0, -Math.PI / 4, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 2.4, 1.1]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.4} metalness={0.35} />
        </mesh>
        {/* Glowing Arcade Screen */}
        <mesh position={[0, 1.55, 0.57]}>
          <planeGeometry args={[1.35, 0.95]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#6366f1"
            emissiveIntensity={1.25}
            roughness={0.2}
          />
        </mesh>
        {/* Arcade Joystick Deck */}
        <mesh position={[0, 0.98, 0.68]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[1.5, 0.18, 0.42]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {/* Illuminated Top Marquee */}
        <mesh position={[0, 2.65, 0.58]}>
          <planeGeometry args={[2.1, 0.58]} />
          <meshStandardMaterial
            map={arcadeSignTex}
            emissiveMap={arcadeSignTex}
            emissive="#ffffff"
            emissiveIntensity={0.95}
            roughness={0.8}
          />
        </mesh>
        {/* Ground Glow Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0.8]}>
          <ringGeometry args={[0.95, 1.25, 24]} />
          <meshBasicMaterial color="#818cf8" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Sky Waypoint Beacon Beam */}
      {waypoint && (
        <group position={[waypoint.position[0], 0, waypoint.position[2]]}>
          <mesh ref={beaconRef} position={[0, 26, 0]}>
            <cylinderGeometry args={[0.38, 0.9, 52, 16, 1, true]} />
            <meshBasicMaterial
              color="#f59e0b"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.18, 0]}>
            <ringGeometry args={[1.2, 1.8, 28]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};
