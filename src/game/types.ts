export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'DEFEAT';

export type GameMode = 'stage' | 'endless' | 'raid';

export type TowerType =
  | 'neutrophil'
  | 'macrophage'
  | 'nk'
  | 'bcell'
  | 'dendritic'
  | 'tcell'
  | 'eosinophil';

export type TargetPriority = 'first' | 'last' | 'strong' | 'weak' | 'close';

export type EnemyType =
  | 'coccus'
  | 'bacillus'
  | 'capsule'
  | 'slime'
  | 'spore'
  | 'virus'
  | 'mycoplasma'
  | 'fungus'
  | 'toxin'
  | 'amoeba'
  | 'boss_staph'
  | 'boss_pneumo'
  | 'boss_tb'
  | 'boss_ecoli'
  | 'boss_super'
  | 'boss_omega';

export type BossPattern = 'summon' | 'haste' | 'shield' | 'heal' | 'overload' | 'omega';

export interface Point {
  x: number;
  y: number;
}

export interface TowerLevelStats {
  level: 1 | 2 | 3;
  damage: number;
  range: number;
  fireRate: number; // shots per second
  upgradeCost: number; // cost to reach NEXT level (0 at level 3)
  splashRadius?: number;
  slowAmount?: number; // 0..0.7
  slowDuration?: number;
  vulnAmount?: number; // extra damage multiplier e.g. 0.2 => +20%
  vulnDuration?: number;
  armorPierce?: number; // 0..1
  armorShred?: number; // reduces target armor temporarily
  armorShredDuration?: number;
  bossMultiplier?: number;
  critChance?: number;
  multiShot?: number;
  chainCount?: number; // dendritic lightning jumps
  stunDuration?: number;
  dotDps?: number; // burn or poison damage per second
  dotDuration?: number;
  auraBuffRadius?: number; // t-cell nearby attack speed buff
  auraBuffRate?: number; // e.g. 0.25 => +25% fire rate
  perkLabel: string;
}

export interface TowerConfig {
  type: TowerType;
  name: string;
  role: string;
  shortDesc: string;
  codexDesc: string;
  tip: string;
  buildCost: number;
  hotkey: string;
  primaryColor: string;
  accentColor: string;
  darkColor: string;
  levels: [TowerLevelStats, TowerLevelStats, TowerLevelStats];
}

export interface EnemyConfig {
  type: EnemyType;
  name: string;
  isBoss: boolean;
  codexTag: string;
  codexDesc: string;
  counterTip: string;
  baseHp: number;
  baseSpeed: number; // pixels per second in logical coords
  armor: number; // flat fractional damage reduction 0..0.55
  reward: number; // ATP
  scoreValue: number;
  damageToHeart: number;
  radius: number;
  color: string;
  accentColor: string;
  darkColor: string;
  slowResist?: number; // 0..0.8
  regenPerSec?: number; // fractional maxHp per second
  bossPattern?: BossPattern;
  patternLabel?: string;
}

export interface WaveGroup {
  enemy: EnemyType;
  count: number;
  interval: number; // seconds between spawns
  startDelay?: number;
}

export interface WaveDef {
  isBossWave?: boolean;
  bonusAtp: number;
  groups: WaveGroup[];
}

export interface StageTheme {
  bg: string;
  bgDot: string;
  vesselOuter: string;
  vesselInner: string;
  vesselHighlight: string;
  propColorA: string;
  propColorB: string;
  slotBg: string;
  slotBorder: string;
}

export interface DecorativeProp {
  x: number;
  y: number;
  scale: number;
  kind: 'cell' | 'bubble' | 'fiber' | 'organ';
  rotation: number;
}

export interface StageConfig {
  id: number;
  name: string;
  zone: string;
  difficulty: number; // 1..5
  startingAtp: number;
  startingLives: number;
  hpScale: number;
  speedScale: number;
  bossType: EnemyType;
  bossName: string;
  theme: StageTheme;
  controlPoints: Point[];
  vesselWidth: number;
  slots: Point[];
  props: DecorativeProp[];
  waves: WaveDef[];
}

export interface SampledPath {
  points: Point[];
  lengths: number[];
  totalLength: number;
}

export interface TowerInstance {
  id: number;
  slotIndex: number;
  x: number;
  y: number;
  type: TowerType;
  level: 1 | 2 | 3;
  invested: number;
  priority: TargetPriority;
  cooldown: number;
  angle: number;
  recoil: number; // 0..1 animation
  spawnPop: number; // 0..1 animation
  kills: number;
  totalDamage: number;
  blinkTimer: number;
  buffedByAura: boolean;
  buffRate: number;
  spinPhase: number;
}

export interface EnemyInstance {
  id: number;
  type: EnemyType;
  isBoss: boolean;
  distance: number; // progress along path in pixels
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  baseSpeed: number;
  armor: number;
  reward: number;
  scoreValue: number;
  damageToHeart: number;
  radius: number;
  hitFlash: number;
  wobblePhase: number;
  slowTimer: number;
  slowFactor: number; // 0..0.7
  vulnTimer: number;
  vulnFactor: number; // 0..0.6
  armorShredTimer: number;
  armorShredFactor: number; // 0..0.6
  stunTimer: number;
  dotTimer: number;
  dotDps: number;
  dotKind: 'none' | 'burn' | 'poison' | 'acid';
  dotSourceTowerId: number;
  shieldTimer: number;
  hasteActive: boolean;
  abilityTimer: number;
  healFlash: number;
  isMinion?: boolean;
  laneOffset: number;
}

export interface Projectile {
  id: number;
  kind: TowerType;
  level: 1 | 2 | 3;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetId: number;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  armorPierce: number;
  armorShred: number;
  armorShredDuration: number;
  bossMultiplier: number;
  splashRadius: number;
  slowAmount: number;
  slowDuration: number;
  vulnAmount: number;
  vulnDuration: number;
  dotDps: number;
  dotDuration: number;
  dotKind: 'none' | 'burn' | 'poison' | 'acid';
  isCrit: boolean;
  sourceTowerId: number;
  progress: number;
  duration: number;
  spinAngle: number;
  returning?: boolean;
}

export interface BeamEffect {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  isCrit: boolean;
  kind: 'laser' | 'lightning';
  level: 1 | 2 | 3;
}

export interface RingEffect {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
  filled?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface BloodCellAmbient {
  distance: number;
  offset: number;
  speed: number;
  radius: number;
  rotation: number;
  rotSpeed: number;
  alpha: number;
}

export interface StageRecord {
  cleared: boolean;
  bestScore: number;
  stars: number; // 0..3
  bestWave: number;
}

export interface SaveData {
  version: number;
  highScore: number;
  totalDefeated: number;
  muted: boolean;
  autoWave: boolean;
  endlessBestWave: number;
  endlessBestScore: number;
  raidCleared: boolean;
  raidBestScore: number;
  raidBestWave: number;
  stages: Record<number, StageRecord>;
}

export interface SelectedTowerSnapshot {
  id: number;
  type: TowerType;
  level: 1 | 2 | 3;
  priority: TargetPriority;
  kills: number;
  totalDamage: number;
  sellValue: number;
  upgradeCost: number;
  damage: number;
  range: number;
  fireRate: number;
  buffedByAura: boolean;
  currentPerk: string;
  nextPerk?: string;
}

export interface SelectedEnemySnapshot {
  id: number;
  type: EnemyType;
  name: string;
  isBoss: boolean;
  codexTag: string;
  patternLabel?: string;
  hp: number;
  maxHp: number;
  armorPercent: number;
  speed: number;
  reward: number;
  damageToHeart: number;
  slowed: boolean;
  vuln: boolean;
  shieldActive: boolean;
  hasteActive: boolean;
  stunned: boolean;
  armorShredded: boolean;
  dotKind: 'none' | 'burn' | 'poison' | 'acid';
}

export interface BossSnapshot {
  name: string;
  hp: number;
  maxHp: number;
  shieldActive: boolean;
  hasteActive: boolean;
  patternLabel: string;
}

export interface HudSnapshot {
  mode: GameMode;
  phase: GamePhase;
  stageId: number;
  wave: number;
  totalWaves: number; // 0 means endless
  waveActive: boolean;
  waveCountdown: number;
  atp: number;
  lives: number;
  maxLives: number;
  score: number;
  defeated: number;
  enemiesRemaining: number;
  speed: 1 | 2 | 3;
  autoWave: boolean;
  placingType: TowerType | null;
  selectedTower: SelectedTowerSnapshot | null;
  selectedEnemy: SelectedEnemySnapshot | null;
  boss: BossSnapshot | null;
  bossBannerText: string | null;
  bossBannerSeq: number;
  isNewRecord: boolean;
  earnedStars: number;
  nextWaveIsBoss: boolean;
  nextWavePreview: string;
}
