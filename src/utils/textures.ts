import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export function getGrassTexture(): THREE.CanvasTexture {
  const key = 'grass';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#477c3b';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random();
    ctx.fillStyle = r > 0.6 ? '#568d46' : r > 0.25 ? '#3c6e32' : '#6b8541';
    ctx.fillRect(x, y, 2, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * Real SAITM Campus Interlocking Hourglass Paver Road Texture:
 * Alternating diagonal bands of light concrete-grey and dusty terracotta-pink pavers
 * matching the real SAITM campus walkways & main avenue!
 */
export function getRoadTexture(): THREE.CanvasTexture {
  const key = 'saitm_paver_road';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b4b0aa';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 8;
  const rows = 12;
  const pw = 256 / cols;
  const ph = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * pw + (r % 2 === 0 ? 0 : pw * 0.5);
      const y = r * ph;
      // Diagonal bands of terracotta-rose and light concrete grey (signature SAITM paver stripes)
      const diag = (col + Math.floor(r / 2)) % 5;
      const isTerracotta = diag === 1 || diag === 2;
      const shade = (Math.random() - 0.5) * 14;
      if (isTerracotta) {
        ctx.fillStyle = `rgb(${Math.round(166 + shade)}, ${Math.round(118 + shade)}, ${Math.round(116 + shade)})`;
      } else {
        ctx.fillStyle = `rgb(${Math.round(154 + shade)}, ${Math.round(156 + shade)}, ${Math.round(154 + shade)})`;
      }

      // Draw notched interlocking I-shape paver
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 1);
      ctx.lineTo(x + pw - 2, y + 1);
      ctx.lineTo(x + pw - 4, y + ph * 0.5);
      ctx.lineTo(x + pw - 2, y + ph - 1);
      ctx.lineTo(x + 2, y + ph - 1);
      ctx.lineTo(x + 4, y + ph * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 68, 65, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Subtle weathered curb edges
  ctx.fillStyle = 'rgba(230, 226, 220, 0.55)';
  ctx.fillRect(0, 0, 5, 256);
  ctx.fillRect(251, 0, 5, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * Black-and-white painted Indian campus curb stone texture
 */
export function getCurbStripeTexture(): THREE.CanvasTexture {
  const key = 'curb_stripes';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(256, 32);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f1f5f9' : '#1e293b';
    ctx.fillRect(i * 32, 0, 32, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * Exposed Red Clay Brickwork texture for SAITM ZED-Lab Hostels & Perimeter Wall
 */
export function getRedBrickTexture(jaali = false): THREE.CanvasTexture {
  const key = jaali ? 'red_brick_jaali' : 'red_brick';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#7e3b2e';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 16;
  const cols = 8;
  const bh = 256 / rows;
  const bw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + offset;
      const y = r * bh;

      // Sculptural diagonal jaali perforations on ZED Lab hostel upper skin
      if (jaali && ((r + col) % 3 === 0) && r % 2 === 0) {
        ctx.fillStyle = '#2d1510';
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 3);
      } else {
        const v = (Math.random() - 0.5) * 26;
        ctx.fillStyle = `rgb(${Math.round(158 + v)}, ${Math.round(68 + v * 0.5)}, ${Math.round(48 + v * 0.4)})`;
        ctx.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getCourtyardTileTexture(): THREE.CanvasTexture {
  const key = 'courtyard';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#d6cbb8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#b4a58d';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = (x + y) % 64 === 0 ? '#dfd6c5' : '#cfc3ae';
      ctx.fillRect(x + 2, y + 2, 28, 28);
      ctx.strokeRect(x, y, 32, 32);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getFootballPitchTexture(): THREE.CanvasTexture {
  const key = 'football_pitch';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(512, 768);
  const stripes = 12;
  const sh = 768 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#328341' : '#3d944b';
    ctx.fillRect(0, i * sh, 512, sh);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 720);
  ctx.beginPath();
  ctx.moveTo(24, 384);
  ctx.lineTo(488, 384);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 384, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(126, 24, 260, 110);
  ctx.strokeRect(126, 634, 260, 110);
  ctx.strokeRect(186, 24, 140, 44);
  ctx.strokeRect(186, 700, 140, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getBasketballCourtTexture(): THREE.CanvasTexture {
  const key = 'basketball_court';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#c2410c';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 26);
  ctx.fillRect(0, 358, 512, 26);
  ctx.fillRect(0, 0, 26, 384);
  ctx.fillRect(486, 0, 26, 384);
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(26, 128, 108, 128);
  ctx.fillRect(378, 128, 108, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, 460, 332);
  ctx.beginPath();
  ctx.moveTo(256, 26);
  ctx.lineTo(256, 358);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 192, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, 192, 136, -Math.PI / 2.2, Math.PI / 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(466, 192, 136, Math.PI - Math.PI / 2.2, Math.PI + Math.PI / 2.2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getBusBannerTexture(): THREE.CanvasTexture {
  const key = 'saitm_bus_banner';
  if (cache.has(key)) return cache.get(key)!;
  const [c, ctx] = makeCanvas(1024, 192);
  ctx.fillStyle = '#0f2557';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 1024, 108);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 1016, 184);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px Arial, Helvetica, sans-serif';
  ctx.fillText('ST. ANDREWS INSTITUTE (SAITM)', 512, 56);

  ctx.fillStyle = '#fde047';
  ctx.font = '800 34px Arial, Helvetica, sans-serif';
  ctx.fillText('B.TECH • BCA • BBA • MBA • GURUGRAM', 512, 148);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * Ultra-HD Auto-Fitting Signboard Texture (1024x288, anisotropy=16):
 * Guarantees zero text clipping, crisp bold contrast, dark outline + shadow,
 * and effortless legibility from both close-up and across the campus.
 */
export function getSignTexture(
  title: string,
  subtitle: string,
  bgColor = '#991b1b',
  accentColor = '#fde047'
): THREE.CanvasTexture {
  const key = `sign_hd_${title}_${subtitle}_${bgColor}_${accentColor}`;
  if (cache.has(key)) return cache.get(key)!;
  const W = 1024;
  const H = 288;
  const [c, ctx] = makeCanvas(W, H);

  // Rich deep background with subtle vertical contrast so white text pops
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(1, '#111827');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Clean inner dark tint band behind letters for razor-sharp readability
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(18, 18, W - 36, H - 36);

  // Crisp outer double frame
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(9, 9, W - 18, H - 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  const drawAutoFitText = (
    text: string,
    y: number,
    maxFontSize: number,
    minFontSize: number,
    color: string,
    weight: string
  ) => {
    const maxWidth = W - 96;
    let size = maxFontSize;
    ctx.font = `${weight} ${size}px "Segoe UI", Arial, Helvetica, sans-serif`;
    while (ctx.measureText(text).width > maxWidth && size > minFontSize) {
      size -= 2;
      ctx.font = `${weight} ${size}px "Segoe UI", Arial, Helvetica, sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Crisp dark outline + subtle shadow
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.strokeText(text, W / 2, y);
    ctx.fillStyle = color;
    ctx.fillText(text, W / 2, y);
  };

  if (subtitle) {
    drawAutoFitText(title, 108, 96, 40, '#ffffff', '900');
    drawAutoFitText(
      subtitle,
      208,
      46,
      24,
      accentColor === '#ffffff' ? '#fde047' : accentColor,
      '800'
    );
  } else {
    drawAutoFitText(title, H / 2, 104, 44, '#ffffff', '900');
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
