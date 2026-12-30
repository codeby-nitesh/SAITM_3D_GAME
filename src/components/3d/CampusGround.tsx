import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getBusBannerTexture,
  getCourtyardTileTexture,
  getCurbStripeTexture,
  getGrassTexture,
  getRedBrickTexture,
  getRoadTexture,
  getSignTexture,
} from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';

// Shade / Neem trees across campus
const TREE_POSITIONS: [number, number, number][] = [
  [-15, 0, 92], [-15, 0, 76], [-15, 0, 50], [16, 0, 48],
  [-16, 0, 32], [16, 0, 32], [-16, 0, 0], [16, 0, 0],
  // Temple sacred garden trees
  [-98, 0, 10], [-98, 0, 30], [-92, 0, 38], [-76, 0, 38], [-76, 0, 4], [-92, 0, 4],
  // Library & Canteen surroundings
  [-48, 0, 32], [-22, 0, 32], [22, 0, 32], [48, 0, 32],
  [-48, 0, 0], [48, 0, 0],
  // Academic corridor shade trees
  [-19, 0, -26], [19, 0, -26], [-64, 0, -26], [64, 0, -26],
  [-102, 0, -40], [102, 0, -40],
  // Hostel avenue & parks
  [-28, 0, -90], [-28, 0, -102], [28, 0, -90], [28, 0, -102],
  [-82, 0, -94], [82, 0, -94], [-96, 0, -76], [96, 0, -76],
  // Sports complex perimeter
  [-86, 0, 74], [-86, 0, 96], [-32, 0, 86], [-24, 0, 100],
  [24, 0, 86], [28, 0, 102], [108, 0, 16], [108, 0, -6], [108, 0, 40],
  [96, 0, 86], [64, 0, 114],
  // Perimeter green belt
  [-112, 0, 90], [-112, 0, 50], [-112, 0, -10], [-112, 0, -70],
  [112, 0, 90], [112, 0, -56], [112, 0, -102], [-108, 0, -108],
];

// Iconic SAITM Tropical Palm Trees lining Main Entrance Avenue & Academic Approach (v1_01.jpg, v1_05.jpg)
const PALM_POSITIONS: [number, number, number][] = [
  [-9.5, 0, 98], [-9.5, 0, 88], [-9.5, 0, 78], [-9.5, 0, 68],
  [19.5, 0, 96], [19.5, 0, 84], [19.5, 0, 72],
  [9.5, 0, 50], [-9.5, 0, 50], [9.5, 0, 40], [-9.5, 0, 40],
  [9.5, 0, -4], [-9.5, 0, -4],
];

// SAITM Solar-Powered Street Lamps (v2_10.jpg)
const STREET_LAMPS: [number, number, number][] = [
  [-7.2, 0, 90], [7.2, 0, 90],
  [-7.2, 0, 70], [7.2, 0, 70],
  [-7.2, 0, 46], [7.2, 0, 46],
  [-13, 0, 16], [13, 0, 16],
  [-36, 0, -11], [0, 0, -11], [36, 0, -11], [-76, 0, -11], [76, 0, -11],
  [-56, 0, -63], [0, 0, -63], [56, 0, -63],
  [-51, 0, 20], [51, 0, 20],
  [-40, 0, 65], [40, 0, 65],
];

// Colorful SAITM Pennant Flags (purple, crimson, saffron, yellow — seen in v1_01.jpg, v2_01.jpg, v2_10.jpg)
const PENNANT_FLAGS: { pos: [number, number, number]; color: string }[] = [
  { pos: [-7.6, 0, 96], color: '#6b21a8' },
  { pos: [17.2, 0, 92], color: '#be123c' },
  { pos: [-7.6, 0, 80], color: '#eab308' },
  { pos: [-7.6, 0, 44], color: '#6b21a8' },
  { pos: [7.6, 0, 44], color: '#be123c' },
  { pos: [-12, 0, -24], color: '#eab308' },
  { pos: [12, 0, -24], color: '#6b21a8' },
  { pos: [-45, 0, -24], color: '#be123c' },
  { pos: [45, 0, -24], color: '#eab308' },
  { pos: [-30, 0, -72], color: '#6b21a8' },
  { pos: [30, 0, -72], color: '#eab308' },
];

const BENCHES: { pos: [number, number, number]; rotY: number }[] = [
  { pos: [-10, 0, 24], rotY: Math.PI / 4 },
  { pos: [10, 0, 24], rotY: -Math.PI / 4 },
  { pos: [-10, 0, 8], rotY: (3 * Math.PI) / 4 },
  { pos: [10, 0, 8], rotY: (-3 * Math.PI) / 4 },
  { pos: [-17, 0, 22], rotY: Math.PI / 2 },
  { pos: [17, 0, 22], rotY: -Math.PI / 2 },
  { pos: [-28, 0, -86], rotY: 0 },
  { pos: [28, 0, -86], rotY: 0 },
  { pos: [-68, 0, 28], rotY: -Math.PI / 2 },
  { pos: [66, 0, 16], rotY: Math.PI / 2 },
  { pos: [-40, 0, 80], rotY: -Math.PI / 2 },
];

/** Detailed 3D Yellow SAITM College Bus (seen parked inside Main Gate in v1_01..v1_03.jpg!) */
const SAITMCollegeBus: React.FC<{ position: [number, number, number]; bannerTex: THREE.CanvasTexture }> = ({
  position,
  bannerTex,
}) => (
  <group position={position}>
    {/* Main Yellow Bus Body */}
    <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.7, 2.35, 7.6]} />
      <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.15} />
    </mesh>
    {/* Roof AC Unit */}
    <mesh position={[0, 2.86, 0.2]} castShadow>
      <boxGeometry args={[1.6, 0.28, 3.6]} />
      <meshStandardMaterial color="#eab308" roughness={0.4} />
    </mesh>
    {/* Dark Tinted Side Windows Strip */}
    <mesh position={[-1.37, 1.88, -0.2]}>
      <boxGeometry args={[0.04, 0.92, 6.2]} />
      <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.6} />
    </mesh>
    <mesh position={[1.37, 1.88, -0.2]}>
      <boxGeometry args={[0.04, 0.92, 6.2]} />
      <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.6} />
    </mesh>
    {/* Front Windshield & Rear Glass */}
    <mesh position={[0, 1.88, -3.82]}>
      <boxGeometry args={[2.35, 1.05, 0.04]} />
      <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.6} />
    </mesh>
    <mesh position={[0, 1.9, 3.82]}>
      <boxGeometry args={[2.1, 0.85, 0.04]} />
      <meshStandardMaterial color="#1e293b" roughness={0.2} />
    </mesh>
    {/* SAITM Side Signage Banner */}
    <mesh position={[-1.38, 1.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[6.0, 0.85]} />
      <meshStandardMaterial map={bannerTex} emissiveMap={bannerTex} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.8} />
    </mesh>
    <mesh position={[1.38, 1.02, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[6.0, 0.85]} />
      <meshStandardMaterial map={bannerTex} emissiveMap={bannerTex} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.8} />
    </mesh>
    {/* Headlights & Taillights */}
    {[-0.9, 0.9].map((hx) => (
      <React.Fragment key={hx}>
        <mesh position={[hx, 0.82, -3.82]}>
          <boxGeometry args={[0.42, 0.22, 0.06]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[hx, 0.82, 3.82]}>
          <boxGeometry args={[0.42, 0.22, 0.06]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.5} />
        </mesh>
      </React.Fragment>
    ))}
    {/* 4 Wheels */}
    {[
      [-1.32, 0.48, -2.3],
      [1.32, 0.48, -2.3],
      [-1.32, 0.48, 2.2],
      [1.32, 0.48, 2.2],
    ].map(([wx, wy, wz], idx) => (
      <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.32, 14]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

export const CampusGround: React.FC = () => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  const grassTex = useMemo(() => getGrassTexture(), []);
  const roadTexV = useMemo(() => {
    const t = getRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(3, 28);
    return t;
  }, []);
  const roadTexH = useMemo(() => {
    const t = getRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(3, 52);
    return t;
  }, []);
  const curbTex = useMemo(() => {
    const t = getCurbStripeTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(16, 1);
    return t;
  }, []);
  const brickWallTex = useMemo(() => {
    const t = getRedBrickTexture(false).clone();
    t.needsUpdate = true;
    t.repeat.set(34, 2);
    return t;
  }, []);
  const tileTex = useMemo(() => getCourtyardTileTexture(), []);
  const busBannerTex = useMemo(() => getBusBannerTexture(), []);
  const gateSignTex = useMemo(
    () => getSignTexture('ST. ANDREWS (SAITM)', 'INSTITUTE OF TECHNOLOGY & MANAGEMENT', '#9f2a22', '#ffffff'),
    []
  );
  const welcomeStandeeTex = useMemo(
    () => getSignTexture('WELCOME FRESHERS', 'ST. ANDREWS GROUP OF INSTITUTIONS', '#18181b', '#f59e0b'),
    []
  );

  const fountainJetRef = useRef<THREE.Mesh>(null);
  const trunksRef = useRef<THREE.InstancedMesh>(null);
  const crowns1Ref = useRef<THREE.InstancedMesh>(null);
  const crowns2Ref = useRef<THREE.InstancedMesh>(null);

  useMemo(() => {
    setTimeout(() => {
      if (!trunksRef.current || !crowns1Ref.current || !crowns2Ref.current) return;
      const dummy = new THREE.Object3D();
      TREE_POSITIONS.forEach(([x, y, z], i) => {
        const s = 0.85 + ((i * 37) % 10) * 0.055;
        dummy.position.set(x, y + 2.0 * s, z);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, (i * 1.1) % 6.28, 0);
        dummy.updateMatrix();
        trunksRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y + 4.8 * s, z);
        dummy.scale.set(s * 1.15, s * 1.1, s * 1.15);
        dummy.updateMatrix();
        crowns1Ref.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x + 0.6 * s, y + 6.4 * s, z - 0.3 * s);
        dummy.scale.set(s * 0.82, s * 0.82, s * 0.82);
        dummy.updateMatrix();
        crowns2Ref.current!.setMatrixAt(i, dummy.matrix);
      });
      trunksRef.current.instanceMatrix.needsUpdate = true;
      crowns1Ref.current.instanceMatrix.needsUpdate = true;
      crowns2Ref.current.instanceMatrix.needsUpdate = true;
    }, 0);
  }, []);

  useFrame(({ clock }) => {
    if (fountainJetRef.current) {
      const t = clock.getElapsedTime();
      fountainJetRef.current.scale.y = 0.92 + Math.sin(t * 5) * 0.12;
      fountainJetRef.current.rotation.y = t * 0.9;
    }
  });

  return (
    <group>
      {/* Main Lush Campus Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.02, 0]}>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* === REAL SAITM INTERLOCKING PAVER BRICK ROAD NETWORK === */}
      {/* 1. Main Entrance & Bus Bay Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0.02, 82]} receiveShadow>
        <planeGeometry args={[21, 56]} />
        <meshStandardMaterial map={roadTexV} roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 44]} receiveShadow>
        <planeGeometry args={[11, 28]} />
        <meshStandardMaterial map={roadTexV} roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -48]} receiveShadow>
        <planeGeometry args={[11, 86]} />
        <meshStandardMaterial map={roadTexV} roughness={0.86} />
      </mesh>

      {/* 2. South Cross Boulevard (z = 60) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.025, 60]} receiveShadow>
        <planeGeometry args={[8.5, 206]} />
        <meshStandardMaterial map={roadTexH} roughness={0.86} />
      </mesh>

      {/* 3. Central Academic Avenue (z = -16) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.025, -16]} receiveShadow>
        <planeGeometry args={[9, 206]} />
        <meshStandardMaterial map={roadTexH} roughness={0.86} />
      </mesh>

      {/* 4. North Hostel Road (z = -68) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.025, -68]} receiveShadow>
        <planeGeometry args={[8.5, 194]} />
        <meshStandardMaterial map={roadTexH} roughness={0.86} />
      </mesh>

      {/* 5. West & East Ring Roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-56, 0.02, -4]} receiveShadow>
        <planeGeometry args={[7.5, 134]} />
        <meshStandardMaterial map={roadTexV} roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[56, 0.02, -4]} receiveShadow>
        <planeGeometry args={[7.5, 134]} />
        <meshStandardMaterial map={roadTexV} roughness={0.86} />
      </mesh>

      {/* === BLACK & WHITE PAINTED CURBS + TRIMMED GREEN HEDGES (v1_01.jpg, v1_05.jpg) === */}
      {/* Main Avenue West Curb & Hedge */}
      <mesh position={[-7.6, 0.14, 80]} receiveShadow>
        <boxGeometry args={[0.35, 0.28, 46]} />
        <meshStandardMaterial map={curbTex} roughness={0.75} />
      </mesh>
      <mesh position={[-8.6, 0.65, 80]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 1.05, 45]} />
        <meshStandardMaterial color="#2f6a2d" roughness={0.92} />
      </mesh>
      {/* Main Avenue North Approach Curbs & Topiary Shrubs */}
      {[-5.8, 5.8].map((cx) => (
        <group key={cx}>
          <mesh position={[cx, 0.14, 44]} receiveShadow>
            <boxGeometry args={[0.32, 0.28, 22]} />
            <meshStandardMaterial map={curbTex} roughness={0.75} />
          </mesh>
          <mesh position={[cx + (cx < 0 ? -1.1 : 1.1), 0.55, 44]} castShadow>
            <boxGeometry args={[1.4, 0.9, 21]} />
            <meshStandardMaterial color="#367632" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Center Island Median Hedge between Entrance Lane and Bus Bay (v1_01.jpg) */}
      <mesh position={[7.4, 0.14, 82]} receiveShadow>
        <boxGeometry args={[1.6, 0.28, 16]} />
        <meshStandardMaterial map={curbTex} roughness={0.75} />
      </mesh>
      <mesh position={[7.4, 0.62, 82]} castShadow>
        <boxGeometry args={[1.25, 0.85, 15]} />
        <meshStandardMaterial color="#2d662a" roughness={0.92} />
      </mesh>

      {/* === 3 PARKED YELLOW SAITM COLLEGE BUSES (Signature Real Campus Detail!) === */}
      <SAITMCollegeBus position={[13.4, 0, 93]} bannerTex={busBannerTex} />
      <SAITMCollegeBus position={[13.4, 0, 81]} bannerTex={busBannerTex} />
      <SAITMCollegeBus position={[13.4, 0, 69]} bannerTex={busBannerTex} />

      {/* Welcome Freshers Standee near Block B/A Academic Avenue (v2_05.jpg) */}
      <group position={[-15.5, 0, -23]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow>
          <boxGeometry args={[2.4, 2.8, 0.14]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <mesh position={[0, 1.5, 0.09]}>
          <planeGeometry args={[2.25, 2.6]} />
          <meshStandardMaterial
            map={welcomeStandeeTex}
            emissiveMap={welcomeStandeeTex}
            emissive="#ffffff"
            emissiveIntensity={0.45}
            roughness={0.8}
          />
        </mesh>
      </group>

      {/* Paved Footpaths linking Quad to Library, Canteen, Temple */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 16]} receiveShadow>
        <circleGeometry args={[17.5, 40]} />
        <meshStandardMaterial map={tileTex} roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-20, 0.03, 16]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial map={tileTex} roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0.03, 16]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial map={tileTex} roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-63, 0.03, 20]} receiveShadow>
        <planeGeometry args={[16, 6]} />
        <meshStandardMaterial map={tileTex} roughness={0.85} />
      </mesh>

      {/* Central Campus Fountain & Manicured Topiary Quad */}
      <group position={[0, 0, 16]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.1, 4.4, 0.9, 28]} />
          <meshStandardMaterial color="#e7dfd3" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[3.5, 3.5, 0.25, 28]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.25} transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.65, 1.1, 1.8, 16]} />
          <meshStandardMaterial color="#d6cbb8" roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.35, 0]} castShadow>
          <cylinderGeometry args={[1.6, 0.5, 0.45, 20]} />
          <meshStandardMaterial color="#e7dfd3" roughness={0.5} />
        </mesh>
        <mesh ref={fountainJetRef} position={[0, 3.25, 0]}>
          <coneGeometry args={[0.9, 1.7, 14]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.1} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 5.2, 0.3, Math.sin(a) * 5.2]}>
              <dodecahedronGeometry args={[0.55, 0]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#f43f5e' : '#f59e0b'} roughness={0.8} />
            </mesh>
          );
        })}
      </group>

      {/* === REAL SAITM TERRACOTTA-RED MAIN ENTRANCE GATE (v1_01.jpg) === */}
      <group position={[0, 0, 107.5]}>
        {/* Left & Right Terracotta Red Masonry Gate Pillars */}
        <mesh position={[-9.8, 3.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 7.8, 3.2]} />
          <meshStandardMaterial color="#9e3b33" roughness={0.72} />
        </mesh>
        <mesh position={[9.8, 3.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 7.8, 3.2]} />
          <meshStandardMaterial color="#9e3b33" roughness={0.72} />
        </mesh>
        {/* Overhead Terracotta Portal Beam */}
        <mesh position={[0, 7.1, 0]} castShadow>
          <boxGeometry args={[24.0, 2.3, 2.4]} />
          <meshStandardMaterial color="#a63d34" roughness={0.65} />
        </mesh>
        {/* Front & Back SAITM Gate Signboards */}
        <mesh position={[0, 7.1, 1.25]}>
          <planeGeometry args={[18.2, 2.2]} />
          <meshStandardMaterial
            map={gateSignTex}
            emissiveMap={gateSignTex}
            emissive="#ffffff"
            emissiveIntensity={isNight ? 0.95 : 0.55}
            roughness={0.85}
          />
        </mesh>
        <mesh position={[0, 7.1, -1.25]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[18.2, 2.2]} />
          <meshStandardMaterial
            map={gateSignTex}
            emissiveMap={gateSignTex}
            emissive="#ffffff"
            emissiveIntensity={isNight ? 0.95 : 0.55}
            roughness={0.85}
          />
        </mesh>
        {/* Open Iron Gate Wings */}
        <mesh position={[-6.8, 1.6, -1.2]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[2.6, 3.0, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[6.8, 1.6, -1.2]} rotation={[0, -0.35, 0]}>
          <boxGeometry args={[2.6, 3.0, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Security Guard Booth */}
        <mesh position={[14.5, 1.6, -2]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 3.2, 3.4]} />
          <meshStandardMaterial color="#f5e6d8" roughness={0.65} />
        </mesh>
        <mesh position={[14.5, 3.4, -2]} castShadow>
          <boxGeometry args={[4.0, 0.45, 4.0]} />
          <meshStandardMaterial color="#9e3b33" roughness={0.5} />
        </mesh>
      </group>

      {/* === EXPOSED RED-BRICK CAMPUS PERIMETER WALL (IMG_20261229_170328_9.jpg & v2_10.jpg) === */}
      <group>
        <mesh position={[0, 1.9, -118]} receiveShadow>
          <boxGeometry args={[244, 3.8, 1.1]} />
          <meshStandardMaterial map={brickWallTex} color="#a44d3c" roughness={0.88} />
        </mesh>
        <mesh position={[-122, 1.9, -2]} receiveShadow>
          <boxGeometry args={[1.1, 3.8, 232]} />
          <meshStandardMaterial map={brickWallTex} color="#a44d3c" roughness={0.88} />
        </mesh>
        <mesh position={[122, 1.9, -2]} receiveShadow>
          <boxGeometry args={[1.1, 3.8, 232]} />
          <meshStandardMaterial map={brickWallTex} color="#a44d3c" roughness={0.88} />
        </mesh>
        <mesh position={[-66, 1.9, 108]} receiveShadow>
          <boxGeometry args={[112, 3.8, 1.1]} />
          <meshStandardMaterial map={brickWallTex} color="#a44d3c" roughness={0.88} />
        </mesh>
        <mesh position={[66, 1.9, 108]} receiveShadow>
          <boxGeometry args={[112, 3.8, 1.1]} />
          <meshStandardMaterial map={brickWallTex} color="#a44d3c" roughness={0.88} />
        </mesh>
      </group>

      {/* === INSTANCED LUSH SHADE TREES === */}
      <instancedMesh ref={trunksRef} args={[undefined, undefined, TREE_POSITIONS.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.42, 4.0, 7]} />
        <meshStandardMaterial color="#6b4423" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={crowns1Ref} args={[undefined, undefined, TREE_POSITIONS.length]} castShadow>
        <dodecahedronGeometry args={[2.35, 1]} />
        <meshStandardMaterial color="#2d6a36" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={crowns2Ref} args={[undefined, undefined, TREE_POSITIONS.length]} castShadow>
        <dodecahedronGeometry args={[1.85, 1]} />
        <meshStandardMaterial color="#3c8844" roughness={0.85} />
      </instancedMesh>

      {/* === TROPICAL PALM TREES ALONG MAIN ENTRANCE (v1_01.jpg & v1_05.jpg) === */}
      {PALM_POSITIONS.map(([px, py, pz], idx) => (
        <group key={`palm_${idx}`} position={[px, py, pz]}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.36, 6.4, 8]} />
            <meshStandardMaterial color="#7c5c43" roughness={0.95} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((fi) => {
            const ang = (fi / 6) * Math.PI * 2 + idx * 0.4;
            return (
              <mesh
                key={fi}
                position={[Math.cos(ang) * 1.45, 6.2, Math.sin(ang) * 1.45]}
                rotation={[Math.sin(ang) * 0.55, ang, -0.55]}
                castShadow
              >
                <boxGeometry args={[2.8, 0.12, 0.72]} />
                <meshStandardMaterial color="#3f7d38" roughness={0.85} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* === SAITM CAMPUS PENNANT FLAGS (Purple, Crimson, Yellow) === */}
      {PENNANT_FLAGS.map((f, idx) => (
        <group key={`flag_${idx}`} position={f.pos}>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 5.0, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
          </mesh>
          <mesh position={[0.45, 4.5, 0]}>
            <coneGeometry args={[0.42, 1.05, 4]} />
            <meshStandardMaterial color={f.color} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* === SOLAR-POWERED CAMPUS STREET LIGHTS (v2_10.jpg, v2_late_01.jpg) === */}
      {STREET_LAMPS.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 6.4, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Angled Solar Panel on Top */}
          <mesh position={[0, 6.65, 0]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.95, 0.08, 0.65]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0, 6.25, 0.35]}>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial
              color={isNight ? '#fef08a' : '#e2e8f0'}
              emissive="#f59e0b"
              emissiveIntensity={isNight ? 3.0 : 0.05}
            />
          </mesh>
          {isNight && idx % 2 === 0 && (
            <pointLight position={[0, 6.0, 0]} color="#fde68a" intensity={28} distance={38} decay={1.6} />
          )}
        </group>
      ))}

      {/* Campus Benches */}
      {BENCHES.map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.12, 0.62]} />
            <meshStandardMaterial color="#92400e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.92, -0.26]} rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[2.2, 0.45, 0.1]} />
            <meshStandardMaterial color="#92400e" roughness={0.8} />
          </mesh>
          <mesh position={[-0.85, 0.25, 0]}>
            <boxGeometry args={[0.12, 0.5, 0.52]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} />
          </mesh>
          <mesh position={[0.85, 0.25, 0]}>
            <boxGeometry args={[0.12, 0.5, 0.52]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
