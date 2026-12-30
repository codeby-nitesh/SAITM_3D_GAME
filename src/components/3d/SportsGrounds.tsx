import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getBasketballCourtTexture,
  getFootballPitchTexture,
  getSignTexture,
} from '../../utils/textures';
import { useGameStore } from '../../store/useGameStore';
import { soundManager } from '../../audio/SoundManager';

export const SportsGrounds: React.FC = () => {
  const footballTex = useMemo(() => getFootballPitchTexture(), []);
  const basketballTex = useMemo(() => getBasketballCourtTexture(), []);
  const footballSign = useMemo(
    () => getSignTexture('FOOTBALL GROUND', 'PLAYGROUND 1 • KICK & SCORE!', '#14532d', '#4ade80'),
    []
  );
  const cricketSign = useMemo(
    () => getSignTexture('CRICKET OVAL', 'PLAYGROUND 2 • HIT A SIX!', '#166534', '#facc15'),
    []
  );
  const basketballSign = useMemo(
    () => getSignTexture('BASKETBALL COURT', 'PLAYGROUND 3 • SHOOT HOOPS!', '#9a3412', '#fbbf24'),
    []
  );

  // === FOOTBALL PHYSICS STATE ===
  const footballRef = useRef<THREE.Mesh>(null);
  const ballPos = useRef(new THREE.Vector3(86, 0.42, 16));
  const ballVel = useRef(new THREE.Vector3(0, 0, 0));
  const goalCooldown = useRef(0);
  const footballKickNonce = useGameStore((s) => s.footballKickNonce);

  // === BASKETBALL SHOT ANIMATION STATE ===
  const bballRef = useRef<THREE.Mesh>(null);
  const bballAnim = useRef({ active: false, t: 0, start: new THREE.Vector3(-56, 1.1, 86), end: new THREE.Vector3(-46.5, 3.2, 86) });
  const basketballShotNonce = useGameStore((s) => s.basketballShotNonce);

  // === CRICKET HIT ANIMATION STATE ===
  const cballRef = useRef<THREE.Mesh>(null);
  const cricketAnim = useRef({ active: false, t: 0, targetRuns: 6 });
  const cricketHitNonce = useGameStore((s) => s.cricketHitNonce);

  // Trigger powerful football shot toward nearest goal when player presses E near ball
  useEffect(() => {
    if (footballKickNonce === 0) return;
    const bp = ballPos.current;
    // Pick nearer goal (North goal at z=-7 or South goal at z=39)
    const targetZ = bp.z < 16 ? -7.5 : 39.5;
    const dir = new THREE.Vector3(86 - bp.x + (Math.random() - 0.5) * 1.4, 0, targetZ - bp.z).normalize();
    ballVel.current.set(dir.x * 22, 5.2, dir.z * 22);
    soundManager.playKick();
  }, [footballKickNonce]);

  // Trigger Basketball shot arc
  useEffect(() => {
    if (basketballShotNonce === 0) return;
    const [px, py, pz] = useGameStore.getState().playerPos;
    const targetHoopX = px < -56 ? -66.1 : -45.9;
    bballAnim.current = {
      active: true,
      t: 0,
      start: new THREE.Vector3(px, py + 1.5, pz),
      end: new THREE.Vector3(targetHoopX, 3.25, 86),
    };
    soundManager.playKick();
  }, [basketballShotNonce]);

  // Trigger Cricket batting six/four
  useEffect(() => {
    if (cricketHitNonce === 0) return;
    cricketAnim.current = {
      active: true,
      t: 0,
      targetRuns: Math.random() > 0.35 ? 6 : 4,
    };
    soundManager.playKick();
  }, [cricketHitNonce]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useGameStore.getState();
    const [px, , pz] = state.playerPos;

    // --- 1. Football dribble & goal physics ---
    if (goalCooldown.current > 0) goalCooldown.current -= dt;
    const bp = ballPos.current;
    const bv = ballVel.current;

    // Player dribbling bump when walking close to the football
    const dx = bp.x - px;
    const dz = bp.z - pz;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.35 && dist > 0.01 && goalCooldown.current <= 0) {
      const nx = dx / dist;
      const nz = dz / dist;
      bv.x += nx * 10 * dt * 12;
      bv.z += nz * 10 * dt * 12;
      bv.clampLength(0, 14);
    }

    // Gravity & bounce
    bp.addScaledVector(bv, dt);
    if (bp.y > 0.42 || bv.y > 0) {
      bv.y -= 18 * dt;
      if (bp.y <= 0.42) {
        bp.y = 0.42;
        bv.y = -bv.y * 0.45;
        if (Math.abs(bv.y) < 0.8) bv.y = 0;
      }
    }
    // Turf rolling friction
    const drag = Math.pow(0.28, dt);
    bv.x *= drag;
    bv.z *= drag;

    // Check Goal Scoring (North goal z <= -6.8 or South goal z >= 38.8, within goal width x: 82..90)
    if (goalCooldown.current <= 0 && bp.x > 82.2 && bp.x < 89.8 && (bp.z < -6.5 || bp.z > 38.5)) {
      goalCooldown.current = 2.4;
      state.recordFootballGoal();
      // Reset ball to center spot
      bp.set(86, 0.42, 16);
      bv.set(0, 0, 0);
    }

    // Keep ball within football ground bounds
    if (bp.x < 70) {
      bp.x = 70;
      bv.x = Math.abs(bv.x) * 0.6;
    }
    if (bp.x > 102) {
      bp.x = 102;
      bv.x = -Math.abs(bv.x) * 0.6;
    }
    if (bp.z < -7.5) {
      bp.z = -7.5;
      bv.z = Math.abs(bv.z) * 0.6;
    }
    if (bp.z > 39.5) {
      bp.z = 39.5;
      bv.z = -Math.abs(bv.z) * 0.6;
    }

    if (footballRef.current) {
      footballRef.current.position.copy(bp);
      footballRef.current.rotation.x += bv.z * dt * 1.4;
      footballRef.current.rotation.z -= bv.x * dt * 1.4;
    }

    // --- 2. Basketball parabolic shot ---
    if (bballRef.current) {
      const a = bballAnim.current;
      if (a.active) {
        a.t += dt * 1.25;
        const t = Math.min(1, a.t);
        const pos = new THREE.Vector3().lerpVectors(a.start, a.end, t);
        pos.y += Math.sin(t * Math.PI) * 3.8;
        bballRef.current.position.copy(pos);
        bballRef.current.rotation.x += dt * 8;
        if (t >= 1) {
          a.active = false;
          bballRef.current.position.set(-56, 0.34, 86);
          state.recordBasketballScore();
        }
      } else {
        bballRef.current.position.y = 0.34 + Math.abs(Math.sin(performance.now() * 0.003)) * 0.25;
      }
    }

    // --- 3. Cricket soaring ball animation ---
    if (cballRef.current) {
      const ca = cricketAnim.current;
      if (ca.active) {
        ca.t += dt * 0.9;
        const t = Math.min(1, ca.t);
        const start = new THREE.Vector3(64, 1.0, 92);
        const end = new THREE.Vector3(64 + 18, 0.2, 66);
        const pos = new THREE.Vector3().lerpVectors(start, end, t);
        pos.y += Math.sin(t * Math.PI) * (ca.targetRuns === 6 ? 14 : 3.5);
        cballRef.current.position.copy(pos);
        if (t >= 1) {
          ca.active = false;
          cballRef.current.position.set(64, 0.16, 91.5);
          state.recordCricketHit(ca.targetRuns);
        }
      }
    }
  });

  return (
    <group>
      {/* ================================================================ */}
      {/* PLAYGROUND 1: FOOTBALL GROUND (Center [86, 0, 16], size 34 x 48) */}
      {/* ================================================================ */}
      <group position={[86, 0, 16]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
          <planeGeometry args={[34, 48]} />
          <meshStandardMaterial map={footballTex} roughness={0.9} />
        </mesh>

        {/* North & South Goalposts */}
        {[-23.2, 23.2].map((gz, i) => (
          <group key={i} position={[0, 0, gz]}>
            {/* Left Post */}
            <mesh position={[-3.8, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 2.8, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
            {/* Right Post */}
            <mesh position={[3.8, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 2.8, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
            {/* Crossbar */}
            <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 7.8, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
            {/* Semi-transparent Goal Net */}
            <mesh position={[0, 1.4, gz < 0 ? -0.9 : 0.9]}>
              <boxGeometry args={[7.6, 2.75, 1.8]} />
              <meshStandardMaterial color="#e2e8f0" wireframe transparent opacity={0.45} />
            </mesh>
          </group>
        ))}

        {/* Concrete Campus Stage / Dais overlooking the Sports Ground (matching IMG_20261229_170328_9.jpg!) */}
        <mesh position={[-19.5, 0.22, 14]} castShadow receiveShadow>
          <boxGeometry args={[6.5, 0.44, 11.5]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>

        {/* Signboard on West Sideline */}
        <group position={[-17.8, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[6.6, 1.55, 0.16]} />
            <meshStandardMaterial color="#14532d" />
          </mesh>
          <mesh position={[0, 2.5, 0.1]}>
            <planeGeometry args={[6.4, 1.48]} />
            <meshStandardMaterial
              map={footballSign}
              emissiveMap={footballSign}
              emissive="#ffffff"
              emissiveIntensity={0.5}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[-2.6, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[2.6, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      </group>

      {/* Playable 3D Football */}
      <mesh ref={footballRef} position={[86, 0.42, 16]} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* ================================================================ */}
      {/* PLAYGROUND 2: CRICKET GROUND (Center [64, 0, 88], radius 23)     */}
      {/* ================================================================ */}
      <group position={[64, 0, 88]}>
        {/* Lush Cricket Oval */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} receiveShadow>
          <circleGeometry args={[22.5, 48]} />
          <meshStandardMaterial color="#2f8541" roughness={0.92} />
        </mesh>
        {/* White Boundary Rope Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[21.6, 22.1, 48]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Central Clay Pitch Strip */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
          <planeGeometry args={[2.8, 15]} />
          <meshStandardMaterial color="#d6b88d" roughness={0.9} />
        </mesh>
        {/* Wooden Wickets (3 Stumps at Both Ends) */}
        {[-6.5, 6.5].map((wz, wi) => (
          <group key={wi} position={[0, 0, wz]}>
            {[-0.22, 0, 0.22].map((wx, si) => (
              <mesh key={si} position={[wx, 0.48, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.96, 8]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.6} />
              </mesh>
            ))}
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[0.52, 0.05, 0.05]} />
              <meshStandardMaterial color="#fbbf24" />
            </mesh>
          </group>
        ))}

        {/* Cricket Pavilion Shelter */}
        <group position={[-21, 0, -10]} rotation={[0, 0.7, 0]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[6.4, 1.5, 0.16]} />
            <meshStandardMaterial color="#166534" />
          </mesh>
          <mesh position={[0, 2.5, 0.1]}>
            <planeGeometry args={[6.2, 1.45]} />
            <meshStandardMaterial
              map={cricketSign}
              emissiveMap={cricketSign}
              emissive="#ffffff"
              emissiveIntensity={0.5}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[-2.4, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[2.4, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      </group>

      {/* Interactive Cricket Ball */}
      <mesh ref={cballRef} position={[64, 0.16, 91.5]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} />
      </mesh>

      {/* ================================================================ */}
      {/* PLAYGROUND 3: BASKETBALL & OUTDOOR COURT (Center [-56, 0, 86])   */}
      {/* ================================================================ */}
      <group position={[-56, 0, 86]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} receiveShadow>
          <planeGeometry args={[24, 17]} />
          <meshStandardMaterial map={basketballTex} roughness={0.75} />
        </mesh>

        {/* Two Basketball Hoops (West & East ends) */}
        {[-11.2, 11.2].map((hx, idx) => {
          const dir = hx < 0 ? 1 : -1;
          return (
            <group key={idx} position={[hx, 0, 0]}>
              <mesh position={[0, 2.0, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.18, 4.0, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} />
              </mesh>
              <mesh position={[dir * 0.75, 3.7, 0]} castShadow>
                <boxGeometry args={[1.5, 0.14, 0.14]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} />
              </mesh>
              {/* Backboard */}
              <mesh position={[dir * 1.45, 3.85, 0]} castShadow>
                <boxGeometry args={[0.1, 1.35, 2.1]} />
                <meshStandardMaterial color="#f8fafc" transparent opacity={0.85} roughness={0.15} />
              </mesh>
              {/* Orange Rim */}
              <mesh position={[dir * 1.85, 3.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.36, 0.045, 8, 20]} />
                <meshStandardMaterial color="#f97316" metalness={0.5} />
              </mesh>
            </group>
          );
        })}

        {/* Signboard */}
        <group position={[0, 0, -9.8]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[6.6, 1.55, 0.16]} />
            <meshStandardMaterial color="#9a3412" />
          </mesh>
          <mesh position={[0, 2.5, 0.1]}>
            <planeGeometry args={[6.4, 1.48]} />
            <meshStandardMaterial
              map={basketballSign}
              emissiveMap={basketballSign}
              emissive="#ffffff"
              emissiveIntensity={0.5}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[-2.6, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[2.6, 1.1, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>

        {/* Outdoor Activity Fitness Bars (West of court) */}
        <group position={[-18, 0, 0]}>
          {[-2, 0, 2].map((z) => (
            <mesh key={z} position={[0, 1.3, z]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 2.6, 8]} />
              <meshStandardMaterial color="#0284c7" metalness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 4.2, 8]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Playable Basketball */}
      <mesh ref={bballRef} position={[-56, 0.34, 86]} castShadow>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshStandardMaterial color="#ea580c" roughness={0.55} />
      </mesh>
    </group>
  );
};
