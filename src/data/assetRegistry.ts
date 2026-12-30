/**
 * SAITM Campus Asset Registry
 *
 * Structured so real GLB/GLTF 3D campus models and real SAITM campus photographs
 * can replace procedural placeholders simply by filling `modelUrl` or `photoUrl`
 * and placing files under `/public/models/` or `/public/photos/`.
 */

export interface BuildingAssetEntry {
  id: string;
  displayName: string;
  modelUrl: string | null;
  photoUrl: string | null;
  scale: [number, number, number];
  yOffset: number;
}

export const CAMPUS_ASSET_REGISTRY: Record<string, BuildingAssetEntry> = {
  block_a: {
    id: 'block_a',
    displayName: 'Academic Block A',
    modelUrl: null, // e.g. '/models/block_a.glb'
    photoUrl: null, // e.g. '/photos/block_a.jpg'
    scale: [1, 1, 1],
    yOffset: 0,
  },
  block_b: {
    id: 'block_b',
    displayName: 'Academic Block B',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  block_c: {
    id: 'block_c',
    displayName: 'Academic Block C',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  block_d: {
    id: 'block_d',
    displayName: 'Academic Block D',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  block_e: {
    id: 'block_e',
    displayName: 'Academic Block E',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  temple: {
    id: 'temple',
    displayName: 'SAITM College Temple',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  library: {
    id: 'library',
    displayName: 'Library',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  canteen: {
    id: 'canteen',
    displayName: 'SAITM Canteen',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  hostel_columbus: {
    id: 'hostel_columbus',
    displayName: 'Columbus Hostel',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  hostel_xavier: {
    id: 'hostel_xavier',
    displayName: 'Xavier Boys Hostel',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
  hostel_girls: {
    id: 'hostel_girls',
    displayName: 'Girls Hostel',
    modelUrl: null,
    photoUrl: null,
    scale: [1, 1, 1],
    yOffset: 0,
  },
};
