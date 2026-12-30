import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { soundManager } from '../../audio/SoundManager';

export const SkyAndWeather: React.FC = () => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const weather = useGameStore((s) => s.weather);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const advanceTime = useGameStore((s) => s.advanceTime);
  const currentZoneId = useGameStore((s) => s.currentZoneId);
  const { scene } = useThree();

  const sunRef = useRef<THREE.DirectionalLight>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const rainRef = useRef<THREE.Points>(null);

  // Cloud cluster layout
  const cloudData = useMemo(() => {
    const items: { x: number; y: number; z: number; scale: number; speed: number }[] = [];
    for (let i = 0; i < 18; i++) {
      items.push({
        x: (Math.random() - 0.5) * 260,
        y: 44 + Math.random() * 20,
        z: (Math.random() - 0.5) * 260,
        scale: 1.4 + Math.random() * 1.8,
        speed: 0.6 + Math.random() * 0.7,
      });
    }
    return items;
  }, []);

  // Rain particles geometry
  const rainGeo = useMemo(() => {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 180;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Compute lighting colors from timeOfDay (0..24)
  const {
    skyColor,
    fogColor,
    sunPos,
    sunColor,
    sunIntensity,
    ambientIntensity,
    isNight,
  } = useMemo(() => {
    const angle = ((timeOfDay - 6) / 24) * Math.PI * 2; // 6am = 0, noon = PI/2, 6pm = PI
    const sunY = Math.sin(angle) * 115;
    const sunX = Math.cos(angle) * 115;
    const sunZ = 42;
    const daylight = Math.max(0, Math.sin(angle)); // 0 at night, 1 at noon
    const night = timeOfDay < 5.7 || timeOfDay > 19.0;
    const isGolden = (timeOfDay >= 5.5 && timeOfDay <= 7.8) || (timeOfDay >= 16.5 && timeOfDay <= 19.2);

    const sky = new THREE.Color();
    if (night) {
      // Crisp moonlit twilight-indigo night sky (clear & atmospheric, never pitch-black)
      sky.set('#1a2b52');
    } else if (isGolden) {
      sky.set('#f97316').lerp(new THREE.Color('#3b82f6'), daylight * 0.65);
    } else {
      sky.set('#60a5fa').lerp(new THREE.Color('#93c5fd'), daylight * 0.5);
    }

    if (weather === 'cloudy') {
      sky.lerp(new THREE.Color('#64748b'), 0.45);
    } else if (weather === 'rainy') {
      sky.lerp(new THREE.Color('#334155'), 0.55);
    }

    const sColor = night
      ? '#dbeafe'
      : isGolden
      ? '#fdba74'
      : '#fffbeb';

    let sInt = night ? 1.05 : 0.65 + daylight * 1.35;
    if (weather === 'cloudy') sInt *= 0.75;
    if (weather === 'rainy') sInt *= 0.6;

    const aInt = night ? 0.98 : weather === 'rainy' ? 0.65 : 0.65 + daylight * 0.25;

    return {
      skyColor: sky.getStyle(),
      fogColor: sky.clone().lerp(new THREE.Color('#94a3b8'), night ? 0.16 : 0.22).getStyle(),
      sunPos: [sunX, Math.max(28, Math.abs(sunY)), sunZ] as [number, number, number],
      sunColor: sColor,
      sunIntensity: sInt,
      ambientIntensity: aInt,
      isNight: night,
    };
  }, [timeOfDay, weather]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    // 1 real minute = ~1.5 in-game hours
    advanceTime(delta * 0.025);
    soundManager.setEnvironment(currentZoneId, isNight);

    scene.background = new THREE.Color(skyColor);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(fogColor);
    }

    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const c = cloudData[idx];
        child.position.x += c.speed * delta * (weather === 'rainy' ? 2.4 : 1);
        if (child.position.x > 145) child.position.x = -145;
      });
    }

    if (weather === 'rainy' && rainRef.current) {
      const posAttr = rainRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - 34 * delta;
        if (y < 0) y = 48;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  const shadowMapSize = graphicsQuality === 'high' ? 2048 : graphicsQuality === 'medium' ? 1024 : 512;

  return (
    <>
      <fog attach="fog" args={[fogColor, isNight ? 105 : 80, weather === 'rainy' ? 185 : 275]} />
      <hemisphereLight
        args={[isNight ? '#8ab4ff' : '#dbeafe', isNight ? '#3d4f6e' : '#3f6212', ambientIntensity]}
      />
      {/* Soft moonlit fill light at night so shadows never crush into pitch black */}
      {isNight && <ambientLight color="#b8d0ff" intensity={0.45} />}
      <directionalLight
        ref={sunRef}
        position={sunPos}
        intensity={sunIntensity}
        color={sunColor}
        castShadow={graphicsQuality !== 'low'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-125}
        shadow-camera-right={125}
        shadow-camera-top={125}
        shadow-camera-bottom={-125}
        shadow-camera-near={10}
        shadow-camera-far={300}
        shadow-bias={-0.0005}
      />

      {/* Visible Sun / Moon orb */}
      <mesh position={[sunPos[0] * 1.4, Math.max(25, sunPos[1] * 1.15), sunPos[2] * 1.4]}>
        <sphereGeometry args={[isNight ? 4.5 : 6.5, 20, 20]} />
        <meshBasicMaterial color={isNight ? '#e2e8f0' : '#fef08a'} />
      </mesh>

      {/* Stars at night */}
      {isNight && <Stars radius={160} depth={40} count={1800} factor={4} saturation={0.2} fade speed={0.5} />}

      {/* Stylized volumetric clouds */}
      <group ref={cloudsRef}>
        {cloudData.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={c.scale}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[4.2, 1]} />
              <meshStandardMaterial
                color={weather === 'rainy' ? '#64748b' : isNight ? '#334155' : '#ffffff'}
                roughness={0.95}
                transparent
                opacity={weather === 'cloudy' || weather === 'rainy' ? 0.92 : 0.8}
              />
            </mesh>
            <mesh position={[3.6, -0.6, 0.8]}>
              <dodecahedronGeometry args={[3.1, 1]} />
              <meshStandardMaterial
                color={weather === 'rainy' ? '#475569' : isNight ? '#1e293b' : '#f8fafc'}
                roughness={0.95}
                transparent
                opacity={0.85}
              />
            </mesh>
            <mesh position={[-3.4, -0.5, -0.6]}>
              <dodecahedronGeometry args={[3.3, 1]} />
              <meshStandardMaterial
                color={weather === 'rainy' ? '#475569' : isNight ? '#1e293b' : '#f1f5f9'}
                roughness={0.95}
                transparent
                opacity={0.85}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3D Rain particles */}
      {weather === 'rainy' && (
        <points ref={rainRef} geometry={rainGeo}>
          <pointsMaterial color="#bae6fd" size={0.35} transparent opacity={0.65} />
        </points>
      )}
    </>
  );
};
