export type Vec3 = [number, number, number];

export type WeatherType = 'sunny' | 'cloudy' | 'rainy';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type GameScreen = 'menu' | 'playing';
export type ActiveModal =
  | null
  | 'pause'
  | 'map'
  | 'missions'
  | 'character'
  | 'settings'
  | 'canteen'
  | 'dialogue'
  | 'games';

export type MiniGameId = 'hub' | 'penalty' | 'cricket' | 'dash' | 'trivia';

export interface CharacterConfig {
  name: string;
  gender: 'male' | 'female';
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  hasBackpack: boolean;
}

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
}

export interface WalkableSurface {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Either flat height or linear ramp along axis */
  type: 'flat' | 'rampZ' | 'rampX';
  yStart: number;
  yEnd: number;
}

export type LocationCategory =
  | 'academic'
  | 'temple'
  | 'hostel'
  | 'sports'
  | 'library'
  | 'canteen'
  | 'landmark';

export interface CampusLocation {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  category: LocationCategory;
  position: Vec3;
  spawnPoint: Vec3;
  radius: number;
  color: string;
  description: string;
}

export type NPCRole =
  | 'student'
  | 'teacher'
  | 'guard'
  | 'canteen_staff'
  | 'librarian'
  | 'hostel_student';

export interface DialogueOption {
  label: string;
  reply: string;
  action?: 'open_canteen' | 'track_mission' | 'tip' | 'close';
  missionId?: string;
}

export interface NPCDefinition {
  id: string;
  name: string;
  role: NPCRole;
  roleLabel: string;
  position: Vec3;
  patrolPoints?: Vec3[];
  rotationY?: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  gender: 'male' | 'female';
  greeting: string;
  options: DialogueOption[];
  locationId: string;
}

export interface MissionStep {
  id: string;
  label: string;
}

export interface MissionDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  xpReward: number;
  coinsReward: number;
  targetLocationId: string;
  targetPosition: Vec3;
  badgeId: string;
  requiredCount: number;
  hint: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface CollectibleItem {
  id: string;
  name: string;
  hint: string;
  position: Vec3;
  kind: 'book' | 'crest';
  lore: string;
}

export interface CanteenMenuItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  description: string;
  energyBoost: string;
}

export interface NearbyInteractable {
  id: string;
  label: string;
  sublabel?: string;
  type:
    | 'npc'
    | 'temple_bell'
    | 'canteen_counter'
    | 'book'
    | 'crest'
    | 'classroom'
    | 'football'
    | 'basketball'
    | 'cricket'
    | 'arcade';
  position: Vec3;
  distance: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  variant: 'mission' | 'xp' | 'discovery' | 'achievement' | 'info' | 'sport';
}
