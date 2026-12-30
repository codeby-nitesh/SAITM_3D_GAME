import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCourtyardTileTexture, getSignTexture } from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

export const CollegeTemple: React.FC = () => {
  const bellRingNonce = useGameStore((s) => s.bellRingNonce);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const bellPivotRef = useRef<THREE.Group>(null);
  const swingAmp = useRef(0);
  const swingTime = useRef(0);

  const tileTex = useMemo(() => getCourtyardTileTexture(), []);
  const signTex = useMemo(
    () => getSignTexture('SAITM MANDIR', 'SACRED COLLEGE TEMPLE', '#7c2d12', '#fbbf24'),
    []
  );

  useEffect(() => {
    if (bellRingNonce > 0) {
      swingAmp.current = 0.62;
      swingTime.current = 0;
    }
  }, [bellRingNonce]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (bellPivotRef.current && swingAmp.current > 0.002) {
      swingTime.current += dt * 10;
      swingAmp.current *= Math.pow(0.28, dt);
      bellPivotRef.current.rotation.z = Math.sin(swingTime.current) * swingAmp.current;
    }
  });

  return (
    <group position={[-84, 0, 20]}>
      {/* Peaceful Paved Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial map={tileTex} roughness={0.82} />
      </mesh>

      {/* Low Decorative Garden Boundary */}
      {[-13, 13].map((z) => (
        <mesh key={z} position={[0, 0.45, z]} castShadow receiveShadow>
          <boxGeometry args={[26, 0.9, 0.45]} />
          <meshStandardMaterial color="#e7d3b7" roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[-13, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 0.9, 26]} />
        <meshStandardMaterial color="#e7d3b7" roughness={0.75} />
      </mesh>

      {/* Entrance Arch & Signboard on East Side */}
      <group position={[12.5, 0, 0]}>
        <mesh position={[0, 2.4, -3.4]} castShadow>
          <boxGeometry args={[0.9, 4.8, 0.9]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.4, 3.4]} castShadow>
          <boxGeometry args={[0.9, 4.8, 0.9]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} />
        </mesh>
        <mesh position={[0, 5.1, 0]} castShadow>
          <boxGeometry args={[1.1, 1.4, 8.2]} />
          <meshStandardMaterial color="#9a3412" roughness={0.5} />
        </mesh>
        <mesh position={[0.6, 5.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[7.6, 1.55]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#ffffff"
            emissiveIntensity={isNight ? 0.95 : 0.55}
            roughness={0.85}
          />
        </mesh>
        <mesh position={[-0.6, 5.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[7.6, 1.55]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#ffffff"
            emissiveIntensity={isNight ? 0.95 : 0.55}
            roughness={0.85}
          />
        </mesh>
      </group>

      {/* Raised Marble Temple Plinth (y = 0.8) */}
      <mesh position={[1, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[16, 0.8, 14]} />
        <meshStandardMaterial color="#f5ebe0" roughness={0.45} />
      </mesh>

      {/* Wide East Approach Steps (matches WALKABLE_SURFACES rampX) */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[9.2 + step * 0.85, 0.7 - step * 0.18, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.9, 0.22, 5.6]} />
          <meshStandardMaterial color="#ede0d4" roughness={0.5} />
        </mesh>
      ))}

      {/* Main Garbhagriha (Sanctum) */}
      <mesh position={[-1, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 4.8, 6.8]} />
        <meshStandardMaterial color="#f3d5b5" roughness={0.65} />
      </mesh>
      {/* Glowing Inner Sanctum Shrine Niche */}
      <mesh position={[2.45, 2.5, 0]}>
        <boxGeometry args={[0.25, 3.1, 2.6]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={isNight ? 1.8 : 0.85}
        />
      </mesh>
      <pointLight position={[3.6, 2.8, 0]} color="#fbbf24" intensity={isNight ? 18 : 7} distance={16} />

      {/* Ornate Stepped Shikhara (Temple Spire) */}
      <mesh position={[-1, 6.4, 0]} castShadow>
        <cylinderGeometry args={[2.8, 3.6, 1.8, 8]} />
        <meshStandardMaterial color="#ea580c" roughness={0.55} />
      </mesh>
      <mesh position={[-1, 8.2, 0]} castShadow>
        <cylinderGeometry args={[1.9, 2.7, 2.0, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      <mesh position={[-1, 9.9, 0]} castShadow>
        <coneGeometry args={[1.9, 2.2, 8]} />
        <meshStandardMaterial color="#ea580c" roughness={0.45} />
      </mesh>
      {/* Golden Kalash & Sacred Flag */}
      <mesh position={[-1, 11.4, 0]} castShadow>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[-1, 12.6, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} />
      </mesh>
      <mesh position={[-0.35, 13.1, 0]}>
        <boxGeometry args={[1.2, 0.55, 0.06]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.3} />
      </mesh>

      {/* Mandapa Porch Roof & Carved Pillars */}
      <mesh position={[5.2, 5.1, 0]} castShadow>
        <boxGeometry args={[5.8, 0.55, 7.6]} />
        <meshStandardMaterial color="#d97706" roughness={0.5} />
      </mesh>
      <mesh position={[5.2, 5.8, 0]} castShadow>
        <coneGeometry args={[3.4, 1.2, 4]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      {[
        [7.6, -3.2],
        [7.6, 3.2],
        [3.4, -3.2],
        [3.4, 3.2],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 2.9, pz]} castShadow>
          <cylinderGeometry args={[0.28, 0.34, 4.2, 12]} />
          <meshStandardMaterial color="#f3d5b5" roughness={0.55} />
        </mesh>
      ))}

      {/* Interactive Hanging Brass Temple Bell (Ghanta) */}
      <group position={[7.4, 4.8, 0]} ref={bellPivotRef}>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, -1.65, 0]} castShadow>
          <coneGeometry args={[0.45, 0.72, 16]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, -2.02, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      {/* Glowing Temple Diyas along Plinth */}
      {[
        [8.4, -2.6],
        [8.4, 2.6],
        [8.4, -5.2],
        [8.4, 5.2],
      ].map(([dx, dz], idx) => (
        <group key={idx} position={[dx, 0.9, dz]}>
          <mesh>
            <cylinderGeometry args={[0.25, 0.16, 0.2, 12]} />
            <meshStandardMaterial color="#9a3412" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.1, 0.28, 8]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f97316"
              emissiveIntensity={2.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
