import {
  ENEMIES,
  RAID_WAVES,
  TOWERS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  generateEndlessWave,
  getPointAtDistance,
  getTowerSellValue,
  getWavePreviewLabel,
  sampleCatmullRomPath,
} from './data';
import { soundEngine } from './sound';
import { drawEnemyHpBar, drawEnemySprite, drawTowerSprite } from './sprites';
import { getStageById } from './stages';
import type {
  BeamEffect,
  BloodCellAmbient,
  BossSnapshot,
  EnemyInstance,
  EnemyType,
  FloatingText,
  GameMode,
  GamePhase,
  HudSnapshot,
  Particle,
  Projectile,
  RingEffect,
  SampledPath,
  SelectedEnemySnapshot,
  StageConfig,
  TargetPriority,
  TowerInstance,
  TowerType,
  WaveDef,
} from './types';

interface SpawnTask {
  enemy: EnemyType;
  triggerTime: number;
}

const INK = '#3b2632';

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOutcome: (outcome: {
    mode: GameMode;
    phase: 'VICTORY' | 'DEFEAT';
    stageId: number;
    score: number;
    waveReached: number;
    defeated: number;
    stars: number;
  }) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private mode: GameMode = 'stage';
  private stage: StageConfig;
  private path: SampledPath;

  private phase: GamePhase = 'PLAYING';
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private hudSyncTimer = 0;

  private speed: 1 | 2 | 3 = 1;
  private autoWave = false;

  private atp = 0;
  private lives = 20;
  private maxLives = 20;
  private score = 0;
  private defeated = 0;

  private waveIndex = 0;
  private activeWaves: WaveDef[] = [];
  private waveActive = false;
  private waveClock = 0;
  private waveCountdown = 0;
  private spawnQueue: SpawnTask[] = [];
  private outcomeFired = false;

  private towers: TowerInstance[] = [];
  private enemies: EnemyInstance[] = [];
  private projectiles: Projectile[] = [];
  private beams: BeamEffect[] = [];
  private rings: RingEffect[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private ambientCells: BloodCellAmbient[] = [];

  private nextId = 1;
  private placingType: TowerType | null = null;
  private selectedTowerId: number | null = null;
  private selectedEnemyId: number | null = null;
  private hoverPos: { x: number; y: number } | null = null;
  private hoveredSlotIndex = -1;

  private bossBannerText: string | null = null;
  private bossBannerSeq = 0;
  private isNewRecord = false;
  private earnedStars = 0;

  private screenShake = 0;

  private viewScale = 1;
  private viewOffsetX = 0;
  private viewOffsetY = 0;

  private resizeObserver: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    stageId: number,
    mode: GameMode,
    autoWave: boolean,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;
    this.autoWave = autoWave;
    this.mode = mode;
    this.stage = getStageById(stageId);
    this.path = sampleCatmullRomPath(this.stage.controlPoints, 18);

    this.resetStage(stageId, mode);
    this.attachEvents();
    this.handleResize();
    this.emitHud();
    this.startLoop();
  }

  private initAmbientBloodCells(): void {
    this.ambientCells = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      this.ambientCells.push({
        distance: Math.random() * this.path.totalLength,
        offset: (Math.random() - 0.5) * (this.stage.vesselWidth * 0.58),
        speed: 22 + Math.random() * 24,
        radius: 5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.6,
        alpha: 0.25 + Math.random() * 0.22,
      });
    }
  }

  resetStage(stageId: number, mode: GameMode = this.mode): void {
    this.mode = mode;
    const mapId = mode === 'endless' ? 3 : mode === 'raid' ? 5 : stageId;
    this.stage = getStageById(mapId);
    this.path = sampleCatmullRomPath(this.stage.controlPoints, 18);
    this.phase = 'PLAYING';

    if (mode === 'raid') {
      this.atp = 540;
      this.lives = 25;
      this.maxLives = 25;
      this.activeWaves = RAID_WAVES;
    } else if (mode === 'endless') {
      this.atp = 300;
      this.lives = 25;
      this.maxLives = 25;
      this.activeWaves = [];
    } else {
      this.atp = this.stage.startingAtp;
      this.lives = this.stage.startingLives;
      this.maxLives = this.stage.startingLives;
      this.activeWaves = this.stage.waves;
    }

    this.score = 0;
    this.defeated = 0;
    this.waveIndex = 0;
    this.waveActive = false;
    this.waveClock = 0;
    this.waveCountdown = 0;
    this.spawnQueue = [];
    this.outcomeFired = false;

    this.towers = [];
    this.enemies = [];
    this.projectiles = [];
    this.beams = [];
    this.rings = [];
    this.particles = [];
    this.floatingTexts = [];
    this.placingType = null;
    this.selectedTowerId = null;
    this.selectedEnemyId = null;
    this.bossBannerText = null;
    this.isNewRecord = false;
    this.earnedStars = 0;
    this.screenShake = 0;

    this.initAmbientBloodCells();
    this.emitHud();
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachEvents();
  }

  setNewRecordFlag(isNewRecord: boolean, stars: number): void {
    this.isNewRecord = isNewRecord;
    this.earnedStars = stars;
    this.emitHud();
  }

  setSpeed(speed: 1 | 2 | 3): void {
    this.speed = speed;
    soundEngine.playClick();
    this.emitHud();
  }

  cycleSpeed(): void {
    const next: 1 | 2 | 3 = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1;
    this.setSpeed(next);
  }

  setAutoWave(autoWave: boolean): void {
    this.autoWave = autoWave;
    if (autoWave && !this.waveActive && this.phase === 'PLAYING' && this.waveIndex > 0) {
      this.waveCountdown = Math.min(this.waveCountdown || 1.8, 1.8);
    }
    soundEngine.playClick();
    this.emitHud();
  }

  togglePause(): void {
    if (this.phase === 'PLAYING') {
      this.phase = 'PAUSED';
      soundEngine.playClick();
      this.emitHud();
    } else if (this.phase === 'PAUSED') {
      this.phase = 'PLAYING';
      this.lastTimestamp = performance.now();
      soundEngine.playClick();
      this.emitHud();
    }
  }

  setPaused(paused: boolean): void {
    if (this.phase !== 'PLAYING' && this.phase !== 'PAUSED') return;
    this.phase = paused ? 'PAUSED' : 'PLAYING';
    if (!paused) this.lastTimestamp = performance.now();
    this.emitHud();
  }

  selectBuildType(type: TowerType | null): void {
    soundEngine.unlock();
    if (type !== null && this.placingType === type) {
      this.placingType = null;
    } else {
      this.placingType = type;
      if (type !== null) {
        this.selectedTowerId = null;
        this.selectedEnemyId = null;
      }
    }
    soundEngine.playClick();
    this.emitHud();
  }

  private getUpcomingWaveDef(): WaveDef | undefined {
    if (this.mode === 'endless') {
      return generateEndlessWave(this.waveIndex + 1);
    }
    return this.activeWaves[this.waveIndex];
  }

  startNextWave(): void {
    soundEngine.unlock();
    if (this.phase !== 'PLAYING' || this.waveActive) return;

    const waveDef = this.getUpcomingWaveDef();
    if (!waveDef) return;

    this.spawnQueue = [];
    for (const group of waveDef.groups) {
      const start = group.startDelay ?? 0;
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          enemy: group.enemy,
          triggerTime: start + i * group.interval,
        });
      }
    }
    this.spawnQueue.sort((a, b) => a.triggerTime - b.triggerTime);
    this.waveActive = true;
    this.waveClock = 0;
    this.waveCountdown = 0;

    if (waveDef.isBossWave) {
      const bossTask = waveDef.groups.find((g) => ENEMIES[g.enemy].isBoss);
      const bossName = bossTask ? ENEMIES[bossTask.enemy].name : this.stage.bossName;
      this.bossBannerText =
        this.mode === 'raid'
          ? `레이드 ${this.waveIndex + 1}차 · ${bossName}!`
          : `경고! ${bossName} 출현!`;
      this.bossBannerSeq++;
      soundEngine.playBossWarning();
      this.screenShake = 8;
    } else {
      soundEngine.playWaveStart();
    }
    this.emitHud();
  }

  upgradeSelectedTower(): void {
    const tower = this.towers.find((t) => t.id === this.selectedTowerId);
    if (!tower || tower.level >= 3) return;
    const cfg = TOWERS[tower.type];
    const cost = cfg.levels[tower.level - 1].upgradeCost;
    if (this.atp < cost) {
      soundEngine.playError();
      this.addFloatingText(tower.x, tower.y - 34, 'ATP 부족!', '#e11d48', 0.95);
      return;
    }
    this.atp -= cost;
    tower.invested += cost;
    tower.level = (tower.level + 1) as 1 | 2 | 3;
    tower.spawnPop = 0.01;
    soundEngine.playUpgrade();

    this.spawnParticles(tower.x, tower.y - 6, '#fde047', 18, 140);
    this.rings.push({
      id: this.nextId++,
      x: tower.x,
      y: tower.y,
      radius: 14,
      maxRadius: 68,
      color: tower.level === 3 ? '#facc15' : cfg.primaryColor,
      life: 0,
      maxLife: 0.48,
      lineWidth: 5,
    });
    this.addFloatingText(tower.x, tower.y - 40, `Lv.${tower.level} 진화!`, '#b45309', 1.18);
    this.recomputeAuraBuffs();
    this.emitHud();
  }

  sellSelectedTower(): void {
    const idx = this.towers.findIndex((t) => t.id === this.selectedTowerId);
    if (idx === -1) return;
    const tower = this.towers[idx];
    const refund = getTowerSellValue(tower.invested);
    this.atp += refund;
    this.towers.splice(idx, 1);
    this.selectedTowerId = null;
    soundEngine.playSell();
    this.spawnParticles(tower.x, tower.y, '#fbbf24', 10, 95);
    this.addFloatingText(tower.x, tower.y - 22, `+${refund} ATP`, '#b45309', 1.05);
    this.recomputeAuraBuffs();
    this.emitHud();
  }

  setSelectedTowerPriority(priority: TargetPriority): void {
    const tower = this.towers.find((t) => t.id === this.selectedTowerId);
    if (!tower) return;
    tower.priority = priority;
    soundEngine.playClick();
    this.emitHud();
  }

  clearSelection(): void {
    this.placingType = null;
    this.selectedTowerId = null;
    this.selectedEnemyId = null;
    this.emitHud();
  }

  clearSelectedEnemy(): void {
    this.selectedEnemyId = null;
    this.emitHud();
  }

  private recomputeAuraBuffs(): void {
    for (const t of this.towers) {
      t.buffedByAura = false;
      t.buffRate = 0;
    }
    for (const source of this.towers) {
      const stats = TOWERS[source.type].levels[source.level - 1];
      if (!stats.auraBuffRadius || !stats.auraBuffRate) continue;
      for (const ally of this.towers) {
        if (ally.id === source.id) continue;
        const d = Math.hypot(ally.x - source.x, ally.y - source.y);
        if (d <= stats.auraBuffRadius) {
          ally.buffedByAura = true;
          ally.buffRate = Math.max(ally.buffRate, stats.auraBuffRate);
        }
      }
    }
  }

  private handleResize = (): void => {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const cssW = Math.max(320, rect.width);
    const cssH = Math.max(200, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);

    this.viewScale = Math.min(cssW / WORLD_WIDTH, cssH / WORLD_HEIGHT);
    this.viewOffsetX = (cssW - WORLD_WIDTH * this.viewScale) / 2;
    this.viewOffsetY = (cssH - WORLD_HEIGHT * this.viewScale) / 2;
  };

  private clientToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    return {
      x: (localX - this.viewOffsetX) / this.viewScale,
      y: (localY - this.viewOffsetY) / this.viewScale,
    };
  }

  private findClosestSlot(wx: number, wy: number, maxDist = 42): number {
    let bestIdx = -1;
    let bestDist = maxDist;
    for (let i = 0; i < this.stage.slots.length; i++) {
      const s = this.stage.slots[i];
      const d = Math.hypot(wx - s.x, wy - s.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private findClosestEnemy(wx: number, wy: number): EnemyInstance | null {
    let best: EnemyInstance | null = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      const hitRadius = Math.max(24, e.radius + 14);
      const d = Math.hypot(wx - e.x, wy - e.y);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private onPointerMove = (e: PointerEvent): void => {
    const p = this.clientToWorld(e.clientX, e.clientY);
    this.hoverPos = p;
    this.hoveredSlotIndex = this.findClosestSlot(p.x, p.y, 44);
  };

  private onPointerLeave = (): void => {
    this.hoverPos = null;
    this.hoveredSlotIndex = -1;
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button === 2) {
      this.clearSelection();
      return;
    }
    soundEngine.unlock();
    if (this.phase !== 'PLAYING') return;

    const p = this.clientToWorld(e.clientX, e.clientY);

    // If NOT placing a tower, check enemy click first so players can easily inspect HP!
    if (!this.placingType) {
      const clickedEnemy = this.findClosestEnemy(p.x, p.y);
      if (clickedEnemy) {
        this.selectedEnemyId = clickedEnemy.id;
        this.selectedTowerId = null;
        soundEngine.playSelectEnemy();
        this.emitHud();
        return;
      }
    }

    const slotIdx = this.findClosestSlot(p.x, p.y, 46);

    if (slotIdx === -1) {
      this.selectedTowerId = null;
      this.selectedEnemyId = null;
      this.emitHud();
      return;
    }

    const existing = this.towers.find((t) => t.slotIndex === slotIdx);

    if (this.placingType) {
      if (existing) {
        this.placingType = null;
        this.selectedTowerId = existing.id;
        this.selectedEnemyId = null;
        soundEngine.playClick();
        this.emitHud();
        return;
      }
      const cfg = TOWERS[this.placingType];
      if (this.atp < cfg.buildCost) {
        soundEngine.playError();
        const s = this.stage.slots[slotIdx];
        this.addFloatingText(s.x, s.y - 28, 'ATP 부족!', '#e11d48', 0.95);
        return;
      }
      const slot = this.stage.slots[slotIdx];
      this.atp -= cfg.buildCost;
      const newTower: TowerInstance = {
        id: this.nextId++,
        slotIndex: slotIdx,
        x: slot.x,
        y: slot.y,
        type: this.placingType,
        level: 1,
        invested: cfg.buildCost,
        priority: this.placingType === 'nk' ? 'strong' : 'first',
        cooldown: 0.12,
        angle: 0,
        recoil: 0,
        spawnPop: 0.01,
        kills: 0,
        totalDamage: 0,
        blinkTimer: 2 + Math.random() * 3,
        buffedByAura: false,
        buffRate: 0,
        spinPhase: 0,
      };
      this.towers.push(newTower);
      this.placingType = null;
      this.selectedTowerId = newTower.id;
      this.selectedEnemyId = null;
      soundEngine.playPlace();
      this.spawnParticles(slot.x, slot.y, cfg.primaryColor, 12, 100);
      this.addFloatingText(slot.x, slot.y - 30, `${cfg.name} 배치!`, cfg.darkColor, 0.95);
      this.recomputeAuraBuffs();
      this.emitHud();
      return;
    }

    if (existing) {
      this.selectedTowerId = existing.id;
      this.selectedEnemyId = null;
      soundEngine.playClick();
      this.emitHud();
    } else {
      this.selectedTowerId = null;
      this.selectedEnemyId = null;
      this.emitHud();
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
    this.clearSelection();
  };

  private attachEvents(): void {
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(this.handleResize);
      this.resizeObserver.observe(this.canvas.parentElement);
    }
    window.addEventListener('resize', this.handleResize);
  }

  private detachEvents(): void {
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    window.removeEventListener('resize', this.handleResize);
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      this.elapsedTime += rawDt;
      if (this.phase === 'PLAYING') {
        for (let s = 0; s < this.speed; s++) {
          this.updateSimulation(rawDt);
        }
      } else {
        this.updateAmbientCells(rawDt * 0.25);
      }

      this.render();

      this.hudSyncTimer += rawDt;
      if (this.hudSyncTimer >= 0.08) {
        this.hudSyncTimer = 0;
        this.emitHud();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private updateAmbientCells(dt: number): void {
    for (const c of this.ambientCells) {
      c.distance += c.speed * dt;
      c.rotation += c.rotSpeed * dt;
      if (c.distance > this.path.totalLength) {
        c.distance -= this.path.totalLength;
      }
    }
  }

  private spawnEnemy(type: EnemyType, distance = 0, isMinion = false): EnemyInstance {
    const cfg = ENEMIES[type];
    let hpMult = 1;
    let spdMult = 1;

    if (this.mode === 'endless') {
      hpMult = (1 + this.waveIndex * 0.145) * (isMinion ? 0.6 : 1);
      spdMult = 1 + Math.min(0.45, this.waveIndex * 0.014);
    } else if (this.mode === 'raid') {
      hpMult = (1.15 + this.waveIndex * 0.16) * (isMinion ? 0.58 : 1);
      spdMult = 1.05 + this.waveIndex * 0.025;
    } else {
      hpMult = this.stage.hpScale * (isMinion ? 0.65 : 1) * (1 + this.waveIndex * 0.07);
      spdMult = this.stage.speedScale * (1 + this.waveIndex * 0.015);
    }

    const maxHp = Math.round(cfg.baseHp * hpMult);
    const laneOffset = (Math.random() - 0.5) * (cfg.isBoss ? 4 : 18);
    const pt = getPointAtDistance(this.path, distance);
    const enemy: EnemyInstance = {
      id: this.nextId++,
      type,
      isBoss: cfg.isBoss,
      distance,
      x: pt.x,
      y: pt.y,
      hp: maxHp,
      maxHp,
      baseSpeed: cfg.baseSpeed * spdMult,
      armor: cfg.armor,
      reward: isMinion ? Math.max(4, Math.floor(cfg.reward * 0.5)) : cfg.reward,
      scoreValue: isMinion ? Math.floor(cfg.scoreValue * 0.5) : cfg.scoreValue,
      damageToHeart: cfg.damageToHeart,
      radius: isMinion ? cfg.radius * 0.85 : cfg.radius,
      hitFlash: 0,
      wobblePhase: Math.random() * Math.PI * 2,
      slowTimer: 0,
      slowFactor: 0,
      vulnTimer: 0,
      vulnFactor: 0,
      armorShredTimer: 0,
      armorShredFactor: 0,
      stunTimer: 0,
      dotTimer: 0,
      dotDps: 0,
      dotKind: 'none',
      dotSourceTowerId: -1,
      shieldTimer: 0,
      hasteActive: false,
      abilityTimer: cfg.isBoss ? 5.2 : 3.2 + Math.random() * 1.4,
      healFlash: 0,
      isMinion,
      laneOffset,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  private updateSimulation(dt: number): void {
    this.updateAmbientCells(dt);

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 22);
    }

    // Wave spawning & progression
    if (this.waveActive) {
      this.waveClock += dt;
      while (this.spawnQueue.length > 0 && this.spawnQueue[0].triggerTime <= this.waveClock) {
        const task = this.spawnQueue.shift()!;
        this.spawnEnemy(task.enemy, 0, false);
      }

      if (this.spawnQueue.length === 0 && this.enemies.length === 0 && !this.outcomeFired) {
        const finishedWave = this.getUpcomingWaveDef();
        const bonusAtp = finishedWave?.bonusAtp ?? 60;
        this.waveActive = false;
        this.waveIndex++;

        if (this.mode !== 'endless' && this.waveIndex >= this.activeWaves.length) {
          this.outcomeFired = true;
          const lifeBonus = this.lives * 50;
          this.score += lifeBonus;
          const ratio = this.lives / this.maxLives;
          const stars = ratio >= 0.8 ? 3 : ratio >= 0.45 ? 2 : 1;
          this.earnedStars = stars;
          this.phase = 'VICTORY';
          soundEngine.playVictory();
          this.callbacks.onOutcome({
            mode: this.mode,
            phase: 'VICTORY',
            stageId: this.stage.id,
            score: this.score,
            waveReached: this.activeWaves.length,
            defeated: this.defeated,
            stars,
          });
          this.emitHud();
          return;
        }

        this.atp += bonusAtp;
        this.score += 100 + bonusAtp;
        this.addFloatingText(
          WORLD_WIDTH / 2,
          96,
          `웨이브 완료! +${bonusAtp} ATP`,
          '#047857',
          1.2
        );
        if (this.autoWave) {
          this.waveCountdown = 3.0;
        }
        this.emitHud();
      }
    } else if (
      this.autoWave &&
      this.waveCountdown > 0 &&
      (this.mode === 'endless' || this.waveIndex < this.activeWaves.length)
    ) {
      this.waveCountdown -= dt;
      if (this.waveCountdown <= 0) {
        this.startNextWave();
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const cfg = ENEMIES[e.type];

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5.5);
      if (e.healFlash > 0) e.healFlash = Math.max(0, e.healFlash - dt * 2.5);
      if (e.slowTimer > 0) {
        e.slowTimer -= dt;
        if (e.slowTimer <= 0) e.slowFactor = 0;
      }
      if (e.vulnTimer > 0) {
        e.vulnTimer -= dt;
        if (e.vulnTimer <= 0) e.vulnFactor = 0;
      }
      if (e.armorShredTimer > 0) {
        e.armorShredTimer -= dt;
        if (e.armorShredTimer <= 0) e.armorShredFactor = 0;
      }
      if (e.shieldTimer > 0) e.shieldTimer -= dt;
      if (e.stunTimer > 0) e.stunTimer -= dt;

      // Regeneration (amoeba / boss_omega)
      if (cfg.regenPerSec && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * cfg.regenPerSec * dt);
      }

      // Damage-over-time tick (acid / burn / poison)
      if (e.dotTimer > 0) {
        e.dotTimer -= dt;
        const dotDmg = e.dotDps * dt;
        e.hp -= dotDmg;
        const src = this.towers.find((t) => t.id === e.dotSourceTowerId);
        if (src) src.totalDamage += dotDmg;
        if (e.hp <= 0) {
          this.handleEnemyKilled(e, i, src);
          continue;
        }
        if (e.dotTimer <= 0) {
          e.dotDps = 0;
          e.dotKind = 'none';
        }
      }

      this.updateEnemyAbility(e, dt);

      if (e.stunTimer <= 0) {
        const speedMult = (e.hasteActive ? 1.5 : 1) * (1 - e.slowFactor);
        e.distance += e.baseSpeed * speedMult * dt;
      }

      if (e.distance >= this.path.totalLength) {
        this.lives = Math.max(0, this.lives - e.damageToHeart);
        this.screenShake = Math.min(14, this.screenShake + (e.isBoss ? 12 : 5));
        soundEngine.playHeartDamage();
        const endPt = getPointAtDistance(this.path, this.path.totalLength - 18);
        this.addFloatingText(endPt.x - 16, endPt.y - 24, `-${e.damageToHeart} ♥`, '#e11d48', 1.25);
        if (this.selectedEnemyId === e.id) this.selectedEnemyId = null;
        this.enemies.splice(i, 1);

        if (this.lives <= 0 && !this.outcomeFired) {
          this.outcomeFired = true;
          this.phase = 'DEFEAT';
          soundEngine.playDefeat();
          this.callbacks.onOutcome({
            mode: this.mode,
            phase: 'DEFEAT',
            stageId: this.stage.id,
            score: this.score,
            waveReached: this.waveIndex + 1,
            defeated: this.defeated,
            stars: 0,
          });
          this.emitHud();
          return;
        }
        continue;
      }

      const pt = getPointAtDistance(this.path, e.distance);
      const nx = -Math.sin(pt.angle);
      const ny = Math.cos(pt.angle);
      const zigzag = e.type === 'virus' ? Math.sin(this.elapsedTime * 10 + e.wobblePhase) * 9 : 0;
      e.x = pt.x + nx * (e.laneOffset + zigzag);
      e.y = pt.y + ny * (e.laneOffset + zigzag);
    }

    // Update towers and shooting
    for (const tower of this.towers) {
      if (tower.recoil > 0) tower.recoil = Math.max(0, tower.recoil - dt * 5.2);
      if (tower.spawnPop < 1) tower.spawnPop = Math.min(1, tower.spawnPop + dt * 4.2);
      tower.blinkTimer -= dt;
      if (tower.blinkTimer < -0.14) tower.blinkTimer = 2.6 + Math.random() * 3.4;

      const lvlStats = TOWERS[tower.type].levels[tower.level - 1];
      tower.cooldown -= dt * (1 + tower.buffRate);
      if (tower.cooldown > 0) continue;

      const maxTargets = lvlStats.multiShot ?? 1;
      const targets = this.selectTargets(tower, lvlStats.range, maxTargets);
      if (targets.length === 0) continue;

      const primary = targets[0];
      tower.angle = Math.atan2(primary.y - tower.y, primary.x - tower.x);
      tower.recoil = 1;
      tower.cooldown = 1 / lvlStats.fireRate;
      soundEngine.playShot(tower.type, tower.level);

      // Muzzle flash ring for upgraded Lv.2 / Lv.3 towers!
      if (tower.level >= 2) {
        const mx = tower.x + Math.cos(tower.angle) * 24;
        const my = tower.y + Math.sin(tower.angle) * 24;
        this.rings.push({
          id: this.nextId++,
          x: mx,
          y: my,
          radius: 4,
          maxRadius: tower.level === 3 ? 22 : 14,
          color: tower.level === 3 ? '#facc15' : TOWERS[tower.type].primaryColor,
          life: 0,
          maxLife: 0.18,
          lineWidth: 2.5,
        });
      }

      if (tower.type === 'nk') {
        const isCrit = Math.random() < (lvlStats.critChance ?? 0);
        const dmg = lvlStats.damage * (isCrit ? 1.8 : 1);
        this.applyDamage(primary, dmg, {
          armorPierce: lvlStats.armorPierce ?? 0.6,
          bossMultiplier: lvlStats.bossMultiplier ?? 1.25,
          isCrit,
          sourceTowerId: tower.id,
        });
        this.beams.push({
          id: this.nextId++,
          x1: tower.x + Math.cos(tower.angle) * 26,
          y1: tower.y + Math.sin(tower.angle) * 26,
          x2: primary.x,
          y2: primary.y,
          color: isCrit || tower.level === 3 ? '#facc15' : '#a78bfa',
          life: 0,
          maxLife: tower.level === 3 ? 0.28 : 0.2,
          isCrit,
          kind: 'laser',
          level: tower.level,
        });
        this.spawnParticles(primary.x, primary.y, isCrit ? '#fde047' : '#c4b5fd', 7 + tower.level * 2, 105);

        // Lv.3 NK supernova splash burst on hit/crit!
        if (tower.level === 3 && lvlStats.splashRadius && isCrit) {
          this.rings.push({
            id: this.nextId++,
            x: primary.x,
            y: primary.y,
            radius: 10,
            maxRadius: lvlStats.splashRadius,
            color: '#facc15',
            life: 0,
            maxLife: 0.3,
            lineWidth: 4,
          });
          const near = [...this.enemies].filter(
            (e) => e.id !== primary.id && Math.hypot(e.x - primary.x, e.y - primary.y) <= lvlStats.splashRadius!
          );
          for (const e of near) {
            this.applyDamage(e, dmg * 0.45, {
              armorPierce: 0.85,
              sourceTowerId: tower.id,
            });
          }
        }
      } else if (tower.type === 'dendritic') {
        // Real Chain Lightning jumping across targets!
        const chainMax = lvlStats.chainCount ?? 2;
        const visited = new Set<number>();
        let currentTarget: EnemyInstance | undefined = primary;
        let prevX = tower.x + Math.cos(tower.angle) * 24;
        let prevY = tower.y + Math.sin(tower.angle) * 24;
        let falloff = 1;

        for (let jump = 0; jump < chainMax && currentTarget; jump++) {
          visited.add(currentTarget.id);
          this.beams.push({
            id: this.nextId++,
            x1: prevX,
            y1: prevY,
            x2: currentTarget.x,
            y2: currentTarget.y,
            color: tower.level === 3 ? '#fde047' : '#22d3ee',
            life: 0,
            maxLife: 0.24,
            isCrit: jump === 0 && tower.level === 3,
            kind: 'lightning',
            level: tower.level,
          });
          this.spawnParticles(currentTarget.x, currentTarget.y, '#67e8f9', 4, 80);

          const nextRefX = currentTarget.x;
          const nextRefY = currentTarget.y;
          this.applyDamage(currentTarget, lvlStats.damage * falloff, {
            stunDuration: lvlStats.stunDuration,
            sourceTowerId: tower.id,
          });

          prevX = nextRefX;
          prevY = nextRefY;
          falloff *= 0.86;

          let bestNext: EnemyInstance | undefined;
          let bestDist = 135;
          for (const cand of this.enemies) {
            if (visited.has(cand.id)) continue;
            const d = Math.hypot(cand.x - nextRefX, cand.y - nextRefY);
            if (d < bestDist) {
              bestDist = d;
              bestNext = cand;
            }
          }
          currentTarget = bestNext;
        }
      } else if (tower.type === 'macrophage') {
        const dist = Math.hypot(primary.x - tower.x, primary.y - tower.y);
        this.projectiles.push({
          id: this.nextId++,
          kind: 'macrophage',
          level: tower.level,
          x: tower.x,
          y: tower.y,
          startX: tower.x,
          startY: tower.y,
          targetId: primary.id,
          targetX: primary.x,
          targetY: primary.y,
          speed: 360,
          damage: lvlStats.damage,
          armorPierce: 0,
          armorShred: 0,
          armorShredDuration: 0,
          bossMultiplier: 1,
          splashRadius: lvlStats.splashRadius ?? 70,
          slowAmount: lvlStats.slowAmount ?? 0,
          slowDuration: lvlStats.slowDuration ?? 0,
          vulnAmount: 0,
          vulnDuration: 0,
          dotDps: lvlStats.dotDps ?? 0,
          dotDuration: lvlStats.dotDuration ?? 0,
          dotKind: lvlStats.dotDps ? 'acid' : 'none',
          isCrit: false,
          sourceTowerId: tower.id,
          progress: 0,
          duration: Math.max(0.24, Math.min(0.62, dist / 340)),
          spinAngle: 0,
        });
      } else {
        // Neutrophil, B-cell, T-cell boomerang, Eosinophil multi-granule burst
        const volleyCount =
          tower.type === 'eosinophil' ? (lvlStats.multiShot ?? 2) : targets.length;
        for (let vi = 0; vi < volleyCount; vi++) {
          const target = targets[vi % targets.length];
          const spread =
            tower.type === 'eosinophil' ? (vi - (volleyCount - 1) / 2) * 0.22 : 0;
          const shotAngle = Math.atan2(target.y - tower.y, target.x - tower.x) + spread;
          this.projectiles.push({
            id: this.nextId++,
            kind: tower.type,
            level: tower.level,
            x: tower.x + Math.cos(shotAngle) * 18,
            y: tower.y + Math.sin(shotAngle) * 18,
            startX: tower.x,
            startY: tower.y,
            targetId: target.id,
            targetX: target.x,
            targetY: target.y,
            speed:
              tower.type === 'tcell'
                ? 440
                : tower.type === 'eosinophil'
                  ? 480
                  : tower.type === 'bcell'
                    ? 420
                    : 590,
            damage: lvlStats.damage,
            armorPierce: 0,
            armorShred: lvlStats.armorShred ?? 0,
            armorShredDuration: lvlStats.armorShredDuration ?? 0,
            bossMultiplier: 1,
            splashRadius: lvlStats.splashRadius ?? 0,
            slowAmount: lvlStats.slowAmount ?? 0,
            slowDuration: lvlStats.slowDuration ?? 0,
            vulnAmount: lvlStats.vulnAmount ?? 0,
            vulnDuration: lvlStats.vulnDuration ?? 0,
            dotDps: lvlStats.dotDps ?? 0,
            dotDuration: lvlStats.dotDuration ?? 0,
            dotKind:
              tower.type === 'tcell' && lvlStats.dotDps
                ? 'burn'
                : tower.type === 'eosinophil' && lvlStats.dotDps
                  ? 'poison'
                  : 'none',
            isCrit: false,
            sourceTowerId: tower.id,
            progress: 0,
            duration: 0,
            spinAngle: 0,
          });
        }
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.spinAngle += dt * 16;
      const liveTarget = this.enemies.find((e) => e.id === p.targetId);
      if (liveTarget) {
        p.targetX = liveTarget.x;
        p.targetY = liveTarget.y;
      }

      if (p.kind === 'macrophage') {
        p.progress += dt / p.duration;
        const t = Math.min(1, p.progress);
        const arcHeight = 48 + (p.level - 1) * 8;
        p.x = p.startX + (p.targetX - p.startX) * t;
        p.y = p.startY + (p.targetY - p.startY) * t - Math.sin(t * Math.PI) * arcHeight;
        if (t >= 1) {
          soundEngine.playSplash();
          this.rings.push({
            id: this.nextId++,
            x: p.targetX,
            y: p.targetY,
            radius: 14,
            maxRadius: p.splashRadius,
            color: p.level === 3 ? '#ef4444' : p.level === 2 ? '#a3e635' : '#fb923c',
            life: 0,
            maxLife: p.level >= 2 ? 0.55 : 0.34,
            lineWidth: 4,
            filled: p.level >= 2,
          });
          this.spawnParticles(
            p.targetX,
            p.targetY,
            p.level === 3 ? '#fde047' : p.level === 2 ? '#bef264' : '#fdba74',
            10 + p.level * 3,
            120
          );

          const snapshot = [...this.enemies];
          for (const e of snapshot) {
            const d = Math.hypot(e.x - p.targetX, e.y - p.targetY);
            if (d <= p.splashRadius + e.radius * 0.6) {
              const falloff = d < p.splashRadius * 0.5 ? 1 : 0.78;
              this.applyDamage(e, p.damage * falloff, {
                armorPierce: p.armorPierce,
                bossMultiplier: p.bossMultiplier,
                slowAmount: p.slowAmount,
                slowDuration: p.slowDuration,
                dotDps: p.dotDps,
                dotDuration: p.dotDuration,
                dotKind: p.dotKind,
                sourceTowerId: p.sourceTowerId,
              });
            }
          }
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (dist <= step + 10) {
        if (liveTarget) {
          this.applyDamage(liveTarget, p.damage, {
            armorPierce: p.armorPierce,
            armorShred: p.armorShred,
            armorShredDuration: p.armorShredDuration,
            bossMultiplier: p.bossMultiplier,
            slowAmount: p.slowAmount,
            slowDuration: p.slowDuration,
            vulnAmount: p.vulnAmount,
            vulnDuration: p.vulnDuration,
            dotDps: p.dotDps,
            dotDuration: p.dotDuration,
            dotKind: p.dotKind,
            sourceTowerId: p.sourceTowerId,
          });
        }

        // Splash secondary effect for Lv.3 Neutrophil, Lv.3 B-cell, Lv.3 Eosinophil
        if (p.splashRadius > 0) {
          this.rings.push({
            id: this.nextId++,
            x: p.targetX,
            y: p.targetY,
            radius: 6,
            maxRadius: p.splashRadius,
            color:
              p.kind === 'bcell'
                ? '#34d399'
                : p.kind === 'eosinophil'
                  ? '#e879f9'
                  : '#facc15',
            life: 0,
            maxLife: 0.26,
            lineWidth: 2.8,
          });
          const near = [...this.enemies].filter(
            (e) => e.id !== p.targetId && Math.hypot(e.x - p.targetX, e.y - p.targetY) <= p.splashRadius
          );
          for (const e of near) {
            this.applyDamage(e, p.damage * 0.45, {
              slowAmount: p.slowAmount,
              slowDuration: p.slowDuration,
              vulnAmount: p.vulnAmount,
              vulnDuration: p.vulnDuration,
              armorShred: p.armorShred,
              armorShredDuration: p.armorShredDuration,
              dotDps: p.dotDps * 0.65,
              dotDuration: p.dotDuration,
              dotKind: p.dotKind,
              sourceTowerId: p.sourceTowerId,
            });
          }
        }

        const pColor =
          p.kind === 'bcell'
            ? '#6ee7b7'
            : p.kind === 'tcell'
              ? '#fda4af'
              : p.kind === 'eosinophil'
                ? '#f0abfc'
                : p.level === 3
                  ? '#fde047'
                  : '#7dd3fc';
        this.spawnParticles(p.targetX, p.targetY, pColor, p.level >= 2 ? 6 : 4, 75);
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // Update effects
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life += dt;
      if (this.beams[i].life >= this.beams[i].maxLife) this.beams.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      r.radius = r.maxRadius * (0.18 + 0.82 * (r.life / r.maxLife));
      if (r.life >= r.maxLife) this.rings.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life >= pt.maxLife) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += ft.vy * dt;
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }
  }

  private updateEnemyAbility(e: EnemyInstance, dt: number): void {
    const cfg = ENEMIES[e.type];

    if (e.type === 'toxin' && !e.hasteActive && e.hp / e.maxHp <= 0.6) {
      e.hasteActive = true;
      this.addFloatingText(e.x, e.y - 26, '분노 가속!', '#dc2626', 0.95);
    }

    if (e.type === 'slime') {
      e.abilityTimer -= dt;
      if (e.abilityTimer <= 0) {
        e.abilityTimer = 4.2;
        this.rings.push({
          id: this.nextId++,
          x: e.x,
          y: e.y,
          radius: 10,
          maxRadius: 92,
          color: '#2dd4bf',
          life: 0,
          maxLife: 0.45,
          lineWidth: 3,
        });
        for (const other of this.enemies) {
          if (Math.hypot(other.x - e.x, other.y - e.y) <= 92) {
            other.hp = Math.min(other.maxHp, other.hp + Math.round(other.maxHp * 0.1));
            other.healFlash = 1;
          }
        }
      }
      return;
    }

    if (!cfg.isBoss) return;

    if (
      (cfg.bossPattern === 'haste' || cfg.bossPattern === 'overload' || cfg.bossPattern === 'omega') &&
      e.hp / e.maxHp <= 0.5 &&
      !e.hasteActive
    ) {
      e.hasteActive = true;
      this.addFloatingText(e.x, e.y - 44, '가속 돌진!', '#e11d48', 1.15);
    }

    e.abilityTimer -= dt;
    if (e.abilityTimer > 0) return;

    if (cfg.bossPattern === 'summon') {
      e.abilityTimer = 6.5;
      for (let k = 0; k < 3; k++) {
        this.spawnEnemy('coccus', Math.max(10, e.distance - 24 - k * 20), true);
      }
      this.addFloatingText(e.x, e.y - 46, '구균 소환!', '#b45309', 1.1);
    } else if (cfg.bossPattern === 'shield') {
      e.abilityTimer = 8.0;
      e.shieldTimer = 3.2;
      this.addFloatingText(e.x, e.y - 46, '방어막 전개!', '#6d28d9', 1.1);
    } else if (cfg.bossPattern === 'heal') {
      e.abilityTimer = 5.5;
      this.rings.push({
        id: this.nextId++,
        x: e.x,
        y: e.y,
        radius: 18,
        maxRadius: 145,
        color: '#10b981',
        life: 0,
        maxLife: 0.55,
        lineWidth: 4,
      });
      for (const other of this.enemies) {
        if (Math.hypot(other.x - e.x, other.y - e.y) <= 145) {
          other.hp = Math.min(other.maxHp, other.hp + Math.round(other.maxHp * 0.14));
          other.healFlash = 1;
        }
      }
      this.addFloatingText(e.x, e.y - 46, '회복 파동!', '#047857', 1.1);
    } else if (cfg.bossPattern === 'overload') {
      e.abilityTimer = 6.8;
      e.shieldTimer = 2.6;
      for (let k = 0; k < 2; k++) {
        this.spawnEnemy('bacillus', Math.max(10, e.distance - 28 - k * 24), true);
      }
      this.addFloatingText(e.x, e.y - 48, '내성 폭주!', '#e11d48', 1.15);
    } else if (cfg.bossPattern === 'omega') {
      e.abilityTimer = 6.2;
      e.shieldTimer = 2.8;
      this.spawnEnemy('virus', Math.max(10, e.distance - 26), true);
      this.spawnEnemy('toxin', Math.max(10, e.distance - 50), true);
      this.rings.push({
        id: this.nextId++,
        x: e.x,
        y: e.y,
        radius: 20,
        maxRadius: 165,
        color: '#8b5cf6',
        life: 0,
        maxLife: 0.55,
        lineWidth: 5,
      });
      for (const other of this.enemies) {
        if (other.id !== e.id && Math.hypot(other.x - e.x, other.y - e.y) <= 165) {
          other.hp = Math.min(other.maxHp, other.hp + Math.round(other.maxHp * 0.12));
          other.shieldTimer = Math.max(other.shieldTimer, 2.0);
        }
      }
      this.addFloatingText(e.x, e.y - 54, '오메가 파동!', '#6d28d9', 1.25);
    } else {
      e.abilityTimer = 7;
    }
  }

  private selectTargets(tower: TowerInstance, range: number, maxCount: number): EnemyInstance[] {
    const inRange = this.enemies.filter(
      (e) => Math.hypot(e.x - tower.x, e.y - tower.y) <= range + e.radius * 0.35
    );
    if (inRange.length === 0) return [];

    inRange.sort((a, b) => {
      switch (tower.priority) {
        case 'first':
          return b.distance - a.distance;
        case 'last':
          return a.distance - b.distance;
        case 'strong':
          return b.hp - a.hp;
        case 'weak':
          return a.hp - b.hp;
        case 'close':
          return (
            Math.hypot(a.x - tower.x, a.y - tower.y) -
            Math.hypot(b.x - tower.x, b.y - tower.y)
          );
      }
    });

    return inRange.slice(0, maxCount);
  }

  private handleEnemyKilled(enemy: EnemyInstance, idx: number, srcTower?: TowerInstance): void {
    this.enemies.splice(idx, 1);
    if (this.selectedEnemyId === enemy.id) this.selectedEnemyId = null;

    this.defeated++;
    this.atp += enemy.reward;
    this.score += enemy.scoreValue;
    if (srcTower) srcTower.kills++;

    soundEngine.playKill(enemy.isBoss);
    this.spawnParticles(
      enemy.x,
      enemy.y,
      ENEMIES[enemy.type].color,
      enemy.isBoss ? 28 : 10,
      enemy.isBoss ? 190 : 110
    );

    if (enemy.isBoss) {
      this.screenShake = 12;
      this.rings.push({
        id: this.nextId++,
        x: enemy.x,
        y: enemy.y,
        radius: 20,
        maxRadius: 120,
        color: '#facc15',
        life: 0,
        maxLife: 0.55,
        lineWidth: 6,
      });
      this.addFloatingText(enemy.x, enemy.y - 26, `보스 격파! +${enemy.reward}`, '#b45309', 1.35);
    } else {
      this.addFloatingText(enemy.x, enemy.y - 12, `+${enemy.reward}`, '#d97706', 0.88);
    }

    if (enemy.type === 'spore' && !enemy.isMinion) {
      this.spawnEnemy('coccus', Math.max(8, enemy.distance - 14), true);
      this.spawnEnemy('coccus', Math.min(this.path.totalLength - 40, enemy.distance + 14), true);
    }

    // Fungus grants bubble shields to nearby allies on death
    if (enemy.type === 'fungus') {
      this.rings.push({
        id: this.nextId++,
        x: enemy.x,
        y: enemy.y,
        radius: 10,
        maxRadius: 105,
        color: '#f59e0b',
        life: 0,
        maxLife: 0.45,
        lineWidth: 3.5,
      });
      for (const ally of this.enemies) {
        if (Math.hypot(ally.x - enemy.x, ally.y - enemy.y) <= 105) {
          ally.shieldTimer = Math.max(ally.shieldTimer, 2.8);
        }
      }
    }
  }

  private applyDamage(
    enemy: EnemyInstance,
    rawDamage: number,
    opts: {
      armorPierce?: number;
      armorShred?: number;
      armorShredDuration?: number;
      bossMultiplier?: number;
      slowAmount?: number;
      slowDuration?: number;
      vulnAmount?: number;
      vulnDuration?: number;
      stunDuration?: number;
      dotDps?: number;
      dotDuration?: number;
      dotKind?: 'none' | 'burn' | 'poison' | 'acid';
      isCrit?: boolean;
      sourceTowerId: number;
    }
  ): void {
    const idx = this.enemies.indexOf(enemy);
    if (idx === -1) return;

    const cfg = ENEMIES[enemy.type];
    const pierce = opts.armorPierce ?? 0;
    const shreddedArmor = Math.max(0, enemy.armor - enemy.armorShredFactor);
    const effectiveArmor = shreddedArmor * (1 - pierce);
    const shieldFactor = enemy.shieldTimer > 0 ? 1 - 0.5 * (1 - pierce * 0.6) : 1;
    const vulnMult = 1 + enemy.vulnFactor;
    const bossMult = enemy.isBoss ? (opts.bossMultiplier ?? 1) : 1;

    const finalDamage = Math.max(
      1,
      Math.round(rawDamage * (1 - effectiveArmor) * shieldFactor * vulnMult * bossMult)
    );

    enemy.hp -= finalDamage;
    enemy.hitFlash = 1;

    if (opts.slowAmount && opts.slowDuration) {
      const resist = cfg.slowResist ?? 0;
      const effSlow = opts.slowAmount * (1 - resist);
      if (effSlow >= enemy.slowFactor) {
        enemy.slowFactor = effSlow;
        enemy.slowTimer = Math.max(enemy.slowTimer, opts.slowDuration);
      }
    }
    if (opts.vulnAmount && opts.vulnDuration && opts.vulnAmount >= enemy.vulnFactor) {
      enemy.vulnFactor = opts.vulnAmount;
      enemy.vulnTimer = Math.max(enemy.vulnTimer, opts.vulnDuration);
    }
    if (opts.armorShred && opts.armorShredDuration && opts.armorShred >= enemy.armorShredFactor) {
      enemy.armorShredFactor = opts.armorShred;
      enemy.armorShredTimer = Math.max(enemy.armorShredTimer, opts.armorShredDuration);
    }
    if (opts.stunDuration) {
      const stunEff = enemy.isBoss ? opts.stunDuration * 0.35 : opts.stunDuration;
      enemy.stunTimer = Math.max(enemy.stunTimer, stunEff);
    }
    if (opts.dotDps && opts.dotDuration && opts.dotKind && opts.dotKind !== 'none') {
      if (opts.dotDps >= enemy.dotDps || enemy.dotTimer <= 0.2) {
        enemy.dotDps = opts.dotDps;
        enemy.dotKind = opts.dotKind;
        enemy.dotSourceTowerId = opts.sourceTowerId;
      }
      enemy.dotTimer = Math.max(enemy.dotTimer, opts.dotDuration);
    }

    const srcTower = this.towers.find((t) => t.id === opts.sourceTowerId);
    if (srcTower) srcTower.totalDamage += finalDamage;

    if (opts.isCrit) {
      this.addFloatingText(enemy.x, enemy.y - enemy.radius - 10, `${finalDamage}!`, '#b45309', 1.15);
    } else if (finalDamage >= 55 || enemy.isBoss) {
      this.addFloatingText(enemy.x, enemy.y - enemy.radius - 6, `${finalDamage}`, '#3b2632', 0.85);
    }

    if (enemy.hp <= 0) {
      this.handleEnemyKilled(enemy, idx, srcTower);
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 3.5 + Math.random() * 4.5,
        color,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.28,
        gravity: 170,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -38,
      text,
      color,
      life: 0,
      maxLife: 0.92,
      scale,
    });
  }

  private emitHud(): void {
    const selected = this.towers.find((t) => t.id === this.selectedTowerId) ?? null;
    const selEnemy = this.enemies.find((e) => e.id === this.selectedEnemyId) ?? null;
    if (this.selectedEnemyId !== null && !selEnemy) {
      this.selectedEnemyId = null;
    }

    const bossEnemy = this.enemies.find((e) => e.isBoss) ?? null;
    const upcomingWave = this.getUpcomingWaveDef();

    let boss: BossSnapshot | null = null;
    if (bossEnemy) {
      const bCfg = ENEMIES[bossEnemy.type];
      boss = {
        name: bCfg.name,
        hp: Math.max(0, Math.round(bossEnemy.hp)),
        maxHp: bossEnemy.maxHp,
        shieldActive: bossEnemy.shieldTimer > 0,
        hasteActive: bossEnemy.hasteActive,
        patternLabel: bCfg.patternLabel ?? '',
      };
    }

    const selectedEnemy: SelectedEnemySnapshot | null = selEnemy
      ? (() => {
          const cfg = ENEMIES[selEnemy.type];
          const effArmor = Math.max(0, selEnemy.armor - selEnemy.armorShredFactor);
          const effSpeed = Math.round(
            selEnemy.baseSpeed * (selEnemy.hasteActive ? 1.5 : 1) * (1 - selEnemy.slowFactor)
          );
          return {
            id: selEnemy.id,
            type: selEnemy.type,
            name: cfg.name,
            isBoss: selEnemy.isBoss,
            codexTag: cfg.codexTag,
            patternLabel: cfg.patternLabel,
            hp: Math.max(0, Math.ceil(selEnemy.hp)),
            maxHp: selEnemy.maxHp,
            armorPercent: Math.round(effArmor * 100),
            speed: selEnemy.stunTimer > 0 ? 0 : effSpeed,
            reward: selEnemy.reward,
            damageToHeart: selEnemy.damageToHeart,
            slowed: selEnemy.slowTimer > 0,
            vuln: selEnemy.vulnTimer > 0,
            shieldActive: selEnemy.shieldTimer > 0,
            hasteActive: selEnemy.hasteActive,
            stunned: selEnemy.stunTimer > 0,
            armorShredded: selEnemy.armorShredTimer > 0,
            dotKind: selEnemy.dotKind,
          };
        })()
      : null;

    const selectedTower = selected
      ? (() => {
          const cfg = TOWERS[selected.type];
          const curStats = cfg.levels[selected.level - 1];
          const nextStats =
            selected.level === 1
              ? cfg.levels[1]
              : selected.level === 2
                ? cfg.levels[2]
                : undefined;
          return {
            id: selected.id,
            type: selected.type,
            level: selected.level,
            priority: selected.priority,
            kills: selected.kills,
            totalDamage: Math.round(selected.totalDamage),
            sellValue: getTowerSellValue(selected.invested),
            upgradeCost: curStats.upgradeCost,
            damage: curStats.damage,
            range: curStats.range,
            fireRate: curStats.fireRate * (1 + selected.buffRate),
            buffedByAura: selected.buffedByAura,
            currentPerk: curStats.perkLabel,
            nextPerk: nextStats?.perkLabel,
          };
        })()
      : null;

    const totalWaves = this.mode === 'endless' ? 0 : this.activeWaves.length;

    this.callbacks.onHudUpdate({
      mode: this.mode,
      phase: this.phase,
      stageId: this.stage.id,
      wave: totalWaves > 0 ? Math.min(totalWaves, this.waveIndex + 1) : this.waveIndex + 1,
      totalWaves,
      waveActive: this.waveActive,
      waveCountdown: Math.max(0, Math.ceil(this.waveCountdown)),
      atp: this.atp,
      lives: this.lives,
      maxLives: this.maxLives,
      score: this.score,
      defeated: this.defeated,
      enemiesRemaining: this.enemies.length + this.spawnQueue.length,
      speed: this.speed,
      autoWave: this.autoWave,
      placingType: this.placingType,
      selectedTower,
      selectedEnemy,
      boss,
      bossBannerText: this.bossBannerText,
      bossBannerSeq: this.bossBannerSeq,
      isNewRecord: this.isNewRecord,
      earnedStars: this.earnedStars,
      nextWaveIsBoss: Boolean(upcomingWave?.isBossWave),
      nextWavePreview: upcomingWave ? getWavePreviewLabel(upcomingWave.groups) : '',
    });
  }

  private render(): void {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = this.canvas.width / dpr;
    const cssH = this.canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = this.stage.theme.bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const sx = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const sy = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    ctx.translate(this.viewOffsetX + sx, this.viewOffsetY + sy);
    ctx.scale(this.viewScale, this.viewScale);

    this.drawWorldBackdrop(ctx);
    this.drawProps(ctx);
    this.drawBloodVessel(ctx);
    this.drawEndpoints(ctx);
    this.drawSlots(ctx);
    this.drawAuraRings(ctx);
    this.drawRangeOverlays(ctx);
    this.drawRings(ctx);

    const sortedTowers = [...this.towers].sort((a, b) => a.y - b.y);
    for (const t of sortedTowers) {
      ctx.save();
      ctx.translate(t.x, t.y);
      drawTowerSprite(ctx, t.type, t.level, t.angle, t.recoil, this.elapsedTime, {
        blink: t.blinkTimer < 0,
        spawnPop: t.spawnPop,
        buffed: t.buffedByAura,
      });
      ctx.restore();
    }

    const sortedEnemies = [...this.enemies].sort((a, b) => a.y - b.y);
    for (const e of sortedEnemies) {
      if (e.id === this.selectedEnemyId) {
        // Bouncing target reticle under clicked enemy!
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 13 + Math.sin(this.elapsedTime * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(e.x, e.y);
      drawEnemySprite(ctx, e.type, this.elapsedTime, {
        hitFlash: e.hitFlash,
        slowed: e.slowTimer > 0,
        vuln: e.vulnTimer > 0,
        shield: e.shieldTimer > 0,
        haste: e.hasteActive,
        stunned: e.stunTimer > 0,
        poisoned: e.dotKind === 'poison' || e.dotKind === 'acid',
        burned: e.dotKind === 'burn',
        armorShred: e.armorShredTimer > 0,
        scale: e.isMinion ? 0.78 : 1,
        wobblePhase: e.wobblePhase,
      });
      ctx.restore();
      drawEnemyHpBar(ctx, e);
    }

    this.drawBeams(ctx);
    this.drawProjectiles(ctx);
    this.drawPlacementGhost(ctx);
    this.drawParticles(ctx);
    this.drawFloatingTexts(ctx);

    ctx.restore();
  }

  private drawAuraRings(ctx: CanvasRenderingContext2D): void {
    for (const t of this.towers) {
      const stats = TOWERS[t.type].levels[t.level - 1];
      if (!stats.auraBuffRadius) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.24)';
      ctx.fillStyle = 'rgba(244, 63, 94, 0.045)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(t.x, t.y, stats.auraBuffRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawWorldBackdrop(ctx: CanvasRenderingContext2D): void {
    const theme = this.stage.theme;
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.fillStyle = theme.bgDot;
    const step = 48;
    for (let y = 24; y < WORLD_HEIGHT; y += step) {
      for (let x = ((y / step) % 2) * 24 + 24; x < WORLD_WIDTH; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawProps(ctx: CanvasRenderingContext2D): void {
    const theme = this.stage.theme;
    for (const prop of this.stage.props) {
      ctx.save();
      ctx.translate(prop.x, prop.y);
      ctx.rotate(prop.rotation);
      ctx.scale(prop.scale, prop.scale);
      if (prop.kind === 'bubble') {
        ctx.fillStyle = theme.propColorB;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-8, -8, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.kind === 'organ') {
        ctx.fillStyle = theme.propColorA;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.propColorB;
        ctx.beginPath();
        ctx.ellipse(-6, -4, 16, 8, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = theme.propColorA;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.propColorB;
        ctx.beginPath();
        ctx.arc(6, 5, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private strokePath(ctx: CanvasRenderingContext2D): void {
    const pts = this.path.points;
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
  }

  private drawBloodVessel(ctx: CanvasRenderingContext2D): void {
    const theme = this.stage.theme;
    const w = this.stage.vesselWidth;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    this.strokePath(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = w + 18;
    ctx.stroke();

    this.strokePath(ctx);
    ctx.strokeStyle = theme.vesselOuter;
    ctx.lineWidth = w + 11;
    ctx.stroke();

    this.strokePath(ctx);
    ctx.strokeStyle = theme.vesselInner;
    ctx.lineWidth = w;
    ctx.stroke();

    this.strokePath(ctx);
    ctx.strokeStyle = theme.vesselHighlight;
    ctx.lineWidth = w * 0.28;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(255, 248, 245, 0.34)';
    ctx.lineWidth = 3.5;
    const spacing = 110;
    const offset = (this.elapsedTime * 32) % spacing;
    for (let d = offset; d < this.path.totalLength - 40; d += spacing) {
      const p = getPointAtDistance(this.path, d);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(4, 0);
      ctx.lineTo(-6, 8);
      ctx.stroke();
      ctx.restore();
    }

    for (const c of this.ambientCells) {
      const p = getPointAtDistance(this.path, c.distance);
      const nx = -Math.sin(p.angle);
      const ny = Math.cos(p.angle);
      ctx.save();
      ctx.translate(p.x + nx * c.offset, p.y + ny * c.offset);
      ctx.rotate(c.rotation);
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = '#c83e56';
      ctx.beginPath();
      ctx.ellipse(0, 0, c.radius * 1.15, c.radius * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a02840';
      ctx.beginPath();
      ctx.ellipse(0, 0, c.radius * 0.55, c.radius * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawEndpoints(ctx: CanvasRenderingContext2D): void {
    const startPt = getPointAtDistance(this.path, 48);
    const endPt = getPointAtDistance(this.path, this.path.totalLength - 46);

    ctx.save();
    ctx.translate(Math.max(38, Math.min(WORLD_WIDTH - 48, startPt.x)), Math.max(40, startPt.y));
    ctx.fillStyle = '#fffaf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-24, -14, 48, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e11d48';
    ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('침입', 0, 1);
    ctx.restore();

    const pulse = 1 + Math.sin(this.elapsedTime * 4.5) * 0.08;
    ctx.save();
    ctx.translate(Math.min(WORLD_WIDTH - 42, endPt.x), endPt.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-24, 4, -26, -18, -10, -18);
    ctx.bezierCurveTo(-3, -18, 0, -12, 0, -8);
    ctx.bezierCurveTo(0, -12, 3, -18, 10, -18);
    ctx.bezierCurveTo(26, -18, 24, 4, 0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(-8, -8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSlots(ctx: CanvasRenderingContext2D): void {
    const theme = this.stage.theme;
    for (let i = 0; i < this.stage.slots.length; i++) {
      const slot = this.stage.slots[i];
      if (this.towers.some((t) => t.slotIndex === i)) continue;
      const isHovered = this.hoveredSlotIndex === i;

      ctx.save();
      ctx.translate(slot.x, slot.y);
      ctx.fillStyle = isHovered && this.placingType ? '#fef3c7' : theme.slotBg;
      ctx.strokeStyle = isHovered && this.placingType ? '#d97706' : theme.slotBorder;
      ctx.lineWidth = isHovered && this.placingType ? 3.2 : 2.5;
      ctx.setLineDash(this.placingType ? [] : [6, 5]);
      ctx.beginPath();
      ctx.ellipse(0, 4, 29, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = isHovered && this.placingType ? '#b45309' : theme.slotBorder;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(7, 4);
      ctx.moveTo(0, -3);
      ctx.lineTo(0, 11);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawRangeOverlays(ctx: CanvasRenderingContext2D): void {
    if (this.selectedTowerId !== null) {
      const t = this.towers.find((tw) => tw.id === this.selectedTowerId);
      if (t) {
        const range = TOWERS[t.type].levels[t.level - 1].range;
        ctx.save();
        ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(t.x, t.y, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    if (this.placingType && this.hoveredSlotIndex !== -1) {
      const slot = this.stage.slots[this.hoveredSlotIndex];
      if (!this.towers.some((t) => t.slotIndex === this.hoveredSlotIndex)) {
        const cfg = TOWERS[this.placingType];
        const canAfford = this.atp >= cfg.buildCost;
        const range = cfg.levels[0].range;
        ctx.save();
        ctx.fillStyle = canAfford ? 'rgba(16, 185, 129, 0.14)' : 'rgba(225, 29, 72, 0.14)';
        ctx.strokeStyle = canAfford ? '#059669' : '#e11d48';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawPlacementGhost(ctx: CanvasRenderingContext2D): void {
    if (!this.placingType) return;
    let gx = -100;
    let gy = -100;
    let valid = true;

    if (this.hoveredSlotIndex !== -1) {
      const slot = this.stage.slots[this.hoveredSlotIndex];
      const occupied = this.towers.some((t) => t.slotIndex === this.hoveredSlotIndex);
      gx = slot.x;
      gy = slot.y;
      valid = !occupied && this.atp >= TOWERS[this.placingType].buildCost;
    } else if (this.hoverPos) {
      gx = this.hoverPos.x;
      gy = this.hoverPos.y;
      valid = false;
    } else {
      return;
    }

    ctx.save();
    ctx.globalAlpha = valid ? 0.85 : 0.45;
    ctx.translate(gx, gy);
    drawTowerSprite(ctx, this.placingType, 1, 0, 0, this.elapsedTime, { showStars: false });
    ctx.restore();
  }

  private drawBeams(ctx: CanvasRenderingContext2D): void {
    for (const b of this.beams) {
      const alpha = Math.max(0, 1 - b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (b.kind === 'lightning') {
        const segs = 5;
        const pts: { x: number; y: number }[] = [{ x: b.x1, y: b.y1 }];
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          const jitter = (s % 2 === 0 ? 1 : -1) * (8 + b.level * 2);
          const dx = b.x2 - b.x1;
          const dy = b.y2 - b.y1;
          const len = Math.max(1, Math.hypot(dx, dy));
          pts.push({
            x: b.x1 + dx * t + (-dy / len) * jitter,
            y: b.y1 + dy * t + (dx / len) * jitter,
          });
        }
        pts.push({ x: b.x2, y: b.y2 });

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x, pts[s].y);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6 + b.level * 1.4;
        ctx.stroke();

        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3.2 + b.level * 0.9;
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        // Upgraded laser beam
        const baseW = 7 + b.level * 2 + (b.isCrit ? 3 : 0);
        ctx.strokeStyle = INK;
        ctx.lineWidth = baseW;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = b.color;
        ctx.lineWidth = baseW * 0.62;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;

      if (p.kind === 'neutrophil') {
        ctx.fillStyle = p.level === 3 ? '#facc15' : p.level === 2 ? '#0ea5e9' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5 + (p.level - 1) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'macrophage') {
        const rad = 9.5 + (p.level - 1) * 2.5;
        ctx.fillStyle = p.level === 3 ? '#ef4444' : p.level === 2 ? '#a3e635' : '#fb923c';
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-3, -3, rad * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'bcell') {
        const ang = Math.atan2(p.targetY - p.y, p.targetX - p.x);
        ctx.rotate(ang);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5 + (p.level - 1) * 0.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(2, 0);
        ctx.lineTo(8, -6);
        ctx.moveTo(2, 0);
        ctx.lineTo(8, 6);
        ctx.stroke();
        ctx.strokeStyle = p.level === 3 ? '#fde047' : '#6ee7b7';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (p.kind === 'tcell') {
        ctx.rotate(p.spinAngle);
        ctx.fillStyle = p.level === 3 ? '#fde047' : p.level === 2 ? '#fb923c' : '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 0, 11 + (p.level - 1) * 2, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'eosinophil') {
        ctx.fillStyle = p.level === 3 ? '#facc15' : '#e879f9';
        ctx.beginPath();
        ctx.arc(0, 0, 5.8 + (p.level - 1) * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawRings(ctx: CanvasRenderingContext2D): void {
    for (const r of this.rings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      if (r.filled) {
        ctx.fillStyle = r.color;
        ctx.globalAlpha = alpha * 0.2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.85;
      }
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D): void {
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(15 * ft.scale)}px "Jua", "Noto Sans KR", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
