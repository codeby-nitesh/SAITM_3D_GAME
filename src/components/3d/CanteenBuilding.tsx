import React, { useMemo } from 'react';
import { getSignTexture } from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

export const CanteenBuilding: React.FC = () => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const signTex = useMemo(
    () => getSignTexture('SAITM CANTEEN', 'FRESH SNACKS • CHAI • COFFEE', '#9d174d', '#fde047'),
    []
  );
  const menuTex = useMemo(
    () => getSignTexture('TODAY’S MENU', 'SAMOSA ₹30 • CHAI ₹20 • COLD COFFEE ₹55', '#18181b', '#f59e0b'),
    []
  );

  // Center: [34, 0, 16], width(X)=22, depth(Z)=16, height=5.8, Open West entrance at x=-11 (local)
  const w = 22;
  const d = 16;
  const h = 5.8;
  const hw = w / 2;
  const hd = d / 2;
  const t = 0.55;
  const doorHalf = 3.2;
  const sideZ = hd - doorHalf;

  return (
    <group position={[34, 0, 16]}>
      {/* Checkered Café Floor */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[w + 0.6, 0.12, d + 0.6]} />
        <meshStandardMaterial color="#f5e6d3" roughness={0.55} />
      </mesh>

      {/* Walls (East, North, South, West with wide inviting entrance) */}
      <mesh position={[hw - t / 2, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[t, h, d]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.75} />
      </mesh>
      <mesh position={[0, h / 2, -hd + t / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, t]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.75} />
      </mesh>
      <mesh position={[0, h / 2, hd - t / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, t]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.75} />
      </mesh>
      <mesh position={[-hw + t / 2, h / 2, -(doorHalf + sideZ / 2)]} castShadow receiveShadow>
        <boxGeometry args={[t, h, sideZ]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.75} />
      </mesh>
      <mesh position={[-hw + t / 2, h / 2, doorHalf + sideZ / 2]} castShadow receiveShadow>
        <boxGeometry args={[t, h, sideZ]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.75} />
      </mesh>

      {/* Vibrant SAITM Red-Terracotta Roof & Awning */}
      <mesh position={[0, h + 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 1.6, 0.55, d + 1.6]} />
        <meshStandardMaterial color="#b03429" roughness={0.55} />
      </mesh>
      {/* Striped West Awning */}
      <mesh position={[-hw - 1.4, h - 1.1, 0]} rotation={[0, 0, 0.24]} castShadow>
        <boxGeometry args={[3.2, 0.18, d - 1]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.55} />
      </mesh>

      {/* Signboard Facing West toward Central Quad (Backed + Zero Glare) */}
      <mesh position={[-hw - 0.28, h + 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[11.4, 2.5, 0.22]} />
        <meshStandardMaterial color="#4c0519" />
      </mesh>
      <mesh position={[-hw - 0.42, h + 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[11.0, 2.25]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* Interior Café Lighting */}
      <pointLight position={[0, 4.6, 0]} color="#fde68a" intensity={isNight ? 20 : 8} distance={24} />

      {/* Serving Food Counter (East interior side, matches collider) */}
      <group position={[6.4, 0, 0]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.24, 10.4]} />
          <meshStandardMaterial color="#9a3412" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <boxGeometry args={[1.85, 0.12, 10.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.25} metalness={0.3} />
        </mesh>
        {/* Glass Snack Display Case */}
        <mesh position={[-0.2, 1.75, -2.5]}>
          <boxGeometry args={[0.9, 0.85, 2.8]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        {/* Espresso / Chai Boiler */}
        <mesh position={[0.1, 1.75, 2.5]} castShadow>
          <cylinderGeometry args={[0.38, 0.42, 0.9, 14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Menu Board Behind Counter */}
      <mesh position={[hw - 0.65, 3.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8.8, 2.2]} />
        <meshStandardMaterial
          map={menuTex}
          emissiveMap={menuTex}
          emissive="#ffffff"
          emissiveIntensity={0.65}
          roughness={0.85}
        />
      </mesh>

      {/* 6 Dining Tables & Colorful Stools */}
      {[
        [-5.2, -3.6],
        [-5.2, 3.6],
        [-0.4, -3.6],
        [-0.4, 3.6],
        [-2.8, 0],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0, tz]}>
          {/* Round Café Table */}
          <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.15, 1.15, 0.1, 20]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.12, 0.25, 0.84, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.6} />
          </mesh>
          {/* 4 Chairs/Stools around each table */}
          {[0, 1, 2, 3].map((ci) => {
            const a = (ci / 4) * Math.PI * 2 + 0.4;
            return (
              <mesh key={ci} position={[Math.cos(a) * 1.35, 0.45, Math.sin(a) * 1.35]} castShadow>
                <cylinderGeometry args={[0.32, 0.28, 0.12, 12]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#e11d48' : '#d97706'} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};
