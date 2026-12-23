import { ENEMIES, TOWERS } from './data';
import type { EnemyInstance, EnemyType, TowerType } from './types';

const INK = '#3b2632';

function drawCuteEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spacing: number,
  size: number,
  blink = false,
  angry = false,
  sunglasses = false
): void {
  if (sunglasses) {
    ctx.save();
    ctx.fillStyle = '#1f1621';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - spacing - size * 1.4, y - size * 1.1, size * 2.5, size * 2.1, 4);
    ctx.roundRect(x + spacing - size * 1.1, y - size * 1.1, size * 2.5, size * 2.1, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - spacing + size * 1.1, y - size * 0.2);
    ctx.lineTo(x + spacing - size * 1.1, y - size * 0.2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x - spacing - size * 0.7, y - size * 0.65, size * 0.6, size * 1.1);
    ctx.fillRect(x + spacing - size * 0.4, y - size * 0.65, size * 0.6, size * 1.1);
    ctx.restore();
    return;
  }

  ctx.save();
  if (blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - spacing - size, y);
    ctx.lineTo(x - spacing + size, y);
    ctx.moveTo(x + spacing - size, y);
    ctx.lineTo(x + spacing + size, y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - spacing, y, size, 0, Math.PI * 2);
  ctx.arc(x + spacing, y, size, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - spacing - size * 0.3, y - size * 0.32, Math.max(1.1, size * 0.38), 0, Math.PI * 2);
  ctx.arc(x + spacing - size * 0.3, y - size * 0.32, Math.max(1.1, size * 0.38), 0, Math.PI * 2);
  ctx.fill();

  if (angry) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - spacing - size * 1.25, y - size * 1.55);
    ctx.lineTo(x - spacing + size * 0.9, y - size * 0.85);
    ctx.moveTo(x + spacing + size * 1.25, y - size * 1.55);
    ctx.lineTo(x + spacing - size * 0.9, y - size * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrown(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.lineTo(x - w * 0.55, y - h);
  ctx.lineTo(x - w * 0.2, y - h * 0.45);
  ctx.lineTo(x, y - h * 1.15);
  ctx.lineTo(x + w * 0.2, y - h * 0.45);
  ctx.lineTo(x + w * 0.55, y - h);
  ctx.lineTo(x + w * 0.5, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(x, y - h * 0.32, w * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLevelStars(ctx: CanvasRenderingContext2D, level: 1 | 2 | 3, y: number): void {
  const count = level;
  const gap = 11;
  const startX = -((count - 1) * gap) / 2;
  for (let i = 0; i < count; i++) {
    const sx = startX + i * gap;
    ctx.save();
    ctx.translate(sx, y);
    ctx.fillStyle = level === 3 ? '#facc15' : '#fde047';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      const b = a + Math.PI / 5;
      const ox = Math.cos(a) * 5;
      const oy = Math.sin(a) * 5;
      const ix = Math.cos(b) * 2.4;
      const iy = Math.sin(b) * 2.4;
      if (k === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTowerSprite(
  ctx: CanvasRenderingContext2D,
  type: TowerType,
  level: 1 | 2 | 3,
  angle: number,
  recoil: number,
  time: number,
  options?: {
    showBase?: boolean;
    showStars?: boolean;
    blink?: boolean;
    scale?: number;
    spawnPop?: number;
    buffed?: boolean;
  }
): void {
  const cfg = TOWERS[type];
  const showBase = options?.showBase ?? true;
  const showStars = options?.showStars ?? true;
  const blink = options?.blink ?? false;
  const baseScale = options?.scale ?? 1;
  const spawnPop = options?.spawnPop ?? 1;

  const popScale = spawnPop < 1 ? 0.4 + Math.sin(spawnPop * Math.PI * 0.72) * 0.75 : 1;
  const sx = baseScale * popScale * (1 + recoil * 0.14);
  const sy = baseScale * popScale * (1 - recoil * 0.12);
  const bob = Math.sin(time * 3.4) * 1.4;

  ctx.save();
  ctx.scale(sx, sy);

  if (showBase) {
    ctx.fillStyle = 'rgba(59, 38, 50, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // T-Cell aura buff visual halo on buffed allies
    if (options?.buffed) {
      ctx.save();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.6 + Math.sin(time * 6) * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, 8, 31, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = level === 3 ? '#fef08a' : level === 2 ? cfg.accentColor : '#fffaf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 8, 25, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (level >= 2) {
      ctx.strokeStyle = level === 3 ? '#f59e0b' : cfg.darkColor;
      ctx.lineWidth = 2;
      ctx.setLineDash(level === 3 ? [5, 3] : [3, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 8, 29, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.translate(0, bob);

  // Rotating weapons / nozzles evolved per level
  ctx.save();
  ctx.rotate(angle);
  const kick = recoil * 5;
  if (type === 'neutrophil') {
    if (level === 3) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(10 - kick, -13, 20, 9, 4);
      ctx.roundRect(10 - kick, 4, 20, 9, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = level === 2 ? '#0ea5e9' : cfg.darkColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(10 - kick, -5.5, 17 + (level - 1) * 4, 11, 5);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'macrophage') {
    ctx.fillStyle = level === 3 ? '#b91c1c' : cfg.darkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(8 - kick, -9.5, 20, 19, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = level === 3 ? '#facc15' : level === 2 ? '#bef264' : '#fde047';
    ctx.beginPath();
    ctx.ellipse(26 - kick, 0, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'nk') {
    ctx.fillStyle = level === 3 ? '#f59e0b' : cfg.darkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(8 - kick, -8);
    ctx.lineTo(31 - kick, -3);
    ctx.lineTo(31 - kick, 3);
    ctx.lineTo(8 - kick, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = level === 3 ? '#ffffff' : '#fef08a';
    ctx.beginPath();
    ctx.arc(30 - kick, 0, 4.8 + (level - 1) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'bcell') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10 - kick, 0);
    ctx.lineTo(22 - kick, 0);
    ctx.lineTo(29 - kick, -8);
    ctx.moveTo(22 - kick, 0);
    ctx.lineTo(29 - kick, 8);
    ctx.stroke();
    ctx.strokeStyle = level === 3 ? '#fef08a' : '#6ee7b7';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(10 - kick, 0);
    ctx.lineTo(22 - kick, 0);
    ctx.lineTo(29 - kick, -8);
    ctx.moveTo(22 - kick, 0);
    ctx.lineTo(29 - kick, 8);
    ctx.stroke();
  } else if (type === 'dendritic') {
    // Glowing tesla tip
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10 - kick, 0);
    ctx.lineTo(26 - kick, 0);
    ctx.stroke();
    ctx.fillStyle = level === 3 ? '#fde047' : '#67e8f9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(27 - kick, 0, 5.2 + (level - 1) * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'tcell') {
    // Spinning boomerang blade tucked beside arm
    ctx.save();
    ctx.translate(22 - kick, 0);
    ctx.rotate(time * (4 + level * 2));
    ctx.fillStyle = level === 3 ? '#fde047' : '#fda4af';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (type === 'eosinophil') {
    // Wide pink sprayer nozzle
    ctx.fillStyle = cfg.darkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8 - kick, -5);
    ctx.lineTo(26 - kick, -11);
    ctx.lineTo(26 - kick, 11);
    ctx.lineTo(8 - kick, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Body silhouettes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  if (type === 'neutrophil') {
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    ctx.arc(0, -4, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-3, -7, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(-9, 0, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 0, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -4, 6.2, 2.7, blink);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -1, 4.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
    if (level >= 2) {
      ctx.fillStyle = level === 3 ? '#facc15' : '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -21, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'macrophage') {
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = 20 + Math.sin(a * 8 + time * 2.5) * 2.2;
      const px = Math.cos(a) * r;
      const py = -4 + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.ellipse(-4, -9, 9, 6.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(-10.5, 1, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5, 1, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -4, 7, 2.9, blink);
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(0, 3, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'nk') {
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10 + time * 0.35;
      const r = i % 2 === 0 ? 22 : 16;
      const px = Math.cos(a) * r;
      const py = -4 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(0, -4, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = level === 3 ? '#facc15' : '#f43f5e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-15, -15, 30, 6.5, 3);
    ctx.fill();
    ctx.stroke();
    drawCuteEyes(ctx, 0, -4, 6, 2.6, blink, true);
  } else if (type === 'bcell') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -19);
    ctx.lineTo(-10, -28);
    ctx.moveTo(7, -19);
    ctx.lineTo(10, -28);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-10, -29, 3.8, 0, Math.PI * 2);
    ctx.arc(10, -29, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.primaryColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -4, 18.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-3, -8, 10.5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -4, 6.2, 2.6, blink);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -1, 4.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (type === 'dendritic') {
    // Cute starfish-like cyan neural cell with electric tendrils
    const arms = 6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let i = 0; i < arms; i++) {
      const a = (i * Math.PI * 2) / arms + time * 0.5;
      const rx = Math.cos(a) * 24;
      const ry = -4 + Math.sin(a) * 22;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < arms; i++) {
      const a = (i * Math.PI * 2) / arms + time * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(Math.cos(a) * 23, -4 + Math.sin(a) * 21);
      ctx.stroke();
    }
    ctx.fillStyle = cfg.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -4, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-3, -7, 9, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -4, 5.5, 2.5, blink);
    // Tiny lightning smile
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 2.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'tcell') {
    // Heroic rose commander T-cell with cape collar & aura sparkles
    ctx.fillStyle = level === 3 ? '#facc15' : '#9f1239';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 7, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cfg.primaryColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -5, 18.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-3, -9, 10, 0, Math.PI * 2);
    ctx.fill();

    // Cute 'T' visor mark on forehead
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -16);
    ctx.lineTo(5, -16);
    ctx.moveTo(0, -16);
    ctx.lineTo(0, -11);
    ctx.stroke();

    drawCuteEyes(ctx, 0, -3, 6.2, 2.6, blink, true);
  } else {
    // Eosinophil: bouncy twin-lobed magenta toxic specialist
    ctx.fillStyle = cfg.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-6, -4, 14.5, 0, Math.PI * 2);
    ctx.arc(6, -4, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    ctx.arc(0, -4, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Cute toxic granule freckles
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-11, -10, 3, 0, Math.PI * 2);
    ctx.arc(10, -11, 2.6, 0, Math.PI * 2);
    ctx.arc(-10, 2, 2.4, 0, Math.PI * 2);
    ctx.arc(11, 2, 2.8, 0, Math.PI * 2);
    ctx.fill();

    drawCuteEyes(ctx, 0, -4, 6.4, 2.6, blink);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 1, 3.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  if (level === 3 && showStars) {
    drawCrown(ctx, 0, -22, 16, 9);
  }

  ctx.restore();

  if (showStars && showBase) {
    drawLevelStars(ctx, level, 18);
  }
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  type: EnemyType,
  time: number,
  options?: {
    hitFlash?: number;
    slowed?: boolean;
    vuln?: boolean;
    shield?: boolean;
    haste?: boolean;
    stunned?: boolean;
    poisoned?: boolean;
    burned?: boolean;
    armorShred?: boolean;
    scale?: number;
    wobblePhase?: number;
  }
): void {
  const cfg = ENEMIES[type];
  const r = cfg.radius;
  const hitFlash = options?.hitFlash ?? 0;
  const scale = options?.scale ?? 1;
  const phase = options?.wobblePhase ?? 0;

  const wobbleX = 1 + Math.sin(time * (options?.haste ? 12 : 7) + phase) * 0.08;
  const wobbleY = 1 - Math.sin(time * (options?.haste ? 12 : 7) + phase) * 0.08;

  ctx.save();
  ctx.scale(scale * wobbleX, scale * wobbleY);

  // Ghostly semi-transparency for mycoplasma
  if (type === 'mycoplasma') {
    ctx.globalAlpha = 0.84;
  }

  ctx.fillStyle = 'rgba(59, 38, 50, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.78, r * 0.85, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyColor = hitFlash > 0.1 ? '#ffffff' : cfg.color;
  const accentColor = hitFlash > 0.1 ? '#fff7ed' : cfg.accentColor;

  ctx.strokeStyle = INK;
  ctx.lineWidth = cfg.isBoss ? 3.2 : 2.3;
  ctx.lineJoin = 'round';

  if (type === 'coccus') {
    ctx.fillStyle = bodyColor;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + time * 0.9;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-4, -5, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -1, 4.5, 2.2, false, true);
  } else if (type === 'bacillus') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 1.1, 0);
    ctx.quadraticCurveTo(-r * 1.7, Math.sin(time * 18 + phase) * 8, -r * 2.1, Math.cos(time * 18 + phase) * 5);
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-r * 1.25, -r * 0.72, r * 2.5, r * 1.44, r * 0.72);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(-r * 0.8, -r * 0.48, r * 1.1, r * 0.36, 4);
    ctx.fill();
    drawCuteEyes(ctx, r * 0.25, -1, 4, 2.1, false, true);
  } else if (type === 'virus') {
    // Tiny spiky coronavirus-like cartoon critter
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + time * 2.2;
      const sx = Math.cos(a) * (r + 5);
      const sy = Math.sin(a) * (r + 5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = bodyColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCuteEyes(ctx, 0, -1, 3.8, 2, false, true);
  } else if (type === 'capsule') {
    ctx.fillStyle = '#e0e7ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-5, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 0, 5.5, 2.5, false, true);
  } else if (type === 'slime') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rad = r + Math.sin(a * 5 + time * 4 + phase) * 2.8;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2.5, -11, 5, 11);
    ctx.fillRect(-5.5, -8, 11, 5);
    drawCuteEyes(ctx, 0, 3, 5.2, 2.3);
  } else if (type === 'spore') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-6, 2, r * 0.72, 0, Math.PI * 2);
    ctx.arc(6, -2, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-7, -3, 3.8, 0, Math.PI * 2);
    ctx.arc(7, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 1, 5.5, 2.2, false, false);
  } else if (type === 'mycoplasma') {
    // Fluid wavy ghost-like microbe
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 1.2, -r * 0.4, r * 0.85, r * 0.75);
    ctx.quadraticCurveTo(r * 0.2, r * 1.15, 0, r * 0.7);
    ctx.quadraticCurveTo(-r * 0.25, r * 1.2, -r * 0.85, r * 0.7);
    ctx.quadraticCurveTo(-r * 1.2, -r * 0.4, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-4, -5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -1, 4.8, 2.3);
  } else if (type === 'fungus') {
    // Puffball mushroom-like golden fungus
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, -2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute mushroom cap spots
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-9, -8, 5, 0, Math.PI * 2);
    ctx.arc(9, -6, 4.2, 0, Math.PI * 2);
    ctx.arc(1, -13, 3.8, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 3, 6, 2.6);
  } else if (type === 'toxin') {
    // Fiery angry red toxin bacterium
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + time * (options?.haste ? 3.5 : 1.1);
      const rad = i % 2 === 0 ? r + 3.5 : r - 2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-4, -5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -1, 5.2, 2.4, false, true);
  } else if (type === 'amoeba') {
    // Huge armored sky-blue amoeba with plates
    ctx.fillStyle = '#e0f2fe';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rad = r + 3.5 + Math.sin(a * 4 + time * 2.2) * 3;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-6, -7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 1, 7.2, 3.1, false, true);
  } else if (type === 'boss_staph') {
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7 + time * 0.5;
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 0, 9.5, 4, false, true);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 11, 9, Math.PI + 0.3, -0.3);
    ctx.stroke();
    drawCrown(ctx, 0, -r * 0.85, 28, 17);
  } else if (type === 'boss_pneumo') {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, 0, r * 0.7, r * 0.78, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.38, 0, r * 0.7, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-10, -11, 7, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -2, 10, 4.2, false, false, true);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 9, 8.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    drawCrown(ctx, 0, -r * 0.78, 26, 15);
  } else if (type === 'boss_tb') {
    ctx.fillStyle = '#ede9fe';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * (r + 5);
      const py = Math.sin(a) * (r + 5);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCuteEyes(ctx, 0, -1, 10, 4, false, true);
    drawCrown(ctx, 0, -r * 0.9, 28, 16);
  } else if (type === 'boss_ecoli') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, i * 10);
      ctx.quadraticCurveTo(-r * 1.45, i * 12 + Math.sin(time * 10 + i * 2) * 8, -r * 1.85, i * 14);
      ctx.stroke();
    }
    ctx.fillStyle = bodyColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-r * 1.05, -r * 0.78, r * 2.1, r * 1.56, r * 0.78);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-8, -11, 7, 0, Math.PI * 2);
    ctx.arc(12, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 4, -2, 9.5, 3.8, false, true);
    drawCrown(ctx, 0, -r * 0.76, 28, 16);
  } else if (type === 'boss_super') {
    ctx.fillStyle = '#fecdd3';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12 - time * 0.7;
      const rad = i % 2 === 0 ? r + 9 : r - 3;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-10, -12, 8, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -2, 11, 4.4, false, false, true);
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, 12, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCrown(ctx, 0, -r * 0.88, 34, 20);
  } else {
    // Raid Final Boss: Omega Pandemic Core!
    ctx.save();
    ctx.rotate(time * 0.8);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = '#4c1d95';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + time * 0.45;
      const rad = i % 2 === 0 ? r + 8 : r - 4;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing core ring
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawCuteEyes(ctx, 0, -4, 12, 4.6, false, false, true);
    drawCrown(ctx, 0, -r * 0.9, 38, 22);
  }

  ctx.globalAlpha = 1;

  // Active status rings
  if (options?.slowed) {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, time * 2, time * 2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (options?.armorShred) {
    ctx.strokeStyle = '#d946ef';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 10, -time * 2.5, -time * 2.5 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (options?.burned) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(r * 0.7, -r * 0.7 + Math.sin(time * 16) * 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (options?.poisoned) {
    ctx.fillStyle = '#c026d3';
    ctx.beginPath();
    ctx.arc(-r * 0.7, -r * 0.7 + Math.cos(time * 14) * 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (options?.shield) {
    ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (options?.stunned) {
    for (let s = 0; s < 3; s++) {
      const a = time * 8 + (s * Math.PI * 2) / 3;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r * 0.7), -r - 8 + Math.sin(a) * 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (options?.vuln) {
    const vy = -r - (cfg.isBoss ? 29 : 14) + Math.sin(time * 9) * 2.5;
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, vy + 7);
    ctx.lineTo(-5, vy);
    ctx.lineTo(5, vy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawEnemyHpBar(ctx: CanvasRenderingContext2D, enemy: EnemyInstance): void {
  if (enemy.hp >= enemy.maxHp && !enemy.isBoss) return;
  const w = enemy.isBoss ? 72 : 34;
  const h = enemy.isBoss ? 8 : 5.5;
  const x = enemy.x - w / 2;
  const y = enemy.y - enemy.radius - (enemy.isBoss ? 34 : 15);
  const ratio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));

  ctx.save();
  ctx.fillStyle = '#fffaf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();

  ctx.fillStyle = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#f59e0b' : '#f43f5e';
  if (ratio > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w * ratio, h, 4);
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

export function renderTowerPreview(
  canvas: HTMLCanvasElement,
  type: TowerType,
  level: 1 | 2 | 3 = 1
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 64;
  const h = canvas.clientHeight || 64;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2 + 4);
  const s = Math.min(w, h) / 68;
  drawTowerSprite(ctx, type, level, -0.25, 0, 0, {
    showBase: true,
    showStars: level > 1,
    scale: s,
  });
  ctx.restore();
}

export function renderEnemyPreview(canvas: HTMLCanvasElement, type: EnemyType): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 64;
  const h = canvas.clientHeight || 64;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const cfg = ENEMIES[type];
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2 + (cfg.isBoss ? 8 : 2));
  const denom = cfg.isBoss ? 105 : 48;
  const s = Math.min(w, h) / denom;
  drawEnemySprite(ctx, type, 0, { scale: s });
  ctx.restore();
}
