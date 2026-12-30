import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { AcademicBlockSpec } from '../../data/campusData';
import { getRedBrickTexture, getSignTexture } from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

interface Props {
  spec: AcademicBlockSpec;
}

/**
 * Renders Authentic SAITM Academic Blocks in TWO real campus architectural styles:
 * 1. `classic_red` (Blocks A, D, E): SAITM's iconic crimson-red facade with bright white
 *    structural grid columns, triangular peaked white pediments over every window,
 *    cylindrical curved glass corner tower (Block A), metallic portico pillars, and bold
 *    red-and-white rooftop lettering.
 * 2. `modern_louver` (Blocks B, C): SAITM's contemporary cantilevered terracotta vertical-fin
 *    louvered building resting on dramatic angled V-shaped white concrete columns over a
 *    floor-to-ceiling glass ground atrium.
 */
export const AcademicBlock: React.FC<Props> = ({ spec }) => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const [showInterior, setShowInterior] = useState(true);
  const lastCheck = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (t - lastCheck.current < 0.4) return;
    lastCheck.current = t;
    const [px, , pz] = useGameStore.getState().playerPos;
    const dx = px - spec.position[0];
    const dz = pz - spec.position[2];
    const shouldShow = dx * dx + dz * dz < 68 * 68;
    if (shouldShow !== showInterior) setShowInterior(shouldShow);
  });

  const signTex = useMemo(
    () =>
      getSignTexture(
        spec.id === 'block_a' ? 'BLOCK A — ST. ANDREWS' : spec.code,
        spec.department.toUpperCase(),
        '#991b1b',
        '#fde047'
      ),
    [spec.id, spec.code, spec.department]
  );
  const doorSignTex = useMemo(
    () => getSignTexture(spec.code, spec.department.toUpperCase(), '#0f172a', '#fde047'),
    [spec.code, spec.department]
  );

  const brickTex = useMemo(() => getRedBrickTexture(false), []);

  const floorH = 4.0;
  const totalH = spec.floors * floorH;
  const hw = spec.width / 2;
  const hd = spec.depth / 2;
  const doorHalf = 2.4;
  const sideWallW = hw - doorHalf;
  const wallT = 0.55;

  const windowCols = Math.max(4, Math.floor((spec.width - 3) / 3.5));
  const isModern = spec.archStyle === 'modern_louver';

  return (
    <group position={spec.position}>
      {/* Ground Floor Polished Slab */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[spec.width + 0.9, 0.12, spec.depth + 0.9]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>

      {/* Outer Walls — Ground Floor (Open front doorway for walking inside) */}
      <mesh position={[0, totalH / 2, -hd + wallT / 2]} castShadow receiveShadow>
        <boxGeometry args={[spec.width, totalH, wallT]} />
        <meshStandardMaterial
          color={spec.wallColor}
          map={isModern ? brickTex : undefined}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[-hw + wallT / 2, totalH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, totalH, spec.depth]} />
        <meshStandardMaterial
          color={spec.wallColor}
          map={isModern ? brickTex : undefined}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[hw - wallT / 2, totalH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, totalH, spec.depth]} />
        <meshStandardMaterial
          color={spec.wallColor}
          map={isModern ? brickTex : undefined}
          roughness={0.78}
        />
      </mesh>

      {/* Front Wall Ground Floor Left & Right of Open Entrance */}
      <mesh position={[-(doorHalf + sideWallW / 2), floorH / 2, hd - wallT / 2]} castShadow receiveShadow>
        <boxGeometry args={[sideWallW, floorH, wallT]} />
        <meshStandardMaterial color={isModern ? '#1e293b' : spec.wallColor} roughness={isModern ? 0.25 : 0.78} />
      </mesh>
      <mesh position={[doorHalf + sideWallW / 2, floorH / 2, hd - wallT / 2]} castShadow receiveShadow>
        <boxGeometry args={[sideWallW, floorH, wallT]} />
        <meshStandardMaterial color={isModern ? '#1e293b' : spec.wallColor} roughness={isModern ? 0.25 : 0.78} />
      </mesh>

      {/* Upper Floors Front Facade */}
      {spec.floors > 1 && (
        <mesh
          position={[0, floorH + ((spec.floors - 1) * floorH) / 2, hd - wallT / 2 + (isModern ? 0.6 : 0)]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[spec.width + (isModern ? 1.2 : 0), (spec.floors - 1) * floorH, wallT + (isModern ? 1.2 : 0)]} />
          <meshStandardMaterial color={spec.wallColor} roughness={0.74} />
        </mesh>
      )}

      {/* =================================================================== */}
      {/* STYLE 1: CLASSIC SAITM RED & WHITE PEAKED-PEDIMENT ARCHITECTURE     */}
      {/* =================================================================== */}
      {!isModern && (
        <group>
          {/* Crisp White Horizontal Floor Beams */}
          {Array.from({ length: spec.floors + 1 }).map((_, f) => (
            <mesh key={`hbeam_${f}`} position={[0, f * floorH + 0.08, hd + 0.1]} castShadow>
              <boxGeometry args={[spec.width + 0.5, 0.28, 0.3]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
          ))}

          {/* Crisp White Vertical Structural Pilasters forming the SAITM Grid */}
          {Array.from({ length: windowCols + 1 }).map((_, i) => {
            const x = -hw + 1.0 + i * ((spec.width - 2.0) / windowCols);
            if (Math.abs(x) < 2.6) return null;
            return (
              <mesh key={`vpil_${i}`} position={[x, totalH / 2, hd + 0.1]} castShadow>
                <boxGeometry args={[0.26, totalH, 0.28]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
            );
          })}

          {/* Multi-pane Windows with Signature Triangular White Pediment Arches! */}
          {Array.from({ length: spec.floors }).map((_, f) =>
            Array.from({ length: windowCols }).map((__, col) => {
              const step = (spec.width - 2.0) / windowCols;
              const x = -hw + 1.0 + (col + 0.5) * step;
              if (f === 0 && Math.abs(x) < 3.4) return null;
              const winW = Math.min(2.6, step - 0.65);
              return (
                <group key={`win_${f}_${col}`} position={[x, f * floorH + 1.9, hd + 0.07]}>
                  {/* White Window Outer Frame */}
                  <mesh>
                    <boxGeometry args={[winW, 1.85, 0.12]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.4} />
                  </mesh>
                  {/* Glass Pane */}
                  <mesh position={[0, 0, 0.06]}>
                    <planeGeometry args={[winW - 0.22, 1.62]} />
                    <meshStandardMaterial
                      color={isNight ? '#fef08a' : '#94a3b8'}
                      emissive={isNight ? '#f59e0b' : '#334155'}
                      emissiveIntensity={isNight ? 1.05 : 0.1}
                      metalness={0.45}
                      roughness={0.18}
                    />
                  </mesh>
                  {/* Vertical & Horizontal Mullions */}
                  <mesh position={[0, 0, 0.08]}>
                    <boxGeometry args={[0.07, 1.65, 0.04]} />
                    <meshStandardMaterial color="#f8fafc" />
                  </mesh>
                  <mesh position={[0, 0.1, 0.08]}>
                    <boxGeometry args={[winW - 0.2, 0.07, 0.04]} />
                    <meshStandardMaterial color="#f8fafc" />
                  </mesh>
                  {/* Signature SAITM Triangular White Pediment Crown above Window */}
                  <mesh position={[-winW * 0.26, 1.24, 0.08]} rotation={[0, 0, 0.34]}>
                    <boxGeometry args={[winW * 0.56, 0.1, 0.14]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.35} />
                  </mesh>
                  <mesh position={[winW * 0.26, 1.24, 0.08]} rotation={[0, 0, -0.34]}>
                    <boxGeometry args={[winW * 0.56, 0.1, 0.14]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.35} />
                  </mesh>
                </group>
              );
            })
          )}

          {/* Curved Glass Corner Stairwell Tower on Block A (Real SAITM landmark from v2_01.jpg!) */}
          {spec.id === 'block_a' && (
            <group position={[-hw - 1.3, totalH / 2 + 0.5, hd - 2.6]}>
              <mesh castShadow>
                <cylinderGeometry args={[2.3, 2.3, totalH + 1.0, 20]} />
                <meshStandardMaterial color="#b33429" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0, 0.35]}>
                <cylinderGeometry args={[2.15, 2.15, totalH - 0.6, 20, 1, false, -Math.PI * 0.55, Math.PI * 1.1]} />
                <meshStandardMaterial
                  color={isNight ? '#fde68a' : '#64748b'}
                  emissive={isNight ? '#f59e0b' : '#1e293b'}
                  emissiveIntensity={isNight ? 0.75 : 0.15}
                  metalness={0.55}
                  roughness={0.15}
                />
              </mesh>
            </group>
          )}

          {/* Wide White Cantilevered Entrance Portico with Sleek Grey Metallic Columns */}
          <mesh position={[0, floorH + 0.18, hd + 2.4]} castShadow>
            <boxGeometry args={[11.2, 0.5, 4.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[0, floorH + 0.55, hd + 4.7]}>
            <boxGeometry args={[11.2, 0.35, 0.25]} />
            <meshStandardMaterial color="#b33429" />
          </mesh>
          {[-4.6, 4.6].map((px) => (
            <mesh key={px} position={[px, floorH / 2, hd + 4.1]} castShadow>
              <cylinderGeometry args={[0.3, 0.32, floorH, 14]} />
              <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* =================================================================== */}
      {/* STYLE 2: MODERN TERRACOTTA VERTICAL-LOUVER & V-PILLAR ARCHITECTURE  */}
      {/* (Matching real SAITM building from v2_05.jpg & v2_06.jpg!)          */}
      {/* =================================================================== */}
      {isModern && (
        <group>
          {/* Full-Height Glass Ground Floor Curtain Wall */}
          <mesh position={[-(doorHalf + sideWallW / 2), floorH / 2, hd + 0.04]}>
            <planeGeometry args={[sideWallW - 0.8, floorH - 0.4]} />
            <meshStandardMaterial
              color={isNight ? '#fde68a' : '#7dd3fc'}
              emissive={isNight ? '#f59e0b' : '#0284c7'}
              emissiveIntensity={isNight ? 0.7 : 0.12}
              metalness={0.6}
              roughness={0.12}
            />
          </mesh>
          <mesh position={[doorHalf + sideWallW / 2, floorH / 2, hd + 0.04]}>
            <planeGeometry args={[sideWallW - 0.8, floorH - 0.4]} />
            <meshStandardMaterial
              color={isNight ? '#fde68a' : '#7dd3fc'}
              emissive={isNight ? '#f59e0b' : '#0284c7'}
              emissiveIntensity={isNight ? 0.7 : 0.12}
              metalness={0.6}
              roughness={0.12}
            />
          </mesh>

          {/* Iconic Slanted V-Shaped White Concrete Columns supporting Cantilevered Upper Box! */}
          {[-hw + 2.5, -4.5, 4.5, hw - 2.5].map((vx, idx) => (
            <group key={`vcol_${idx}`} position={[vx, floorH / 2, hd + 1.55]}>
              <mesh position={[-0.75, 0, 0]} rotation={[0, 0, -0.26]} castShadow>
                <cylinderGeometry args={[0.28, 0.32, floorH + 0.6, 12]} />
                <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
              </mesh>
              <mesh position={[0.75, 0, 0]} rotation={[0, 0, 0.26]} castShadow>
                <cylinderGeometry args={[0.28, 0.32, floorH + 0.6, 12]} />
                <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
              </mesh>
            </group>
          ))}

          {/* Signature Vertical Terracotta Louver Fins wrapping Upper Floors */}
          {Array.from({ length: Math.floor(spec.width / 1.15) }).map((_, i) => {
            const lx = -hw - 0.4 + i * 1.15;
            return (
              <mesh
                key={`fin_${i}`}
                position={[lx, floorH + ((spec.floors - 1) * floorH) / 2, hd + 1.38]}
                castShadow
              >
                <boxGeometry args={[0.16, (spec.floors - 1) * floorH + 0.3, 0.68]} />
                <meshStandardMaterial color="#a3513c" roughness={0.68} />
              </mesh>
            );
          })}

          {/* Horizontal Terracotta Overhang Slabs */}
          {[floorH, floorH * 2, totalH].map((y, idx) => (
            <mesh key={`slab_${idx}`} position={[0, y, hd + 1.1]} castShadow>
              <boxGeometry args={[spec.width + 1.5, 0.42, 1.4]} />
              <meshStandardMaterial color="#8f4331" roughness={0.65} />
            </mesh>
          ))}

          {/* Recessed Dark-Framed Glazing behind Louvers */}
          {[1, 2].map((f) => (
            <mesh key={`mwin_${f}`} position={[0, f * floorH + 2.0, hd + 1.18]}>
              <planeGeometry args={[spec.width - 1.2, 2.2]} />
              <meshStandardMaterial
                color={isNight ? '#fef08a' : '#334155'}
                emissive={isNight ? '#f59e0b' : '#0f172a'}
                emissiveIntensity={isNight ? 0.9 : 0.08}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* Exposed Brick Mechanical Rooftop Penthouse */}
          <mesh position={[0, totalH + 1.1, -1.5]} castShadow>
            <boxGeometry args={[spec.width * 0.6, 1.8, spec.depth * 0.5]} />
            <meshStandardMaterial map={brickTex} color="#a64b37" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Roof Slab */}
      <mesh position={[0, totalH + 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.width + 1.0, 0.5, spec.depth + 1.0]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>

      {/* Iconic Rooftop Building Signboard (Ultra-crisp, zero white-glare washout) */}
      <mesh position={[0, totalH + 2.0, hd + (isModern ? 1.25 : 0.45)]}>
        <boxGeometry args={[spec.id === 'block_a' ? 16.5 : 11.4, 2.7, 0.28]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.5} />
      </mesh>
      <mesh position={[0, totalH + 2.0, hd + (isModern ? 1.42 : 0.62)]}>
        <planeGeometry args={[spec.id === 'block_a' ? 16.1 : 11.0, 2.45]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* Eye-Level Entrance Fascia Signboard (Easy to read while walking right outside!) */}
      <mesh position={[0, floorH + 0.55, hd + (isModern ? 1.85 : 4.85)]}>
        <boxGeometry args={[7.4, 1.55, 0.16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0, floorH + 0.55, hd + (isModern ? 1.95 : 4.95)]}>
        <planeGeometry args={[7.1, 1.38]} />
        <meshStandardMaterial
          map={doorSignTex}
          emissiveMap={doorSignTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 0.95 : 0.55}
          roughness={0.85}
        />
      </mesh>

      {/* === ENTERABLE INTERIOR: Corridor, Classroom, Walkable Staircase & 2nd Floor Gallery === */}
      {showInterior && (
        <group>
          <pointLight
            position={[0, 3.5, 0]}
            color="#fffbeb"
            intensity={isNight ? 12 : 4}
            distance={18}
          />

          {/* 2nd Floor Walkable Gallery Slabs */}
          <mesh position={[0, 3.92, -5.25]} receiveShadow>
            <boxGeometry args={[spec.width - 1.4, 0.18, 2.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
          </mesh>
          <mesh position={[-hw / 2 - 0.6, 3.92, -0.25]} receiveShadow>
            <boxGeometry args={[hw - 2.2, 0.18, 12.1]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
          </mesh>
          <mesh position={[-1.5, 4.5, 0.2]}>
            <boxGeometry args={[0.12, 1.0, 9.8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>

          {/* Walkable Interior Staircase */}
          <group position={[hw - 2.6, 0, 0]}>
            {Array.from({ length: 14 }).map((_, step) => {
              const t = step / 14;
              const y = (step + 0.5) * (4.0 / 14);
              const z = 3.5 - t * 9.0;
              return (
                <mesh key={step} position={[0, y, z]} receiveShadow castShadow>
                  <boxGeometry args={[3.1, 0.3, 0.72]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.7} />
                </mesh>
              );
            })}
          </group>

          {/* Ground-Floor Classroom (Left Wing) */}
          <group position={[-hw / 2 - 0.8, 0, 0]}>
            <mesh position={[0, 2.0, -hd + 0.7]}>
              <boxGeometry args={[5.4, 1.7, 0.1]} />
              <meshStandardMaterial color="#14532d" roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.12, -hd + 0.76]}>
              <boxGeometry args={[5.5, 0.12, 0.18]} />
              <meshStandardMaterial color="#92400e" roughness={0.7} />
            </mesh>
            <mesh position={[2.2, 0.65, -hd + 2.2]} castShadow>
              <boxGeometry args={[1.1, 1.25, 0.8]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            </mesh>
            {[-2.2, 0, 2.2].map((dx) =>
              [-1.4, 1.4].map((dz) => (
                <group key={`${dx}_${dz}`} position={[dx, 0, dz]}>
                  <mesh position={[0, 0.76, 0]} castShadow>
                    <boxGeometry args={[1.6, 0.1, 0.7]} />
                    <meshStandardMaterial color="#b45309" roughness={0.7} />
                  </mesh>
                  <mesh position={[-0.65, 0.38, 0]}>
                    <boxGeometry args={[0.1, 0.74, 0.55]} />
                    <meshStandardMaterial color="#334155" />
                  </mesh>
                  <mesh position={[0.65, 0.38, 0]}>
                    <boxGeometry args={[0.1, 0.74, 0.55]} />
                    <meshStandardMaterial color="#334155" />
                  </mesh>
                </group>
              ))
            )}
          </group>

          {/* Notice Board */}
          <mesh position={[2.2, 1.9, -hd + 0.7]}>
            <boxGeometry args={[3.2, 1.5, 0.1]} />
            <meshStandardMaterial color="#b45309" roughness={0.8} />
          </mesh>
          <mesh position={[2.2, 1.9, -hd + 0.78]}>
            <planeGeometry args={[2.9, 1.25]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
};
