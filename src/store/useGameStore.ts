import { create } from 'zustand';
import { INITIAL_SPAWN } from '../data/campusData';
import { ACHIEVEMENTS, MISSIONS } from '../data/missionsData';
import {
  ActiveModal,
  CharacterConfig,
  GameScreen,
  GraphicsQuality,
  MiniGameId,
  NearbyInteractable,
  ToastNotification,
  Vec3,
  WeatherType,
} from '../types/game';
import { soundManager } from '../audio/SoundManager';

const SAVE_KEY = 'saitm_campus_adventure_save_v1';

interface SavedProgress {
  character: CharacterConfig;
  xp: number;
  coins: number;
  completedMissions: string[];
  unlockedBadges: string[];
  collectedIds: string[];
  visitedLocations: string[];
  footballGoals: number;
  basketballScores: number;
  cricketRuns: number;
  canteenOrders: number;
  templeBellRings: number;
  playerPos: Vec3;
  activeMissionId: string;
  miniGameHighScores?: Record<string, number>;
}

export interface MobileInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (positive = forward)
  running: boolean;
  jumpRequested: boolean;
  interactRequested: boolean;
}

export interface GameState {
  screen: GameScreen;
  activeModal: ActiveModal;
  hasSaveData: boolean;

  // Player
  character: CharacterConfig;
  playerPos: Vec3;
  playerYaw: number;
  teleportTarget: Vec3 | null;
  currentZoneId: string;
  currentZoneName: string;

  // Progression
  xp: number;
  coins: number;
  activeMissionId: string;
  completedMissions: string[];
  unlockedBadges: string[];
  collectedIds: string[];
  visitedLocations: string[];
  footballGoals: number;
  basketballScores: number;
  cricketRuns: number;
  canteenOrders: number;
  templeBellRings: number;
  miniGameHighScores: Record<string, number>;
  activeMiniGame: MiniGameId;

  // World & Settings
  timeOfDay: number; // 0..24 hours (10.5 = 10:30 AM)
  autoTimeCycle: boolean;
  weather: WeatherType;
  graphicsQuality: GraphicsQuality;
  muted: boolean;
  volume: number;
  showMobileControls: boolean;

  // Interactive UI
  nearbyInteractable: NearbyInteractable | null;
  activeNpcId: string | null;
  waypoint: { position: Vec3; label: string } | null;
  toasts: ToastNotification[];
  bellRingNonce: number;
  basketballShotNonce: number;
  cricketHitNonce: number;
  footballKickNonce: number;

  // Live mobile controls ref-like state (mutated smoothly or updated)
  mobileInput: MobileInputState;

  // Actions
  startNewGame: () => void;
  continueGame: () => void;
  setScreen: (screen: GameScreen) => void;
  setActiveModal: (modal: ActiveModal) => void;
  updateCharacter: (patch: Partial<CharacterConfig>) => void;
  setPlayerTransform: (pos: Vec3, yaw: number) => void;
  teleportTo: (pos: Vec3, zoneName?: string) => void;
  clearTeleport: () => void;
  setCurrentZone: (id: string, name: string) => void;
  setNearbyInteractable: (item: NearbyInteractable | null) => void;
  openDialogue: (npcId: string) => void;
  openMiniGames: (game?: MiniGameId) => void;
  setActiveMiniGame: (game: MiniGameId) => void;
  rewardMiniGame: (gameKey: string, score: number, xpGain: number, coinsGain: number, countsForSports?: boolean) => void;
  setWaypoint: (wp: { position: Vec3; label: string } | null) => void;
  setActiveMissionId: (id: string) => void;

  // Gameplay Events
  addXP: (amount: number, reason?: string) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  recordLocationVisit: (locationId: string, locationName: string) => void;
  completeClassroomCheckin: () => void;
  ringTempleBell: () => void;
  collectItem: (id: string, name: string, kind: 'book' | 'crest') => void;
  orderCanteenFood: (itemName: string, price: number) => boolean;
  recordFootballGoal: () => void;
  recordBasketballScore: () => void;
  recordCricketHit: (runs: number) => void;
  triggerBasketballShot: () => void;
  triggerCricketHit: () => void;
  triggerFootballKick: () => void;

  // Settings
  setTimeOfDay: (h: number) => void;
  advanceTime: (deltaHours: number) => void;
  setAutoTimeCycle: (v: boolean) => void;
  setWeather: (w: WeatherType) => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  setShowMobileControls: (v: boolean) => void;

  // Mobile inputs
  setMobileMove: (x: number, y: number) => void;
  toggleMobileRun: () => void;
  requestMobileJump: () => void;
  consumeMobileJump: () => void;
  requestMobileInteract: () => void;
  consumeMobileInteract: () => void;

  // Toasts & Persistence
  pushToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
  saveProgress: () => void;
  resetProgress: () => void;
}

const DEFAULT_CHARACTER: CharacterConfig = {
  name: 'SAITM Explorer',
  gender: 'male',
  shirtColor: '#2563eb',
  pantsColor: '#1e293b',
  hairColor: '#1c1917',
  skinColor: '#d99b66',
  hasBackpack: true,
};

function loadSavedProgress(): SavedProgress | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedProgress;
  } catch {
    return null;
  }
}

export function getLevelFromXP(xp: number): { level: number; currentLevelXP: number; nextLevelXP: number; progress: number } {
  // Level 1: 0..200, Level 2: 200..450, etc.
  let level = 1;
  let threshold = 200;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level++;
    threshold = Math.round(threshold * 1.25);
  }
  return {
    level,
    currentLevelXP: remaining,
    nextLevelXP: threshold,
    progress: Math.min(1, remaining / threshold),
  };
}

export function getMissionProgressCount(missionId: string, state: GameState): number {
  switch (missionId) {
    case 'mission_classroom':
      return state.completedMissions.includes('mission_classroom') ? 1 : 0;
    case 'mission_temple':
      return state.templeBellRings > 0 ? 1 : 0;
    case 'mission_canteen':
      return state.canteenOrders > 0 ? 1 : 0;
    case 'mission_library':
      return state.collectedIds.filter((id) => id.startsWith('book_')).length;
    case 'mission_hostels':
      return ['hostel_columbus', 'hostel_xavier', 'hostel_girls'].filter((h) =>
        state.visitedLocations.includes(h)
      ).length;
    case 'mission_sports':
      return state.footballGoals + state.basketballScores > 0 ? 1 : 0;
    case 'mission_blocks':
      return ['block_a', 'block_b', 'block_c', 'block_d', 'block_e'].filter((b) =>
        state.visitedLocations.includes(b)
      ).length;
    case 'mission_secrets':
      return state.collectedIds.filter((id) => id.startsWith('crest_')).length;
    default:
      return 0;
  }
}

const existingSave = typeof window !== 'undefined' ? loadSavedProgress() : null;
const isTouchDevice =
  typeof window !== 'undefined' &&
  ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 900);

export const useGameStore = create<GameState>((set, get) => {
  const completeMissionById = (missionId: string) => {
    const state = get();
    if (state.completedMissions.includes(missionId)) return;
    const def = MISSIONS.find((m) => m.id === missionId);
    if (!def) return;

    const newCompleted = [...state.completedMissions, missionId];
    const newBadges = state.unlockedBadges.includes(def.badgeId)
      ? state.unlockedBadges
      : [...state.unlockedBadges, def.badgeId];

    // Pick next incomplete mission automatically
    const nextMission = MISSIONS.find((m) => !newCompleted.includes(m.id));

    set({
      completedMissions: newCompleted,
      unlockedBadges: newBadges,
      xp: state.xp + def.xpReward,
      coins: state.coins + def.coinsReward,
      activeMissionId: nextMission ? nextMission.id : missionId,
    });

    soundManager.playMissionComplete();

    get().pushToast({
      title: `Mission ${def.number} Complete!`,
      message: `${def.title} (+${def.xpReward} XP, +${def.coinsReward} Coins)`,
      variant: 'mission',
    });

    const badge = ACHIEVEMENTS.find((a) => a.id === def.badgeId);
    if (badge) {
      setTimeout(() => {
        get().pushToast({
          title: `Achievement Unlocked: ${badge.icon} ${badge.title}`,
          message: badge.description,
          variant: 'achievement',
        });
      }, 900);
    }

    get().saveProgress();
  };

  return {
    screen: 'menu',
    activeModal: null,
    hasSaveData: Boolean(existingSave),

    character: existingSave?.character ?? DEFAULT_CHARACTER,
    playerPos: existingSave?.playerPos ?? INITIAL_SPAWN,
    playerYaw: Math.PI, // Facing North (-Z)
    teleportTarget: null,
    currentZoneId: 'main_gate',
    currentZoneName: 'SAITM Main Gate',

    xp: existingSave?.xp ?? 0,
    coins: existingSave?.coins ?? 250,
    activeMissionId: existingSave?.activeMissionId ?? 'mission_classroom',
    completedMissions: existingSave?.completedMissions ?? [],
    unlockedBadges: existingSave?.unlockedBadges ?? [],
    collectedIds: existingSave?.collectedIds ?? [],
    visitedLocations: existingSave?.visitedLocations ?? ['main_gate'],
    footballGoals: existingSave?.footballGoals ?? 0,
    basketballScores: existingSave?.basketballScores ?? 0,
    cricketRuns: existingSave?.cricketRuns ?? 0,
    canteenOrders: existingSave?.canteenOrders ?? 0,
    templeBellRings: existingSave?.templeBellRings ?? 0,
    miniGameHighScores: existingSave?.miniGameHighScores ?? {},
    activeMiniGame: 'hub',

    timeOfDay: 15.6, // Warm golden-afternoon SAITM campus light
    autoTimeCycle: true,
    weather: 'sunny',
    graphicsQuality: 'high',
    muted: false,
    volume: 0.65,
    showMobileControls: isTouchDevice,

    nearbyInteractable: null,
    activeNpcId: null,
    waypoint: null,
    toasts: [],
    bellRingNonce: 0,
    basketballShotNonce: 0,
    cricketHitNonce: 0,
    footballKickNonce: 0,

    mobileInput: {
      moveX: 0,
      moveY: 0,
      running: false,
      jumpRequested: false,
      interactRequested: false,
    },

    startNewGame: () => {
      soundManager.startAmbience();
      soundManager.playClick();
      const char = get().character;
      set({
        screen: 'playing',
        activeModal: null,
        character: char,
        playerPos: INITIAL_SPAWN,
        teleportTarget: INITIAL_SPAWN,
        playerYaw: Math.PI,
        xp: 0,
        coins: 250,
        activeMissionId: 'mission_classroom',
        completedMissions: [],
        unlockedBadges: [],
        collectedIds: [],
        visitedLocations: ['main_gate'],
        footballGoals: 0,
        basketballScores: 0,
        cricketRuns: 0,
        canteenOrders: 0,
        templeBellRings: 0,
        waypoint: { position: [-7, 0.2, -39], label: 'Block A — Room A-101' },
      });
      get().saveProgress();
      get().pushToast({
        title: 'Welcome to SAITM!',
        message: 'Explore the campus, talk to NPCs (E), and complete all 8 missions!',
        variant: 'info',
      });
    },

    continueGame: () => {
      soundManager.startAmbience();
      soundManager.playClick();
      const saved = loadSavedProgress();
      if (saved) {
        set({
          screen: 'playing',
          activeModal: null,
          character: saved.character,
          xp: saved.xp,
          coins: saved.coins,
          completedMissions: saved.completedMissions,
          unlockedBadges: saved.unlockedBadges,
          collectedIds: saved.collectedIds,
          visitedLocations: saved.visitedLocations,
          footballGoals: saved.footballGoals,
          basketballScores: saved.basketballScores,
          cricketRuns: saved.cricketRuns,
          canteenOrders: saved.canteenOrders,
          templeBellRings: saved.templeBellRings,
          playerPos: saved.playerPos,
          teleportTarget: saved.playerPos,
          activeMissionId: saved.activeMissionId,
        });
      } else {
        get().startNewGame();
      }
    },

    setScreen: (screen) => set({ screen }),
    setActiveModal: (activeModal) => {
      soundManager.playClick();
      set({ activeModal });
    },

    updateCharacter: (patch) => {
      set((s) => ({ character: { ...s.character, ...patch } }));
      get().saveProgress();
    },

    setPlayerTransform: (playerPos, playerYaw) => set({ playerPos, playerYaw }),

    teleportTo: (pos, zoneName) => {
      soundManager.playClick();
      set({
        teleportTarget: pos,
        playerPos: pos,
        activeModal: null,
      });
      if (zoneName) {
        get().pushToast({
          title: 'Fast Traveled',
          message: `Arrived at ${zoneName}`,
          variant: 'info',
        });
      }
    },

    clearTeleport: () => set({ teleportTarget: null }),

    setCurrentZone: (currentZoneId, currentZoneName) => {
      if (get().currentZoneId !== currentZoneId) {
        set({ currentZoneId, currentZoneName });
      }
    },

    setNearbyInteractable: (nearbyInteractable) => set({ nearbyInteractable }),

    openDialogue: (npcId) => {
      soundManager.playClick();
      set({ activeNpcId: npcId, activeModal: 'dialogue' });
    },

    openMiniGames: (game = 'hub') => {
      soundManager.playClick();
      set({ activeMiniGame: game, activeModal: 'games' });
    },

    setActiveMiniGame: (activeMiniGame) => {
      soundManager.playClick();
      set({ activeMiniGame });
    },

    rewardMiniGame: (gameKey, score, xpGain, coinsGain, countsForSports = false) => {
      const state = get();
      const prevBest = state.miniGameHighScores[gameKey] ?? 0;
      const isNewBest = score > prevBest;
      const nextScores = isNewBest
        ? { ...state.miniGameHighScores, [gameKey]: score }
        : state.miniGameHighScores;

      set({
        xp: state.xp + xpGain,
        coins: state.coins + coinsGain,
        miniGameHighScores: nextScores,
        footballGoals: gameKey === 'penalty' ? state.footballGoals + score : state.footballGoals,
        cricketRuns: gameKey === 'cricket' ? state.cricketRuns + score : state.cricketRuns,
      });

      soundManager.playCollect();
      get().pushToast({
        title: isNewBest ? `🏆 New High Score: ${score}!` : `Mini-Game Complete!`,
        message: `Earned +${xpGain} XP & +${coinsGain} Coins`,
        variant: 'sport',
      });

      if (countsForSports && score > 0 && !get().completedMissions.includes('mission_sports')) {
        completeMissionById('mission_sports');
      }
      get().saveProgress();
    },

    setWaypoint: (waypoint) => {
      soundManager.playClick();
      set({ waypoint });
    },

    setActiveMissionId: (activeMissionId) => {
      const m = MISSIONS.find((x) => x.id === activeMissionId);
      set({
        activeMissionId,
        waypoint: m ? { position: m.targetPosition, label: m.title } : null,
      });
    },

    addXP: (amount, reason) => {
      set((s) => ({ xp: s.xp + amount }));
      if (reason) {
        get().pushToast({
          title: `+${amount} XP`,
          message: reason,
          variant: 'xp',
        });
      }
      get().saveProgress();
    },

    addCoins: (amount) => {
      set((s) => ({ coins: s.coins + amount }));
      get().saveProgress();
    },

    spendCoins: (amount) => {
      if (get().coins < amount) return false;
      set((s) => ({ coins: s.coins - amount }));
      get().saveProgress();
      return true;
    },

    recordLocationVisit: (locationId, locationName) => {
      const state = get();
      if (state.visitedLocations.includes(locationId)) return;

      const nextVisited = [...state.visitedLocations, locationId];
      set({ visitedLocations: nextVisited, xp: state.xp + 25 });
      soundManager.playCollect();

      get().pushToast({
        title: `Discovered: ${locationName}`,
        message: '+25 XP Campus Discovery Bonus',
        variant: 'discovery',
      });

      // Check Mission 5: Hostels
      const hostelsFound = ['hostel_columbus', 'hostel_xavier', 'hostel_girls'].filter((h) =>
        nextVisited.includes(h)
      ).length;
      if (hostelsFound === 3) {
        completeMissionById('mission_hostels');
      }

      // Check Mission 7: All 5 Academic Blocks
      const blocksFound = ['block_a', 'block_b', 'block_c', 'block_d', 'block_e'].filter((b) =>
        nextVisited.includes(b)
      ).length;
      if (blocksFound === 5) {
        completeMissionById('mission_blocks');
      }

      get().saveProgress();
    },

    completeClassroomCheckin: () => {
      if (get().completedMissions.includes('mission_classroom')) {
        get().pushToast({
          title: 'Room A-101',
          message: 'You already attended today’s CSE Orientation lecture!',
          variant: 'info',
        });
        return;
      }
      completeMissionById('mission_classroom');
    },

    ringTempleBell: () => {
      soundManager.playTempleBell();
      set((s) => ({
        templeBellRings: s.templeBellRings + 1,
        bellRingNonce: s.bellRingNonce + 1,
      }));
      if (!get().completedMissions.includes('mission_temple')) {
        completeMissionById('mission_temple');
      } else {
        get().pushToast({
          title: 'Sacred Temple Bell',
          message: 'A peaceful chime echoes across the SAITM Temple garden.',
          variant: 'info',
        });
      }
      get().saveProgress();
    },

    collectItem: (id, name, kind) => {
      const state = get();
      if (state.collectedIds.includes(id)) return;
      const nextCollected = [...state.collectedIds, id];
      set({ collectedIds: nextCollected, xp: state.xp + 40 });
      soundManager.playCollect();

      get().pushToast({
        title: kind === 'book' ? `Rare Book Found!` : `Golden Crest Found!`,
        message: `${name} (+40 XP)`,
        variant: 'xp',
      });

      if (kind === 'book') {
        const count = nextCollected.filter((x) => x.startsWith('book_')).length;
        if (count >= 3) completeMissionById('mission_library');
      } else {
        const count = nextCollected.filter((x) => x.startsWith('crest_')).length;
        if (count >= 6) completeMissionById('mission_secrets');
      }
      get().saveProgress();
    },

    orderCanteenFood: (itemName, price) => {
      if (!get().spendCoins(price)) return false;
      soundManager.playCollect();
      set((s) => ({ canteenOrders: s.canteenOrders + 1 }));
      get().pushToast({
        title: `Order Served: ${itemName}`,
        message: 'Fresh & delicious from SAITM Canteen!',
        variant: 'info',
      });
      if (!get().completedMissions.includes('mission_canteen')) {
        completeMissionById('mission_canteen');
      }
      get().saveProgress();
      return true;
    },

    recordFootballGoal: () => {
      soundManager.playWhistleCheer();
      set((s) => ({ footballGoals: s.footballGoals + 1, xp: s.xp + 50 }));
      get().pushToast({
        title: '⚽ GOOOAL!!',
        message: 'Incredible strike on the SAITM Football Ground! (+50 XP)',
        variant: 'sport',
      });
      if (!get().completedMissions.includes('mission_sports')) {
        completeMissionById('mission_sports');
      }
      get().saveProgress();
    },

    recordBasketballScore: () => {
      soundManager.playWhistleCheer();
      set((s) => ({ basketballScores: s.basketballScores + 1, xp: s.xp + 50 }));
      get().pushToast({
        title: '🏀 SWISH! 3-Pointer!',
        message: 'Nothing but net at SAITM Basketball Court! (+50 XP)',
        variant: 'sport',
      });
      if (!get().completedMissions.includes('mission_sports')) {
        completeMissionById('mission_sports');
      }
      get().saveProgress();
    },

    recordCricketHit: (runs) => {
      soundManager.playWhistleCheer();
      set((s) => ({ cricketRuns: s.cricketRuns + runs, xp: s.xp + runs * 5 }));
      get().pushToast({
        title: runs === 6 ? '🏏 MASSIVE SIX!!' : '🏏 CRACKING FOUR!',
        message: `Over the boundary on SAITM Cricket Oval! (+${runs * 5} XP)`,
        variant: 'sport',
      });
      if (!get().completedMissions.includes('mission_sports')) {
        completeMissionById('mission_sports');
      }
      get().saveProgress();
    },

    triggerBasketballShot: () => set((s) => ({ basketballShotNonce: s.basketballShotNonce + 1 })),
    triggerCricketHit: () => set((s) => ({ cricketHitNonce: s.cricketHitNonce + 1 })),
    triggerFootballKick: () => set((s) => ({ footballKickNonce: s.footballKickNonce + 1 })),

    setTimeOfDay: (timeOfDay) => set({ timeOfDay: ((timeOfDay % 24) + 24) % 24 }),
    advanceTime: (deltaHours) => {
      if (!get().autoTimeCycle) return;
      set((s) => ({ timeOfDay: (s.timeOfDay + deltaHours) % 24 }));
    },
    setAutoTimeCycle: (autoTimeCycle) => set({ autoTimeCycle }),
    setWeather: (weather) => set({ weather }),
    setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
    toggleMute: () => {
      const next = !get().muted;
      soundManager.setMuted(next);
      set({ muted: next });
    },
    setVolume: (volume) => {
      soundManager.setVolume(volume);
      set({ volume });
    },
    setShowMobileControls: (showMobileControls) => set({ showMobileControls }),

    setMobileMove: (moveX, moveY) =>
      set((s) => ({ mobileInput: { ...s.mobileInput, moveX, moveY } })),
    toggleMobileRun: () =>
      set((s) => ({ mobileInput: { ...s.mobileInput, running: !s.mobileInput.running } })),
    requestMobileJump: () =>
      set((s) => ({ mobileInput: { ...s.mobileInput, jumpRequested: true } })),
    consumeMobileJump: () =>
      set((s) => ({ mobileInput: { ...s.mobileInput, jumpRequested: false } })),
    requestMobileInteract: () =>
      set((s) => ({ mobileInput: { ...s.mobileInput, interactRequested: true } })),
    consumeMobileInteract: () =>
      set((s) => ({ mobileInput: { ...s.mobileInput, interactRequested: false } })),

    pushToast: (toast) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
      setTimeout(() => {
        get().dismissToast(id);
      }, 4200);
    },

    dismissToast: (id) =>
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    saveProgress: () => {
      try {
        const s = get();
        const payload: SavedProgress = {
          character: s.character,
          xp: s.xp,
          coins: s.coins,
          completedMissions: s.completedMissions,
          unlockedBadges: s.unlockedBadges,
          collectedIds: s.collectedIds,
          visitedLocations: s.visitedLocations,
          footballGoals: s.footballGoals,
          basketballScores: s.basketballScores,
          cricketRuns: s.cricketRuns,
          canteenOrders: s.canteenOrders,
          templeBellRings: s.templeBellRings,
          playerPos: s.playerPos,
          activeMissionId: s.activeMissionId,
          miniGameHighScores: s.miniGameHighScores,
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        set({ hasSaveData: true });
      } catch {
        // Ignore storage quota errors
      }
    },

    resetProgress: () => {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {}
      set({ hasSaveData: false });
      get().startNewGame();
    },
  };
});
