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
    // shine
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

  // Left and right pupils
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - spacing, y, size, 0, Math.PI * 2);
  ctx.arc(x + spacing, y, size, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling highlights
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

  // Jewel dots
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
  }
): void {
  const cfg = TOWERS[type];
  const showBase = options?.showBase ?? true;
  const showStars = options?.showStars ?? true;
  const blink = options?.blink ?? false;
  const baseScale = options?.scale ?? 1;
  const spawnPop = options?.spawnPop ?? 1;

  // Elastic pop when placed + squash-and-stretch on shot
  const popScale = spawnPop < 1 ? 0.4 + Math.sin(spawnPop * Math.PI * 0.72) * 0.75 : 1;
  const sx = baseScale * popScale * (1 + recoil * 0.14);
  const sy = baseScale * popScale * (1 - recoil * 0.12);
  const bob = Math.sin(time * 3.4) * 1.4;

  ctx.save();
  ctx.scale(sx, sy);

  // Drop shadow / pedestal pad
  if (showBase) {
    ctx.fillStyle = 'rgba(59, 38, 50, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Evolution halo ring for Lv.2 and Lv.3
    ctx.fillStyle = level === 3 ? '#fef08a' : level === 2 ? cfg.accentColor : '#fffaf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 8, 25, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (level === 3) {
      ctx.strokeStyle = cfg.darkColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(0, 8, 29, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.translate(0, bob);

  // Directional nozzle / weapon rotated to target
  ctx.save();
  ctx.rotate(angle);
  const kick = recoil * 5;
  if (type === 'neutrophil') {
    if (level === 3) {
      // Twin rapid cannon
      ctx.fillStyle = cfg.darkColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(10 - kick, -12, 18, 8, 4);
      ctx.roundRect(10 - kick, 4, 18, 8, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = cfg.darkColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(10 - kick, -5.5, 17 + (level - 1) * 3, 11, 5);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'macrophage') {
    ctx.fillStyle = cfg.darkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(8 - kick, -9, 19, 18, 6);
    ctx.fill();
    ctx.stroke();
    // Enzyme glow lip
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(25 - kick, 0, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'nk') {
    // Sleek crystal sniper emitter
    ctx.fillStyle = cfg.darkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(8 - kick, -7);
    ctx.lineTo(29 - kick, -3);
    ctx.lineTo(29 - kick, 3);
    ctx.lineTo(8 - kick, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(28 - kick, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'bcell') {
    // Cute Y-antibody wand rotating gently
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10 - kick, 0);
    ctx.lineTo(21 - kick, 0);
    ctx.lineTo(28 - kick, -7);
    ctx.moveTo(21 - kick, 0);
    ctx.lineTo(28 - kick, 7);
    ctx.stroke();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(10 - kick, 0);
    ctx.lineTo(21 - kick, 0);
    ctx.lineTo(28 - kick, -7);
    ctx.moveTo(21 - kick, 0);
    ctx.lineTo(28 - kick, 7);
    ctx.stroke();
  }
  ctx.restore();

  // Body silhouette per immune cell type
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  if (type === 'neutrophil') {
    // Floppy multi-lobed cute blue-white leukocyte
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    ctx.arc(0, -4, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft belly highlight
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-3, -7, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(-9, 0, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 0, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    drawCuteEyes(ctx, 0, -4, 6.2, 2.7, blink);
    // Happy determined smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -1, 4.2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Cute tiny cap / shield badge at Lv.2+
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
    // Chubby wavy orange blob defender
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    const bumps = 8;
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = 20 + Math.sin(a * bumps + time * 2.5) * 2.2;
      const px = Math.cos(a) * r;
      const py = -4 + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner nucleus glow
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.ellipse(-4, -9, 9, 6.5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(-10.5, 1, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5, 1, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    drawCuteEyes(ctx, 0, -4, 7, 2.9, blink);
    // Big cute 'O' mouth ready to lob enzymes
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(0, 3, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'nk') {
    // Sharp heroic purple star-cell with visor headband
    ctx.fillStyle = cfg.primaryColor;
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes + time * 0.35;
      const r = i % 2 === 0 ? 22 : 16;
      const px = Math.cos(a) * r;
      const py = -4 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner core
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(0, -4, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Heroic headband
    ctx.fillStyle = level === 3 ? '#facc15' : '#f43f5e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-15, -15, 30, 6.5, 3);
    ctx.fill();
    ctx.stroke();

    drawCuteEyes(ctx, 0, -4, 6, 2.6, blink, true);
  } else {
    // B-Cell: Friendly mint cell with tiny antibody antennae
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
  }

  // Crown for Lv.3 evolved immune cells!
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

  // Soft shadow on vessel floor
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
    // Round goofy spiked coccus
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute bumps
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + time * 0.9;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-4, -5, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -1, 4.5, 2.2, false, true);
  } else if (type === 'bacillus') {
    // Speedy rod bacterium with wiggling tail
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 1.1, 0);
    ctx.quadraticCurveTo(
      -r * 1.7,
      Math.sin(time * 18 + phase) * 8,
      -r * 2.1,
      Math.cos(time * 18 + phase) * 5
    );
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
  } else if (type === 'capsule') {
    // Thick shielded capsule bacterium
    ctx.fillStyle = '#e0e7ff';
    ctx.strokeStyle = INK;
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

    // Shield emblem dots
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-5, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 0, 5.5, 2.5, false, true);
  } else if (type === 'slime') {
    // Bubbly healing slime microbe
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

    // Little plus mark on forehead
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2.5, -11, 5, 11);
    ctx.fillRect(-5.5, -8, 11, 5);
    drawCuteEyes(ctx, 0, 3, 5.2, 2.3);
  } else if (type === 'spore') {
    // Twin-budded pink spore that splits on death
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-6, 2, r * 0.72, 0, Math.PI * 2);
    ctx.arc(6, -2, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Remove inner seam cleanly
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-7, -3, 3.8, 0, Math.PI * 2);
    ctx.arc(7, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, 1, 5.5, 2.2, false, false);
  } else if (type === 'boss_staph') {
    // Giant grape cluster king with golden crown
    const lobes = 7;
    ctx.fillStyle = bodyColor;
    for (let i = 0; i < lobes; i++) {
      const a = (i * Math.PI * 2) / lobes + time * 0.5;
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
    // Twin cyan cool boss wearing sunglasses
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, 0, r * 0.7, r * 0.78, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.38, 0, r * 0.7, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-10, -11, 7, 0, Math.PI * 2);
    ctx.fill();
    drawCuteEyes(ctx, 0, -2, 10, 4.2, false, false, true);
    // Cheeky grin
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 9, 8.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    drawCrown(ctx, 0, -r * 0.78, 26, 15);
  } else if (type === 'boss_tb') {
    // Heavy armored purple shield boss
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
    // Giant green toxin king with wiggling flagella
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, i * 10);
      ctx.quadraticCurveTo(
        -r * 1.45,
        i * 12 + Math.sin(time * 10 + i * 2) * 8,
        -r * 1.85,
        i * 14
      );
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
  } else {
    // Final boss: Super Resistant Overlord!
    const spikes = 12;
    ctx.fillStyle = '#fecdd3';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - time * 0.7;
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
  }

  // Slow frost tint ring
  if (options?.slowed) {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, time * 2, time * 2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Boss or ability active shield bubble
  if (options?.shield) {
    ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Vulnerability target arrow above enemy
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
