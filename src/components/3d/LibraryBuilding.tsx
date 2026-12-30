import React, { useMemo } from 'react';
import { getRedBrickTexture, getSignTexture } from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

export const LibraryBuilding: React.FC = () => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const brickTex = useMemo(() => getRedBrickTexture(false), []);
  const signTex = useMemo(
    () => getSignTexture('LIBRARY', '', '#991b1b', '#fef08a'),
    []
  );

  // Center: [-34, 0, 16], width(X)=24, depth(Z)=18, height=7.2, Open East door at x=+12 (local)
  const w = 24;
  const d = 18;
  const h = 7.2;
  const hw = w / 2;
  const hd = d / 2;
  const t = 0.55;
  const doorHalf = 2.6;
  const sideZ = hd - doorHalf;

  const shelfRows = [-7.5, -3.5, 0.5];
  const bookColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <group position={[-34, 0, 16]}>
      {/* Warm Wood-Tone Interior Floor */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[w + 0.6, 0.12, d + 0.6]} />
        <meshStandardMaterial color="#d6c3a5" roughness={0.65} />
      </mesh>

      {/* Walls (West, North, South, East with wide central open entrance) — Cohesive SAITM Red Brick */}
      <mesh position={[-hw + t / 2, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[t, h, d]} />
        <meshStandardMaterial map={brickTex} color="#a84937" roughness={0.82} />
      </mesh>
      <mesh position={[0, h / 2, -hd + t / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, t]} />
        <meshStandardMaterial map={brickTex} color="#a84937" roughness={0.82} />
      </mesh>
      <mesh position={[0, h / 2, hd - t / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, t]} />
        <meshStandardMaterial map={brickTex} color="#a84937" roughness={0.82} />
      </mesh>
      {/* East Front Wall North & South of Door */}
      <mesh position={[hw - t / 2, h / 2, -(doorHalf + sideZ / 2)]} castShadow receiveShadow>
        <boxGeometry args={[t, h, sideZ]} />
        <meshStandardMaterial map={brickTex} color="#a84937" roughness={0.82} />
      </mesh>
      <mesh position={[hw - t / 2, h / 2, doorHalf + sideZ / 2]} castShadow receiveShadow>
        <boxGeometry args={[t, h, sideZ]} />
        <meshStandardMaterial map={brickTex} color="#a84937" roughness={0.82} />
      </mesh>
      {/* Header above entrance */}
      <mesh position={[hw - t / 2, h - 1.35, 0]} castShadow>
        <boxGeometry args={[t, 2.7, doorHalf * 2]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.5} />
      </mesh>

      {/* Sloped Modern Roof + Skylight Accent */}
      <mesh position={[0, h + 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 1.4, 0.6, d + 1.4]} />
        <meshStandardMaterial color="#991b1b" roughness={0.55} />
      </mesh>
      <mesh position={[0, h + 0.85, 0]} castShadow>
        <boxGeometry args={[12, 0.7, 8]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.65} roughness={0.15} metalness={0.3} />
      </mesh>

      {/* East Glass Facade Windows */}
      {[-5.5, 5.5].map((z) => (
        <mesh key={z} position={[hw + 0.05, 3.6, z]}>
          <boxGeometry args={[0.14, 3.8, 3.8]} />
          <meshStandardMaterial
            color={isNight ? '#fef08a' : '#93c5fd'}
            emissive={isNight ? '#f59e0b' : '#38bdf8'}
            emissiveIntensity={isNight ? 0.9 : 0.12}
            roughness={0.15}
            metalness={0.35}
          />
        </mesh>
      ))}

      {/* Entrance Signboard (Facing East toward Central Quad — Roof + Eye-Level Header) */}
      <mesh position={[hw + 0.28, h + 1.85, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[11.6, 2.55, 0.22]} />
        <meshStandardMaterial color="#1e1b4b" />
      </mesh>
      <mesh position={[hw + 0.42, h + 1.85, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[11.2, 2.3]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[hw + 0.12, 5.2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.4, 1.35]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* Warm Interior Lighting */}
      <pointLight position={[0, 5.6, 0]} color="#fef3c7" intensity={isNight ? 18 : 8} distance={26} />

      {/* Tall Bookshelves packed with colorful book rows */}
      {shelfRows.map((x, rowIdx) =>
        [-5.2, 5.2].map((z, sideIdx) => (
          <group key={`${rowIdx}_${sideIdx}`} position={[x, 0, z]}>
            {/* Wooden Bookshelf Frame */}
            <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.1, 3.6, 4.4]} />
              <meshStandardMaterial color="#78350f" roughness={0.78} />
            </mesh>
            {/* Colorful Book Strips */}
            {[0.7, 1.5, 2.3, 3.1].map((by, bi) => (
              <mesh key={bi} position={[0, by, 0]}>
                <boxGeometry args={[1.18, 0.42, 4.0]} />
                <meshStandardMaterial
                  color={bookColors[(rowIdx + sideIdx + bi) % bookColors.length]}
                  roughness={0.65}
                />
              </mesh>
            ))}
          </group>
        ))
      )}

      {/* Reading Tables with Classic Green Banker Study Lamps */}
      {[
        [1.5, 0],
        [5.8, 3.8],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0, tz]}>
          <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.14, 1.9]} />
            <meshStandardMaterial color="#92400e" roughness={0.6} />
          </mesh>
          {/* Legs */}
          {[-1.4, 1.4].map((lx) =>
            [-0.75, 0.75].map((lz) => (
              <mesh key={`${lx}_${lz}`} position={[lx, 0.44, lz]}>
                <boxGeometry args={[0.14, 0.88, 0.14]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
            ))
          )}
          {/* Study Lamp */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.05, 0.14, 0.42, 10]} />
            <meshStandardMaterial color="#d97706" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.42, 0]}>
            <coneGeometry args={[0.26, 0.24, 12]} />
            <meshStandardMaterial
              color="#15803d"
              emissive="#22c55e"
              emissiveIntensity={isNight ? 1.1 : 0.25}
            />
          </mesh>
        </group>
      ))}

      {/* Librarian Circulation Desk */}
      <mesh position={[7.5, 0.58, -4.5]} castShadow>
        <boxGeometry args={[2.2, 1.15, 3.8]} />
        <meshStandardMaterial color="#451a03" roughness={0.6} />
      </mesh>
    </group>
  );
};
