import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CAMPUS_LOCATIONS,
  COLLECTIBLES,
  NPCS,
} from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';
import { getSurfaceHeightAt, resolvePlayerMovement } from '../../utils/physics';
import { soundManager } from '../../audio/SoundManager';
import { NearbyInteractable } from '../../types/game';

export const PlayerCharacter: React.FC = () => {
  const { camera, gl } = useThree();
  const character = useGameStore((s) => s.character);
  const screen = useGameStore((s) => s.screen);
  const activeModal = useGameStore((s) => s.activeModal);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isNight = timeOfDay < 6.0 || timeOfDay > 18.2;

  // Articulated anatomical rig refs (realistic human joints!)
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);

  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);

  const posRef = useRef(new THREE.Vector3(...useGameStore.getState().playerPos));
  const velYRef = useRef(0);
  const isGroundedRef = useRef(true);

  // Character heading (PI = facing North -Z)
  const charYawRef = useRef(Math.PI);
  // 360° free orbit camera angles & zoom distance
  const camYawRef = useRef(0); // 0 sits at +Z looking toward -Z (right behind charYaw=PI)
  const camPitchRef = useRef(0.28);
  const camDistRef = useRef(6.4);

  // Track manual 360° orbit so walking heading stays locked while looking around,
  // and camera gently auto-follows behind the character when not manually orbiting.
  const isDraggingRef = useRef(false);
  const lastManualOrbitTimeRef = useRef(-10);
  const lockedMoveCamYawRef = useRef<number | null>(null);
  const lastInputSigRef = useRef('0,0');

  const keysRef = useRef<Record<string, boolean>>({});
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const animCycleRef = useRef(0);
  const stepTimerRef = useRef(0);
  const syncTimerRef = useRef(0);
  const lastInteractIdRef = useRef<string | null>(null);

  const triggerInteraction = () => {
    const state = useGameStore.getState();
    const target = state.nearbyInteractable;
    if (!target) return;

    switch (target.type) {
      case 'npc':
        state.openDialogue(target.id);
        break;
      case 'temple_bell':
        state.ringTempleBell();
        break;
      case 'canteen_counter':
        state.setActiveModal('canteen');
        break;
      case 'book': {
        const item = COLLECTIBLES.find((c) => c.id === target.id);
        if (item) state.collectItem(item.id, item.name, 'book');
        break;
      }
      case 'crest': {
        const item = COLLECTIBLES.find((c) => c.id === target.id);
        if (item) state.collectItem(item.id, item.name, 'crest');
        break;
      }
      case 'classroom':
        state.completeClassroomCheckin();
        break;
      case 'football':
        state.triggerFootballKick();
        break;
      case 'basketball':
        state.triggerBasketballShot();
        break;
      case 'cricket':
        state.triggerCricketHit();
        break;
      case 'arcade':
        state.openMiniGames('hub');
        break;
    }
  };

  // Keyboard, 360° mouse-drag orbit & scroll-wheel zoom listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const code = e.code;
      keysRef.current[code] = true;

      const state = useGameStore.getState();
      if (state.screen !== 'playing') return;

      if (code === 'Escape') {
        if (state.activeModal) {
          state.setActiveModal(null);
        } else {
          state.setActiveModal('pause');
        }
        return;
      }

      if (code === 'KeyM') {
        state.setActiveModal(state.activeModal === 'map' ? null : 'map');
        return;
      }

      if (code === 'KeyG') {
        if (state.activeModal === 'games') {
          state.setActiveModal(null);
        } else {
          const ctxGame =
            state.currentZoneId === 'football_ground'
              ? 'penalty'
              : state.currentZoneId === 'cricket_ground'
              ? 'cricket'
              : 'hub';
          state.openMiniGames(ctxGame);
        }
        return;
      }

      if (state.activeModal) return;

      if (code === 'Space' && isGroundedRef.current) {
        velYRef.current = 8.4;
        isGroundedRef.current = false;
        soundManager.playJump();
      }

      if (code === 'KeyE') {
        triggerInteraction();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (useGameStore.getState().screen !== 'playing' || useGameStore.getState().activeModal) return;
      isDraggingRef.current = true;
      // Preserve current movement basis while freely looking 360° around!
      if (lockedMoveCamYawRef.current === null) {
        lockedMoveCamYawRef.current = camYawRef.current;
      }
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      camYawRef.current -= dx * 0.006;
      camPitchRef.current = Math.max(-0.08, Math.min(1.12, camPitchRef.current + dy * 0.0045));
      lastManualOrbitTimeRef.current = performance.now() * 0.001;
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (useGameStore.getState().screen !== 'playing' || useGameStore.getState().activeModal) return;
      camDistRef.current = Math.max(3.2, Math.min(12.5, camDistRef.current + e.deltaY * 0.004));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const nowSec = performance.now() * 0.001;
    const state = useGameStore.getState();

    // Handle Fast Travel / Teleport requests
    if (state.teleportTarget) {
      posRef.current.set(...state.teleportTarget);
      velYRef.current = 0;
      state.clearTeleport();
    }

    // Cinematic flyover camera when on the Main Menu
    if (screen === 'menu') {
      const t = clock.getElapsedTime() * 0.14;
      camera.position.set(Math.sin(t) * 68, 28 + Math.sin(t * 1.5) * 4, 16 + Math.cos(t) * 68);
      camera.lookAt(0, 4, -8);
      if (rootRef.current) {
        rootRef.current.position.copy(posRef.current);
      }
      return;
    }

    const locked = Boolean(activeModal);
    const keys = keysRef.current;
    const mobile = state.mobileInput;

    // Consume mobile jump / interact requests
    if (!locked && mobile.jumpRequested) {
      state.consumeMobileJump();
      if (isGroundedRef.current) {
        velYRef.current = 8.4;
        isGroundedRef.current = false;
        soundManager.playJump();
      }
    }
    if (!locked && mobile.interactRequested) {
      state.consumeMobileInteract();
      triggerInteraction();
    }

    // Optional keyboard 360° camera rotation (Q / R)
    if (!locked) {
      if (keys['KeyQ']) {
        if (lockedMoveCamYawRef.current === null) lockedMoveCamYawRef.current = camYawRef.current;
        camYawRef.current += 2.1 * dt;
        lastManualOrbitTimeRef.current = nowSec;
      }
      if (keys['KeyR']) {
        if (lockedMoveCamYawRef.current === null) lockedMoveCamYawRef.current = camYawRef.current;
        camYawRef.current -= 2.1 * dt;
        lastManualOrbitTimeRef.current = nowSec;
      }
    }

    // Movement input vector
    let inputForward = 0;
    let inputRight = 0;
    if (!locked) {
      if (keys['KeyW'] || keys['ArrowUp']) inputForward += 1;
      if (keys['KeyS'] || keys['ArrowDown']) inputForward -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) inputRight += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) inputRight -= 1;

      if (Math.abs(mobile.moveX) > 0.05 || Math.abs(mobile.moveY) > 0.05) {
        inputRight += mobile.moveX;
        inputForward += mobile.moveY;
      }
    }

    const isMoving = Math.hypot(inputForward, inputRight) > 0.08;
    const isRunning = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || mobile.running);
    const moveSpeed = isRunning ? 14.5 : 8.2;

    // Input direction signature so changing movement direction adopts the current 360° camera view,
    // while keeping the exact walking direction steady if you orbit 360° without changing keys!
    const inputSig = `${Math.round(inputForward)},${Math.round(inputRight)}`;
    if (!isMoving) {
      lockedMoveCamYawRef.current = null;
    } else if (inputSig !== lastInputSigRef.current) {
      // User changed movement direction -> unlock so movement aligns to where they're looking now
      lockedMoveCamYawRef.current = null;
    }
    lastInputSigRef.current = inputSig;

    // While the player holds the same direction after orbiting 360°, keep walking on that exact path!
    // As soon as they change direction (or stop and start again), movement aligns with the new 360° view.
    const movementBasisYaw =
      lockedMoveCamYawRef.current !== null ? lockedMoveCamYawRef.current : camYawRef.current;

    if (isMoving) {
      const len = Math.hypot(inputForward, inputRight);
      const nf = inputForward / len;
      const nr = inputRight / len;

      // Planar forward & right vectors from movementBasisYaw
      const forwardX = -Math.sin(movementBasisYaw);
      const forwardZ = -Math.cos(movementBasisYaw);
      const rightX = Math.cos(movementBasisYaw);
      const rightZ = -Math.sin(movementBasisYaw);

      const moveX = forwardX * nf + rightX * nr;
      const moveZ = forwardZ * nf + rightZ * nr;

      const nextX = posRef.current.x + moveX * moveSpeed * dt;
      const nextZ = posRef.current.z + moveZ * moveSpeed * dt;
      const [rx, rz] = resolvePlayerMovement(posRef.current.x, posRef.current.z, nextX, nextZ);
      posRef.current.x = rx;
      posRef.current.z = rz;

      // Smoothly turn character to face the exact direction of movement
      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - charYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      charYawRef.current += diff * Math.min(1, dt * 13);

      // Gentle auto-follow camera behind the character's movement direction
      // ONLY when not manually orbiting 360° and not holding a locked-heading orbit!
      if (
        !isDraggingRef.current &&
        lockedMoveCamYawRef.current === null &&
        nowSec - lastManualOrbitTimeRef.current > 1.8 &&
        inputForward >= 0
      ) {
        const desiredBehindCamYaw = charYawRef.current - Math.PI;
        let camDiff = desiredBehindCamYaw - camYawRef.current;
        while (camDiff > Math.PI) camDiff -= Math.PI * 2;
        while (camDiff < -Math.PI) camDiff += Math.PI * 2;
        camYawRef.current += camDiff * Math.min(1, dt * 2.4);
      }

      // Walk/run stride & footstep SFX
      animCycleRef.current += dt * (isRunning ? 13.5 : 8.5);
      stepTimerRef.current += dt;
      if (isGroundedRef.current && stepTimerRef.current > (isRunning ? 0.27 : 0.42)) {
        stepTimerRef.current = 0;
        soundManager.playFootstep(isRunning);
      }
    } else {
      animCycleRef.current = 0;
    }

    // Vertical physics + staircase/plinth surface height
    const floorY = getSurfaceHeightAt(posRef.current.x, posRef.current.z, posRef.current.y);
    velYRef.current -= 22 * dt;
    posRef.current.y += velYRef.current * dt;

    if (posRef.current.y <= floorY) {
      posRef.current.y = floorY;
      velYRef.current = 0;
      isGroundedRef.current = true;
    } else if (posRef.current.y - floorY > 0.15) {
      isGroundedRef.current = false;
    }

    // Apply root transform
    if (rootRef.current) {
      rootRef.current.position.copy(posRef.current);
      rootRef.current.rotation.y = charYawRef.current;
    }

    // === REALISTIC ARTICULATED HUMAN ANIMATION (Hips, Knees, Shoulders, Elbows, Spine, Head) ===
    const t = clock.getElapsedTime();
    const c = animCycleRef.current;
    const damp = Math.min(1, dt * 14);

    if (!isGroundedRef.current) {
      // Dynamic mid-air jump pose
      if (leftHipRef.current) leftHipRef.current.rotation.x = THREE.MathUtils.lerp(leftHipRef.current.rotation.x, -0.55, damp);
      if (rightHipRef.current) rightHipRef.current.rotation.x = THREE.MathUtils.lerp(rightHipRef.current.rotation.x, 0.28, damp);
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, 0.85, damp);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, 0.45, damp);
      if (leftShoulderRef.current) leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, -0.75, damp);
      if (rightShoulderRef.current) rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, -0.75, damp);
      if (leftElbowRef.current) leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, -0.55, damp);
      if (rightElbowRef.current) rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, -0.55, damp);
      if (torsoRef.current) torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, 0.14, damp);
    } else if (isMoving) {
      const legAmp = isRunning ? 0.78 : 0.48;
      const armAmp = isRunning ? 0.85 : 0.45;
      const sL = Math.sin(c);
      const sR = Math.sin(c + Math.PI);

      // Hip stride + natural knee bend on recovery phase
      if (leftHipRef.current) leftHipRef.current.rotation.x = THREE.MathUtils.lerp(leftHipRef.current.rotation.x, -sL * legAmp, damp);
      if (rightHipRef.current) rightHipRef.current.rotation.x = THREE.MathUtils.lerp(rightHipRef.current.rotation.x, -sR * legAmp, damp);

      const kneeL = Math.max(0.06, -Math.cos(c) * (isRunning ? 0.95 : 0.55));
      const kneeR = Math.max(0.06, -Math.cos(c + Math.PI) * (isRunning ? 0.95 : 0.55));
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, kneeL, damp);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, kneeR, damp);

      // Counter-swinging shoulders + natural elbow bend
      if (leftShoulderRef.current) leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, sL * armAmp, damp);
      if (rightShoulderRef.current) rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, sR * armAmp, damp);
      const elbowBase = isRunning ? -0.95 : -0.35;
      if (leftElbowRef.current) leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, elbowBase - Math.max(0, sL) * 0.25, damp);
      if (rightElbowRef.current) rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, elbowBase - Math.max(0, sR) * 0.25, damp);

      // Subtle athletic forward lean & stride bounce + torso counter-twist
      if (pelvisRef.current) {
        pelvisRef.current.position.y = 0.93 + Math.abs(Math.sin(c)) * (isRunning ? 0.085 : 0.045);
      }
      if (torsoRef.current) {
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, isRunning ? 0.16 : 0.05, damp);
        torsoRef.current.rotation.y = THREE.MathUtils.lerp(torsoRef.current.rotation.y, -sL * 0.09, damp);
      }
      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, sL * 0.06, damp);
      }
    } else {
      // Natural relaxed breathing idle stance
      if (leftHipRef.current) leftHipRef.current.rotation.x = THREE.MathUtils.lerp(leftHipRef.current.rotation.x, 0, damp);
      if (rightHipRef.current) rightHipRef.current.rotation.x = THREE.MathUtils.lerp(rightHipRef.current.rotation.x, 0, damp);
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, 0.04, damp);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, 0.04, damp);
      if (leftShoulderRef.current) leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, Math.sin(t * 1.6) * 0.03, damp);
      if (rightShoulderRef.current) rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, -Math.sin(t * 1.6) * 0.03, damp);
      if (leftElbowRef.current) leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, -0.14, damp);
      if (rightElbowRef.current) rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, -0.14, damp);
      if (pelvisRef.current) pelvisRef.current.position.y = 0.93 + Math.sin(t * 2.1) * 0.014;
      if (torsoRef.current) {
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, 0, damp);
        torsoRef.current.rotation.y = THREE.MathUtils.lerp(torsoRef.current.rotation.y, 0, damp);
      }
      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, Math.sin(t * 0.7) * 0.08, damp * 0.5);
      }
    }

    // Smooth 360° 3rd-person orbit camera with ground clamp
    const camDist = camDistRef.current;
    const camY = Math.max(posRef.current.y + 0.6, posRef.current.y + 1.65 + Math.sin(camPitchRef.current) * camDist);
    const desiredCamPos = new THREE.Vector3(
      posRef.current.x + Math.sin(camYawRef.current) * Math.cos(camPitchRef.current) * camDist,
      camY,
      posRef.current.z + Math.cos(camYawRef.current) * Math.cos(camPitchRef.current) * camDist
    );
    camera.position.lerp(desiredCamPos, Math.min(1, dt * 12));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.48, posRef.current.z);

    // Periodic store sync for MiniMap, Zone Discovery & Proximity Interactables (~10Hz)
    syncTimerRef.current += dt;
    if (syncTimerRef.current >= 0.1) {
      syncTimerRef.current = 0;
      const px = posRef.current.x;
      const py = posRef.current.y;
      const pz = posRef.current.z;
      state.setPlayerTransform([px, py, pz], charYawRef.current);

      let foundZone = { id: 'campus', name: 'SAITM Campus Grounds' };
      for (const loc of CAMPUS_LOCATIONS) {
        const d = Math.hypot(px - loc.position[0], pz - loc.position[2]);
        if (d <= loc.radius) {
          foundZone = { id: loc.id, name: loc.name };
          state.recordLocationVisit(loc.id, loc.name);
          break;
        }
      }
      state.setCurrentZone(foundZone.id, foundZone.name);

      let best: NearbyInteractable | null = null;
      const consider = (cand: NearbyInteractable) => {
        if (!best || cand.distance < best.distance) best = cand;
      };

      for (const npc of NPCS) {
        const d = Math.hypot(px - npc.position[0], pz - npc.position[2]);
        if (d < 4.5) {
          consider({
            id: npc.id,
            label: `Talk to ${npc.name}`,
            sublabel: npc.roleLabel,
            type: 'npc',
            position: npc.position,
            distance: d,
          });
        }
      }

      const dBell = Math.hypot(px - -76.2, pz - 20);
      if (dBell < 4.8) {
        consider({
          id: 'temple_bell',
          label: 'Ring Sacred Temple Bell',
          sublabel: 'SAITM Mandir',
          type: 'temple_bell',
          position: [-76.6, 2.2, 20],
          distance: dBell,
        });
      }

      const dCanteen = Math.hypot(px - 39.2, pz - 16);
      if (dCanteen < 4.5) {
        consider({
          id: 'canteen_counter',
          label: 'Order Food from Menu',
          sublabel: 'SAITM Canteen',
          type: 'canteen_counter',
          position: [40, 1.3, 16],
          distance: dCanteen,
        });
      }

      const dClass = Math.hypot(px - -7.2, pz - -42.5);
      if (dClass < 4.8 && py < 2.2) {
        consider({
          id: 'classroom_a101',
          label: 'Check In — Room A-101',
          sublabel: 'Academic Block A',
          type: 'classroom',
          position: [-7.2, 1.2, -42.5],
          distance: dClass,
        });
      }

      for (const col of COLLECTIBLES) {
        if (state.collectedIds.includes(col.id)) continue;
        const d = Math.hypot(px - col.position[0], py - (col.position[1] - 1.1), pz - col.position[2]);
        if (d < 3.4) {
          consider({
            id: col.id,
            label: col.kind === 'book' ? `Collect Book: ${col.name}` : `Collect ${col.name}`,
            sublabel: col.kind === 'book' ? 'Mission 4 — Library Explorer' : 'Mission 8 — Secret Campus',
            type: col.kind,
            position: col.position,
            distance: d,
          });
        }
      }

      if (px > 70 && px < 102 && pz > -7 && pz < 39) {
        consider({
          id: 'football_shoot',
          label: 'Kick Football Toward Goal!',
          sublabel: 'Playground 1 — Football Ground',
          type: 'football',
          position: [86, 0.5, 16],
          distance: 3.8,
        });
      }
      if (px > -68 && px < -44 && pz > 77 && pz < 95) {
        consider({
          id: 'basketball_shoot',
          label: 'Shoot 3-Pointer at Hoop!',
          sublabel: 'Playground 3 — Basketball Court',
          type: 'basketball',
          position: [-56, 1, 86],
          distance: 3.6,
        });
      }
      const dCricket = Math.hypot(px - 64, pz - 92);
      if (dCricket < 9) {
        consider({
          id: 'cricket_bat',
          label: 'Swing Cricket Bat!',
          sublabel: 'Playground 2 — Cricket Oval',
          type: 'cricket',
          position: [64, 1, 92],
          distance: dCricket * 0.4,
        });
      }

      // 3D SAITM Arcade Kiosk near Central Quad [9.5, 0, 22]
      const dArcade = Math.hypot(px - 9.5, pz - 22);
      if (dArcade < 4.2) {
        consider({
          id: 'saitm_arcade',
          label: 'Play SAITM Arcade Mini-Games!',
          sublabel: 'Bus Dash • Penalty • Cricket • Tech Quiz',
          type: 'arcade',
          position: [9.5, 1.5, 22],
          distance: dArcade,
        });
      }

      const bestId = best ? (best as NearbyInteractable).id : null;
      if (bestId !== lastInteractIdRef.current) {
        lastInteractIdRef.current = bestId;
        state.setNearbyInteractable(best);
      }
    }
  });

  const isFemale = character.gender === 'female';
  const shoulderX = isFemale ? 0.23 : 0.265;
  const hipX = isFemale ? 0.105 : 0.11;

  return (
    <group ref={rootRef} position={useGameStore.getState().playerPos}>
      {/* Gentle night visibility light around player so campus & NPCs stay crystal clear at night */}
      {isNight && <pointLight position={[0, 2.8, 0]} color="#fff7ed" intensity={8} distance={20} decay={1.6} />}

      {/* Realistic Soft Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <circleGeometry args={[0.48, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} />
      </mesh>

      {/* === REALISTIC ARTICULATED HUMAN STUDENT CHARACTER (Height ~1.82m) === */}
      <group ref={pelvisRef} position={[0, 0.93, 0]}>
        {/* Pelvis / Waist & Belt */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[isFemale ? 0.145 : 0.16, isFemale ? 0.155 : 0.155, 0.16, 14]} />
          <meshStandardMaterial color={character.pantsColor} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[isFemale ? 0.152 : 0.166, isFemale ? 0.152 : 0.166, 0.045, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.5} />
        </mesh>
        {/* Belt Buckle */}
        <mesh position={[0, 0.1, 0.162]}>
          <boxGeometry args={[0.06, 0.042, 0.02]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* === UPPER BODY / TORSO === */}
        <group ref={torsoRef} position={[0, 0.12, 0]}>
          {/* Tapered Chest & Hoodie Torso */}
          <mesh position={[0, 0.24, 0]} scale={[1.25, 1, 0.78]} castShadow>
            <cylinderGeometry args={[isFemale ? 0.155 : 0.185, isFemale ? 0.125 : 0.145, 0.48, 16]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
          </mesh>
          {/* Rounded Anatomical Shoulders */}
          <mesh position={[0, 0.45, 0]} scale={[1.15, 0.55, 0.78]} castShadow>
            <sphereGeometry args={[isFemale ? 0.18 : 0.21, 14, 12]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
          </mesh>
          {/* White Inner T-Shirt Collar & Hoodie Fold */}
          <mesh position={[0, 0.51, 0.02]}>
            <torusGeometry args={[0.088, 0.028, 8, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.49, -0.05]} rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.115, 0.036, 8, 16]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.75} />
          </mesh>
          {/* Front Hoodie Pocket */}
          <mesh position={[0, 0.12, 0.132]}>
            <boxGeometry args={[0.24, 0.13, 0.03]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.78} />
          </mesh>
          {/* SAITM Student ID Card & Lanyard */}
          <mesh position={[0, 0.36, 0.142]}>
            <boxGeometry args={[0.015, 0.2, 0.01]} />
            <meshStandardMaterial color="#b91c1c" />
          </mesh>
          <mesh position={[0, 0.24, 0.148]}>
            <boxGeometry args={[0.075, 0.105, 0.014]} />
            <meshStandardMaterial color="#fef08a" roughness={0.35} />
          </mesh>

          {/* Realistic Multi-Pocket Campus Backpack + Straps */}
          {character.hasBackpack && (
            <group position={[0, 0.27, -0.175]}>
              <mesh castShadow>
                <boxGeometry args={[0.28, 0.38, 0.14]} />
                <meshStandardMaterial color="#1e293b" roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.07, -0.08]} castShadow>
                <boxGeometry args={[0.23, 0.18, 0.05]} />
                <meshStandardMaterial color="#334155" roughness={0.75} />
              </mesh>
              {/* Shoulder Straps wrapping onto chest */}
              {[-0.12, 0.12].map((sx) => (
                <mesh key={sx} position={[sx, 0.08, 0.16]} rotation={[0.06, 0, 0]}>
                  <boxGeometry args={[0.045, 0.34, 0.28]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.8} />
                </mesh>
              ))}
            </group>
          )}

          {/* === NECK & SCULPTED REALISTIC HEAD === */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.064, 0.12, 12]} />
            <meshStandardMaterial color={character.skinColor} roughness={0.62} />
          </mesh>

          <group ref={headRef} position={[0, 0.72, 0.01]}>
            {/* Cranium & Sculpted Oval Face */}
            <mesh scale={[0.92, 1.08, 0.98]} castShadow>
              <sphereGeometry args={[0.138, 20, 18]} />
              <meshStandardMaterial color={character.skinColor} roughness={0.58} />
            </mesh>
            {/* Subtle Jaw / Chin Contour */}
            <mesh position={[0, -0.075, 0.025]} scale={[0.78, 0.75, 0.85]}>
              <sphereGeometry args={[0.1, 14, 12]} />
              <meshStandardMaterial color={character.skinColor} roughness={0.58} />
            </mesh>
            {/* Ears */}
            <mesh position={[-0.13, -0.01, -0.01]} scale={[0.45, 0.9, 0.65]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial color={character.skinColor} roughness={0.6} />
            </mesh>
            <mesh position={[0.13, -0.01, -0.01]} scale={[0.45, 0.9, 0.65]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial color={character.skinColor} roughness={0.6} />
            </mesh>
            {/* Sculpted Nose */}
            <mesh position={[0, -0.015, 0.135]} rotation={[0.22, 0, 0]}>
              <coneGeometry args={[0.02, 0.052, 8]} />
              <meshStandardMaterial color={character.skinColor} roughness={0.6} />
            </mesh>
            {/* Expressive Eyes (White Sclera + Iris + Pupil) & Eyebrows */}
            {[-0.048, 0.048].map((ex) => (
              <group key={ex} position={[ex, 0.018, 0.118]}>
                <mesh scale={[1.15, 0.82, 0.6]}>
                  <sphereGeometry args={[0.021, 10, 10]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.011]}>
                  <sphereGeometry args={[0.012, 10, 10]} />
                  <meshBasicMaterial color="#1e1b18" />
                </mesh>
                {/* Eyebrow */}
                <mesh position={[0, 0.032, 0.006]} rotation={[0, 0, ex < 0 ? 0.08 : -0.08]}>
                  <boxGeometry args={[0.042, 0.009, 0.01]} />
                  <meshStandardMaterial color={character.hairColor} roughness={0.85} />
                </mesh>
              </group>
            ))}
            {/* Subtle Natural Mouth */}
            <mesh position={[0, -0.068, 0.122]}>
              <boxGeometry args={[0.046, 0.01, 0.01]} />
              <meshStandardMaterial color="#9a4b43" roughness={0.5} />
            </mesh>

            {/* Layered Styled Hair */}
            <mesh position={[0, 0.042, -0.015]} scale={[0.98, 0.98, 1.02]} castShadow>
              <sphereGeometry args={[0.144, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
              <meshStandardMaterial color={character.hairColor} roughness={0.85} />
            </mesh>
            {/* Front Hair Fringe / Quiff */}
            <mesh position={[0.01, 0.125, 0.075]} rotation={[-0.25, 0, -0.15]} scale={[1.2, 0.6, 0.9]} castShadow>
              <sphereGeometry args={[0.078, 12, 10]} />
              <meshStandardMaterial color={character.hairColor} roughness={0.85} />
            </mesh>
            {/* Back/Side Hair Trim */}
            <mesh position={[0, -0.01, -0.095]} scale={[0.96, 1.0, 0.55]}>
              <sphereGeometry args={[0.12, 14, 12]} />
              <meshStandardMaterial color={character.hairColor} roughness={0.85} />
            </mesh>
            {isFemale && (
              <mesh position={[0, -0.06, -0.145]} rotation={[0.22, 0, 0]} castShadow>
                <capsuleGeometry args={[0.06, 0.24, 8, 12]} />
                <meshStandardMaterial color={character.hairColor} roughness={0.85} />
              </mesh>
            )}
          </group>

          {/* === LEFT ARTICULATED ARM (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand) === */}
          <group ref={leftShoulderRef} position={[-shoulderX, 0.43, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.2, 8, 10]} />
              <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.27, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.044, 0.18, 8, 10]} />
                <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
              </mesh>
              {/* Wrist & Hand */}
              <mesh position={[0, -0.245, 0.01]} scale={[0.85, 1.15, 0.65]} castShadow>
                <sphereGeometry args={[0.044, 10, 10]} />
                <meshStandardMaterial color={character.skinColor} roughness={0.62} />
              </mesh>
            </group>
          </group>

          {/* === RIGHT ARTICULATED ARM === */}
          <group ref={rightShoulderRef} position={[shoulderX, 0.43, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.2, 8, 10]} />
              <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.27, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.044, 0.18, 8, 10]} />
                <meshStandardMaterial color={character.shirtColor} roughness={0.72} />
              </mesh>
              {/* Wrist & Hand */}
              <mesh position={[0, -0.245, 0.01]} scale={[0.85, 1.15, 0.65]} castShadow>
                <sphereGeometry args={[0.044, 10, 10]} />
                <meshStandardMaterial color={character.skinColor} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === LEFT ARTICULATED LEG (Hip -> Thigh -> Knee -> Shin -> Sneaker) === */}
        <group ref={leftHipRef} position={[-hipX, -0.02, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 8, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.82} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.43, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 8, 12]} />
              <meshStandardMaterial color={character.pantsColor} roughness={0.82} />
            </mesh>
            {/* Realistic Campus Sneaker (Shoe Upper + White Midsole) */}
            <group position={[0, -0.43, 0.045]}>
              <mesh position={[0, 0.02, 0]} castShadow>
                <boxGeometry args={[0.115, 0.075, 0.24]} />
                <meshStandardMaterial color="#1e293b" roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <boxGeometry args={[0.122, 0.032, 0.25]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === RIGHT ARTICULATED LEG === */}
        <group ref={rightHipRef} position={[hipX, -0.02, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 8, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.82} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.43, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 8, 12]} />
              <meshStandardMaterial color={character.pantsColor} roughness={0.82} />
            </mesh>
            {/* Realistic Campus Sneaker */}
            <group position={[0, -0.43, 0.045]}>
              <mesh position={[0, 0.02, 0]} castShadow>
                <boxGeometry args={[0.115, 0.075, 0.24]} />
                <meshStandardMaterial color="#1e293b" roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <boxGeometry args={[0.122, 0.032, 0.25]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
