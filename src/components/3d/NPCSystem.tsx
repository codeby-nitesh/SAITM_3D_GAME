import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NPCS } from '../../data/campusData';
import { NPCDefinition } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';

const SingleNPC: React.FC<{ npc: NPCDefinition }> = ({ npc }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const [showTag, setShowTag] = useState(false);

  const posRef = useRef(new THREE.Vector3(...npc.position));
  const patrolIdxRef = useRef(0);
  const walkCycleRef = useRef(Math.random() * 6);
  const checkTimerRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const [px, , pz] = useGameStore.getState().playerPos;
    const distToPlayer = Math.hypot(px - posRef.current.x, pz - posRef.current.z);

    // Update floating nameplate visibility
    checkTimerRef.current += dt;
    if (checkTimerRef.current > 0.25) {
      checkTimerRef.current = 0;
      const nearby = distToPlayer < 16;
      if (nearby !== showTag) setShowTag(nearby);
    }

    let moving = false;

    // Patrol walking (pause politely when player is right next to them)
    if (npc.patrolPoints && npc.patrolPoints.length > 1 && distToPlayer > 3.6) {
      const targetArr = npc.patrolPoints[patrolIdxRef.current];
      const dx = targetArr[0] - posRef.current.x;
      const dz = targetArr[2] - posRef.current.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.6) {
        patrolIdxRef.current = (patrolIdxRef.current + 1) % npc.patrolPoints.length;
      } else {
        const speed = 2.6;
        posRef.current.x += (dx / dist) * speed * dt;
        posRef.current.z += (dz / dist) * speed * dt;
        // Keep npc.position updated so interaction prompt follows patrolling NPCs
        npc.position[0] = posRef.current.x;
        npc.position[2] = posRef.current.z;
        moving = true;

        if (groupRef.current) {
          groupRef.current.rotation.y = Math.atan2(dx, dz);
        }
      }
    } else if (distToPlayer <= 5.5 && groupRef.current) {
      // Turn politely to face player
      const targetYaw = Math.atan2(px - posRef.current.x, pz - posRef.current.z);
      groupRef.current.rotation.y = targetYaw;
    }

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
    }

    if (moving) {
      walkCycleRef.current += dt * 7;
      const swing = Math.sin(walkCycleRef.current) * 0.45;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    } else {
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
    }
  });

  const badgeColor =
    npc.role === 'teacher'
      ? 'bg-indigo-600/90 border-indigo-300/40'
      : npc.role === 'guard'
      ? 'bg-sky-700/90 border-sky-300/40'
      : npc.role === 'canteen_staff'
      ? 'bg-amber-600/90 border-amber-300/40'
      : npc.role === 'librarian'
      ? 'bg-purple-600/90 border-purple-300/40'
      : 'bg-slate-900/85 border-slate-500/40';

  return (
    <group ref={groupRef} position={npc.position} rotation={[0, npc.rotationY ?? 0, 0]}>
      {/* Ground shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[0.48, 12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} />
      </mesh>

      {/* Realistic Proportioned NPC Human Body */}
      {/* Neck & Head */}
      <mesh position={[0, 1.46, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.062, 0.11, 10]} />
        <meshStandardMaterial color={npc.skinColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 1.62, 0.01]} scale={[0.92, 1.08, 0.98]} castShadow>
        <sphereGeometry args={[0.138, 16, 14]} />
        <meshStandardMaterial color={npc.skinColor} roughness={0.58} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.046, 1.64, 0.125]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshBasicMaterial color="#18181b" />
      </mesh>
      <mesh position={[0.046, 1.64, 0.125]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshBasicMaterial color="#18181b" />
      </mesh>
      {/* Hair / Security Cap */}
      <mesh position={[0, 1.66, -0.01]} scale={[0.98, 0.98, 1.02]}>
        <sphereGeometry args={[0.144, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={npc.role === 'guard' ? '#1e3a8a' : npc.hairColor} roughness={0.85} />
      </mesh>
      {/* Tapered Torso & Shoulders */}
      <mesh position={[0, 1.18, 0]} scale={[1.22, 1, 0.78]} castShadow>
        <cylinderGeometry args={[0.175, 0.14, 0.5, 14]} />
        <meshStandardMaterial color={npc.shirtColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.4, 0]} scale={[1.15, 0.55, 0.78]} castShadow>
        <sphereGeometry args={[0.195, 12, 10]} />
        <meshStandardMaterial color={npc.shirtColor} roughness={0.72} />
      </mesh>
      {/* Arms + Hands */}
      <mesh position={[-0.255, 1.14, 0]} castShadow>
        <capsuleGeometry args={[0.048, 0.44, 6, 8]} />
        <meshStandardMaterial color={npc.shirtColor} />
      </mesh>
      <mesh position={[-0.255, 0.88, 0.01]}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshStandardMaterial color={npc.skinColor} />
      </mesh>
      <mesh position={[0.255, 1.14, 0]} castShadow>
        <capsuleGeometry args={[0.048, 0.44, 6, 8]} />
        <meshStandardMaterial color={npc.shirtColor} />
      </mesh>
      <mesh position={[0.255, 0.88, 0.01]}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshStandardMaterial color={npc.skinColor} />
      </mesh>
      {/* Pelvis */}
      <mesh position={[0, 0.91, 0]}>
        <cylinderGeometry args={[0.155, 0.15, 0.14, 12]} />
        <meshStandardMaterial color={npc.pantsColor} />
      </mesh>
      {/* Legs + Shoes */}
      <mesh ref={leftLegRef} position={[-0.105, 0.46, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.72, 6, 8]} />
        <meshStandardMaterial color={npc.pantsColor} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.105, 0.46, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.72, 6, 8]} />
        <meshStandardMaterial color={npc.pantsColor} />
      </mesh>

      {/* Subtle Floating Nameplate when nearby */}
      {showTag && (
        <Html position={[0, 2.25, 0]} center distanceFactor={14} occlude={false}>
          <div
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white whitespace-nowrap border shadow-lg pointer-events-none ${badgeColor}`}
          >
            {npc.name}
          </div>
        </Html>
      )}
    </group>
  );
};

export const NPCSystem: React.FC = () => {
  return (
    <group>
      {NPCS.map((npc) => (
        <SingleNPC key={npc.id} npc={npc} />
      ))}
    </group>
  );
};
