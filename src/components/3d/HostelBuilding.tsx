import React, { useMemo } from 'react';
import { HostelSpec } from '../../data/campusData';
import { getRedBrickTexture, getSignTexture } from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

interface Props {
  spec: HostelSpec;
}

/**
 * Authentic SAITM ZED-Lab Hostel Architecture (directly matching real campus video v2_10.jpg!):
 * - Tall fair-faced raw grey concrete structural ground/1st-floor colonnade
 * - Signature diagonal cross-bracing concrete struts between columns
 * - Sculptural cantilevered exposed red-brick upper floors wrapped in perforated brick `jaali`
 * - Recessed floor-to-ceiling lounge glazing, roof terrace, and illuminated hostel signage
 */
export const HostelBuilding: React.FC<Props> = ({ spec }) => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const brickTex = useMemo(() => getRedBrickTexture(false), []);
  const jaaliTex = useMemo(() => getRedBrickTexture(true), []);

  const signTex = useMemo(
    () => getSignTexture(spec.name.toUpperCase(), spec.subtitle.toUpperCase(), '#7f1d1d', '#fde047'),
    [spec.name, spec.subtitle]
  );

  const lowerH = 5.4; // Dramatic double-height raw concrete colonnade (like v2_10.jpg)
  const upperH = 6.2; // Exposed red-brick jaali dormitory upper block
  const totalH = lowerH + upperH;
  const hd = spec.depth / 2;
  const pillarCount = 9;

  return (
    <group position={spec.position}>
      {/* Hostel Paver Courtyard & Trimmed Hedge Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, hd + 4.8]} receiveShadow>
        <planeGeometry args={[spec.width + 2, 9.5]} />
        <meshStandardMaterial color="#b8b5b0" roughness={0.82} />
      </mesh>

      {/* Recessed Lower Floor Core (Glass Lounge + Exposed Brick) */}
      <mesh position={[0, lowerH / 2, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[spec.width - 1.6, lowerH, spec.depth - 2.0]} />
        <meshStandardMaterial map={brickTex} color="#9e4835" roughness={0.85} />
      </mesh>
      {/* Ground Floor Common Lounge Glass Wall */}
      <mesh position={[0, lowerH / 2, hd - 1.95]}>
        <planeGeometry args={[spec.width - 5, lowerH - 0.8]} />
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#475569'}
          emissive={isNight ? '#f59e0b' : '#1e293b'}
          emissiveIntensity={isNight ? 0.85 : 0.12}
          metalness={0.55}
          roughness={0.18}
        />
      </mesh>

      {/* === ICONIC FAIR-FACED CONCRETE COLONNADE + DIAGONAL STRUTS (v2_10.jpg) === */}
      {/* Concrete Transfer Beam */}
      <mesh position={[0, lowerH, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[spec.width + 0.6, 0.65, spec.depth + 0.6]} />
        <meshStandardMaterial color="#c4beb4" roughness={0.78} />
      </mesh>
      {/* Vertical Fair-Faced Concrete Columns + Alternating Diagonal Struts */}
      {Array.from({ length: pillarCount }).map((_, i) => {
        const px = -spec.width / 2 + 0.8 + i * ((spec.width - 1.6) / (pillarCount - 1));
        return (
          <group key={i} position={[px, lowerH / 2, hd]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.52, lowerH, 0.85]} />
              <meshStandardMaterial color="#bdb7ad" roughness={0.8} />
            </mesh>
            {/* Signature ZED-Lab Angled Concrete Bracing Strut */}
            {i < pillarCount - 1 && i !== 3 && i !== 4 && (
              <mesh
                position={[1.55, 0, -0.08]}
                rotation={[0, 0, i % 2 === 0 ? 0.42 : -0.42]}
                castShadow
              >
                <boxGeometry args={[0.36, lowerH * 1.1, 0.48]} />
                <meshStandardMaterial color="#b3ada3" roughness={0.82} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* === CANTILEVERED EXPOSED RED-BRICK JAALI UPPER VOLUME (v2_10.jpg) === */}
      <mesh position={[0, lowerH + upperH / 2 + 0.32, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[spec.width + 0.8, upperH, spec.depth + 0.8]} />
        <meshStandardMaterial map={jaaliTex} color="#a94a36" roughness={0.86} />
      </mesh>

      {/* Recessed Upper Dormitory Windows through the Brick Skin */}
      {[-9, -3, 3, 9].map((wx, idx) =>
        [lowerH + 2.1, lowerH + 4.7].map((wy, row) => {
          const lit = isNight && (idx + row) % 2 === 0;
          return (
            <mesh key={`${idx}_${row}`} position={[wx, wy, hd + 0.58]}>
              <boxGeometry args={[2.5, 1.45, 0.12]} />
              <meshStandardMaterial
                color={lit ? '#fef08a' : '#334155'}
                emissive={lit ? '#f59e0b' : '#0f172a'}
                emissiveIntensity={lit ? 1.15 : 0.06}
                roughness={0.25}
              />
            </mesh>
          );
        })
      )}

      {/* Roof Terrace Slab & Brick Parapet */}
      <mesh position={[0, totalH + 0.5, 0.15]} castShadow>
        <boxGeometry args={[spec.width + 1.0, 0.5, spec.depth + 1.0]} />
        <meshStandardMaterial color="#8f3b2b" roughness={0.8} />
      </mesh>

      {/* Illuminated Hostel Rooftop Name Board */}
      <mesh position={[0, totalH + 2.0, hd + 0.55]}>
        <boxGeometry args={[13.6, 2.7, 0.28]} />
        <meshStandardMaterial color="#450a0a" />
      </mesh>
      <mesh position={[0, totalH + 2.0, hd + 0.72]}>
        <planeGeometry args={[13.2, 2.45]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* Eye-Level Hostel Entrance Name Board on Concrete Colonnade Beam */}
      <mesh position={[0, lowerH + 0.05, hd + 0.45]}>
        <boxGeometry args={[8.6, 1.65, 0.16]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, lowerH + 0.05, hd + 0.56]}>
        <planeGeometry args={[8.3, 1.48]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* Entrance Trimmed Green Hedges */}
      {[-8.5, 8.5].map((fx) => (
        <group key={fx} position={[fx, 0, hd + 2.2]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 0.9, 1.4]} />
            <meshStandardMaterial color="#2f6a2d" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
