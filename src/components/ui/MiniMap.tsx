import React, { useEffect, useRef } from 'react';
import { ACADEMIC_BLOCKS, CAMPUS_LOCATIONS, HOSTELS } from '../../data/campusData';
import { useGameStore } from '../../store/useGameStore';

export const MiniMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerPos = useGameStore((s) => s.playerPos);
  const playerYaw = useGameStore((s) => s.playerYaw);
  const waypoint = useGameStore((s) => s.waypoint);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 152;
    const cx = size / 2;
    const cy = size / 2;
    const scale = 0.92; // crisp tactical radar zoom

    const MINI_CODES: Record<string, string> = {
      main_gate: 'GATE',
      central_quad: 'QUAD',
      block_a: 'A',
      block_b: 'B',
      block_c: 'C',
      block_d: 'D',
      block_e: 'E',
      temple: 'TEMPLE',
      library: 'LIB',
      canteen: 'CAFE',
      hostel_columbus: 'COL',
      hostel_xavier: 'XAV',
      hostel_girls: 'GIRLS',
      football_ground: 'FB',
      cricket_ground: 'CRK',
      basketball_court: 'BB',
    };

    const toMap = (wx: number, wz: number): [number, number] => [
      cx + (wx - playerPos[0]) * scale,
      cy + (wz - playerPos[2]) * scale,
    ];

    ctx.clearRect(0, 0, size, size);

    // Circular clipping mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.clip();

    // Grass background
    ctx.fillStyle = '#15291e';
    ctx.fillRect(0, 0, size, size);

    // Roads
    ctx.fillStyle = '#334155';
    const drawRectWorld = (x: number, z: number, w: number, d: number, color: string) => {
      const [mx, mz] = toMap(x - w / 2, z - d / 2);
      ctx.fillStyle = color;
      ctx.fillRect(mx, mz, w * scale, d * scale);
    };

    // Road network
    drawRectWorld(0, 62, 10, 98, '#3f4b5e');
    drawRectWorld(0, -48, 10, 86, '#3f4b5e');
    drawRectWorld(0, 60, 206, 8, '#3f4b5e');
    drawRectWorld(0, -16, 206, 8, '#3f4b5e');
    drawRectWorld(0, -68, 194, 8, '#3f4b5e');
    drawRectWorld(-56, -4, 7, 134, '#3f4b5e');
    drawRectWorld(56, -4, 7, 134, '#3f4b5e');

    // Central Quad
    const [qx, qz] = toMap(0, 16);
    ctx.beginPath();
    ctx.arc(qx, qz, 17 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Sports Grounds
    drawRectWorld(86, 16, 34, 48, '#166534');
    const [crx, crz] = toMap(64, 88);
    ctx.beginPath();
    ctx.arc(crx, crz, 22 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#15803d';
    ctx.fill();
    drawRectWorld(-56, 86, 24, 17, '#9a3412');

    // Academic Blocks
    for (const b of ACADEMIC_BLOCKS) {
      drawRectWorld(b.position[0], b.position[2], b.width, b.depth, '#3b82f6');
    }
    // Hostels
    for (const h of HOSTELS) {
      drawRectWorld(h.position[0], h.position[2], h.width, h.depth, '#06b6d4');
    }
    // Library, Canteen, Temple
    drawRectWorld(-34, 16, 24, 18, '#8b5cf6');
    drawRectWorld(34, 16, 22, 16, '#ec4899');
    drawRectWorld(-84, 20, 18, 16, '#f97316');

    // Crisp non-overlapping tactical codes
    ctx.font = 'bold 9px Outfit, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.textAlign = 'center';
    for (const loc of CAMPUS_LOCATIONS) {
      const [lx, lz] = toMap(loc.position[0], loc.position[2]);
      if (lx > 12 && lx < size - 12 && lz > 12 && lz < size - 12) {
        ctx.fillText(MINI_CODES[loc.id] ?? loc.shortName, lx, lz + 3);
      }
    }

    // Active Waypoint pulsing marker (clamped to rim if off-radar)
    if (waypoint) {
      const [wx, wz] = toMap(waypoint.position[0], waypoint.position[2]);
      const dx = wx - cx;
      const dy = wz - cy;
      const dist = Math.hypot(dx, dy);
      const maxR = cx - 9;
      const px = dist > maxR ? cx + (dx / dist) * maxR : wx;
      const py = dist > maxR ? cy + (dy / dist) * maxR : wz;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }

    // Player heading arrow in center
    ctx.save();
    ctx.translate(cx, cy);
    // yaw=PI faces North (-Z = up on map), yaw=0 faces South (+Z = down on map)
    ctx.rotate(Math.PI - playerYaw);
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Outer compass rim
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // North indicator
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 10px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, 13);
  }, [playerPos, playerYaw, waypoint]);

  return (
    <button
      onClick={() => setActiveModal('map')}
      title="Open Full Campus Map (M)"
      className="relative group rounded-full p-1 glass-panel hover:border-amber-400/70 transition cursor-pointer"
    >
      <canvas ref={canvasRef} width={152} height={152} className="rounded-full block" />
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-900/95 border border-slate-700 text-[10px] font-semibold tracking-wider text-amber-300 group-hover:bg-amber-500 group-hover:text-slate-950 transition">
        MAP [M]
      </span>
    </button>
  );
};
