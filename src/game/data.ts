import type {
  EnemyConfig,
  EnemyType,
  Point,
  SampledPath,
  TargetPriority,
  TowerConfig,
  TowerType,
} from './types';

export const WORLD_WIDTH = 1200;
export const WORLD_HEIGHT = 720;

export const SELL_REFUND_RATIO = 0.7;

export const PRIORITY_OPTIONS: { id: TargetPriority; label: string; desc: string }[] = [
  { id: 'first', label: '선두', desc: '심장에 가장 가까운 세균' },
  { id: 'last', label: '후미', desc: '입구 쪽 세균 우선' },
  { id: 'strong', label: '고체력', desc: '체력이 가장 높은 세균' },
  { id: 'weak', label: '저체력', desc: '체력이 가장 낮은 세균' },
  { id: 'close', label: '근접', desc: '타워에서 가장 가까운 세균' },
];

export const TOWER_ORDER: TowerType[] = ['neutrophil', 'macrophage', 'nk', 'bcell'];

export const TOWERS: Record<TowerType, TowerConfig> = {
  neutrophil: {
    type: 'neutrophil',
    name: '호중구',
    role: '속사 올라운더',
    shortDesc: '빠른 연사로 세균을 톡톡 처치',
    codexDesc: '혈액 속을 가장 먼저 달려가는 든든한 기본 면역세포예요. 빠른 공격 속도로 잡균 무리를 안정적으로 정리합니다.',
    tip: '초반에 혈관 코너마다 배치하면 안정적인 방어선을 만들 수 있어요.',
    buildCost: 60,
    hotkey: '1',
    primaryColor: '#38bdf8',
    accentColor: '#e0f2fe',
    darkColor: '#0284c7',
    levels: [
      {
        level: 1,
        damage: 16,
        range: 155,
        fireRate: 1.9,
        upgradeCost: 70,
        perkLabel: '안정적인 기본 연사',
      },
      {
        level: 2,
        damage: 25,
        range: 172,
        fireRate: 2.35,
        upgradeCost: 115,
        perkLabel: '연사 속도·사거리 증가',
      },
      {
        level: 3,
        damage: 36,
        range: 192,
        fireRate: 2.8,
        upgradeCost: 0,
        multiShot: 2,
        perkLabel: '2연발 동시 사격 해금',
      },
    ],
  },
  macrophage: {
    type: 'macrophage',
    name: '대식세포',
    role: '범위 효소 포격',
    shortDesc: '뭉친 세균에게 광역 효소 폭발',
    codexDesc: '큰 입으로 세균을 꿀꺽 삼키고 효소 방울을 팡! 터뜨려 주변의 세균 여러 마리에게 동시에 큰 피해를 줍니다.',
    tip: '구불구불한 꺾임 구간 안쪽에 두면 뭉쳐 지나가는 세균을 한 번에 정리해요.',
    buildCost: 95,
    hotkey: '2',
    primaryColor: '#fb923c',
    accentColor: '#ffedd5',
    darkColor: '#c2410c',
    levels: [
      {
        level: 1,
        damage: 34,
        range: 150,
        fireRate: 0.78,
        splashRadius: 68,
        upgradeCost: 95,
        perkLabel: '넓은 범위 효소 폭발',
      },
      {
        level: 2,
        damage: 54,
        range: 168,
        fireRate: 0.92,
        splashRadius: 84,
        upgradeCost: 150,
        perkLabel: '폭발 반경·위력 대폭 강화',
      },
      {
        level: 3,
        damage: 82,
        range: 185,
        fireRate: 1.05,
        splashRadius: 102,
        slowAmount: 0.25,
        slowDuration: 1.6,
        upgradeCost: 0,
        perkLabel: '착탄 지점 25% 점착 둔화',
      },
    ],
  },
  nk: {
    type: 'nk',
    name: 'NK세포',
    role: '관통 보스 저격',
    shortDesc: '강력한 광선으로 방어막과 보스 제압',
    codexDesc: '자연살해(Natural Killer) 세포답게 초장거리 퍼포린 광선으로 단단한 캡슐균의 방어와 거대 보스를 단숨에 꿰뚫습니다.',
    tip: '표적 우선순위를 "고체력"으로 바꾸면 보스와 캡슐균을 놓치지 않아요!',
    buildCost: 120,
    hotkey: '3',
    primaryColor: '#a78bfa',
    accentColor: '#ede9fe',
    darkColor: '#6d28d9',
    levels: [
      {
        level: 1,
        damage: 74,
        range: 235,
        fireRate: 0.62,
        armorPierce: 0.6,
        bossMultiplier: 1.25,
        critChance: 0.15,
        upgradeCost: 115,
        perkLabel: '방어 60% 관통 · 보스 +25%',
      },
      {
        level: 2,
        damage: 118,
        range: 265,
        fireRate: 0.72,
        armorPierce: 0.85,
        bossMultiplier: 1.4,
        critChance: 0.22,
        upgradeCost: 175,
        perkLabel: '방어 85% 관통 · 치명타 22%',
      },
      {
        level: 3,
        damage: 178,
        range: 295,
        fireRate: 0.85,
        armorPierce: 1.0,
        bossMultiplier: 1.6,
        critChance: 0.32,
        upgradeCost: 0,
        perkLabel: '방어 100% 무시 · 보스 +60%',
      },
    ],
  },
  bcell: {
    type: 'bcell',
    name: 'B세포',
    role: '항체 감속·증폭',
    shortDesc: 'Y자 항체로 느리게 하고 피해 증폭',
    codexDesc: '반짝이는 Y자 항체를 발사해 세균의 발을 묶고, 다른 면역세포에게 받는 피해를 높이는 취약 표식을 남깁니다.',
    tip: '화력 타워(호중구·NK세포) 앞쪽 길목에 두면 시너지가 두 배가 돼요.',
    buildCost: 85,
    hotkey: '4',
    primaryColor: '#34d399',
    accentColor: '#d1fae5',
    darkColor: '#047857',
    levels: [
      {
        level: 1,
        damage: 14,
        range: 170,
        fireRate: 1.2,
        slowAmount: 0.35,
        slowDuration: 2.3,
        vulnAmount: 0.2,
        vulnDuration: 2.6,
        multiShot: 1,
        upgradeCost: 85,
        perkLabel: '감속 35% · 받는 피해 +20%',
      },
      {
        level: 2,
        damage: 22,
        range: 190,
        fireRate: 1.38,
        slowAmount: 0.45,
        slowDuration: 2.8,
        vulnAmount: 0.32,
        vulnDuration: 3.1,
        multiShot: 2,
        upgradeCost: 135,
        perkLabel: '동시 2표적 · 감속 45%',
      },
      {
        level: 3,
        damage: 32,
        range: 215,
        fireRate: 1.55,
        slowAmount: 0.55,
        slowDuration: 3.3,
        vulnAmount: 0.45,
        vulnDuration: 3.6,
        multiShot: 3,
        upgradeCost: 0,
        perkLabel: '동시 3표적 · 받는 피해 +45%',
      },
    ],
  },
};

export const NORMAL_ENEMY_ORDER: EnemyType[] = [
  'coccus',
  'bacillus',
  'capsule',
  'slime',
  'spore',
];

export const BOSS_ENEMY_ORDER: EnemyType[] = [
  'boss_staph',
  'boss_pneumo',
  'boss_tb',
  'boss_ecoli',
  'boss_super',
];

export const ENEMIES: Record<EnemyType, EnemyConfig> = {
  coccus: {
    type: 'coccus',
    name: '말랑 구균',
    isBoss: false,
    codexTag: '일반',
    codexDesc: '동글동글 떼를 지어 몰려오는 가장 흔한 침입 세균이에요.',
    counterTip: '호중구나 대식세포로 가볍게 정리할 수 있어요.',
    baseHp: 58,
    baseSpeed: 64,
    armor: 0,
    reward: 11,
    scoreValue: 25,
    damageToHeart: 1,
    radius: 14,
    color: '#84cc16',
    accentColor: '#d9f99d',
    darkColor: '#4d7c0f',
  },
  bacillus: {
    type: 'bacillus',
    name: '쌩쌩 간균',
    isBoss: false,
    codexTag: '고속',
    codexDesc: '길쭉한 몸과 팔랑거리는 꼬리로 혈관을 쏜살같이 달리는 얄미운 세균이에요.',
    counterTip: 'B세포로 발을 묶어 속도를 늦추는 게 핵심이에요.',
    baseHp: 46,
    baseSpeed: 108,
    armor: 0,
    reward: 13,
    scoreValue: 35,
    damageToHeart: 1,
    radius: 13,
    color: '#facc15',
    accentColor: '#fef08a',
    darkColor: '#a16207',
  },
  capsule: {
    type: 'capsule',
    name: '단단 캡슐균',
    isBoss: false,
    codexTag: '장갑',
    codexDesc: '두꺼운 방패막을 쓰고 있어 일반 공격 피해를 38%나 줄여요.',
    counterTip: '방어를 뚫는 NK세포의 관통 광선에 매우 약해요.',
    baseHp: 170,
    baseSpeed: 44,
    armor: 0.38,
    reward: 20,
    scoreValue: 55,
    damageToHeart: 2,
    radius: 18,
    color: '#6366f1',
    accentColor: '#c7d2fe',
    darkColor: '#3730a3',
  },
  slime: {
    type: 'slime',
    name: '회복 점액균',
    isBoss: false,
    codexTag: '치유',
    codexDesc: '일정 간격마다 주변 세균들에게 초록 치유 방울을 뿌려 체력을 회복시켜요.',
    counterTip: '대식세포와 B세포 조합으로 회복하기 전에 빠르게 녹이세요.',
    baseHp: 130,
    baseSpeed: 54,
    armor: 0.1,
    reward: 22,
    scoreValue: 65,
    damageToHeart: 2,
    radius: 17,
    color: '#14b8a6',
    accentColor: '#99f6e4',
    darkColor: '#0f766e',
  },
  spore: {
    type: 'spore',
    name: '분열 포자균',
    isBoss: false,
    codexTag: '분열',
    codexDesc: '쓰러질 때 팡! 터지며 작은 말랑 구균 2마리로 갈라지는 까다로운 세균이에요.',
    counterTip: '대식세포의 광역 폭발로 분열된 구균까지 한꺼번에 처리해요.',
    baseHp: 112,
    baseSpeed: 58,
    armor: 0,
    reward: 19,
    scoreValue: 50,
    damageToHeart: 2,
    radius: 17,
    color: '#ec4899',
    accentColor: '#fbcfe8',
    darkColor: '#9d174d',
  },
  boss_staph: {
    type: 'boss_staph',
    name: '왕관 포도상구균',
    isBoss: true,
    codexTag: '스테이지 1 보스',
    codexDesc: '금빛 왕관을 쓴 거대 포도송이 세균! 주기적으로 작은 구균 3마리를 소환합니다.',
    counterTip: 'NK세포로 본체를 노리고 대식세포로 소환된 구균을 정리하세요.',
    baseHp: 1180,
    baseSpeed: 36,
    armor: 0.15,
    reward: 140,
    scoreValue: 400,
    damageToHeart: 5,
    radius: 30,
    color: '#eab308',
    accentColor: '#fef08a',
    darkColor: '#854d0e',
    bossPattern: 'summon',
    patternLabel: '소형 구균 소환',
  },
  boss_pneumo: {
    type: 'boss_pneumo',
    name: '점액 폐렴쌍구균',
    isBoss: true,
    codexTag: '스테이지 2 보스',
    codexDesc: '선글라스를 낀 쌍둥이 보스 세균. 체력이 절반 이하로 떨어지면 매섭게 가속합니다.',
    counterTip: 'B세포를 경로 전반에 고르게 배치해 가속 구간을 버텨내세요.',
    baseHp: 1650,
    baseSpeed: 38,
    armor: 0.2,
    reward: 170,
    scoreValue: 550,
    damageToHeart: 6,
    radius: 31,
    color: '#06b6d4',
    accentColor: '#a5f3fc',
    darkColor: '#155e75',
    bossPattern: 'haste',
    patternLabel: '체력 50% 이하 가속',
  },
  boss_tb: {
    type: 'boss_tb',
    name: '갑옷 결핵균',
    isBoss: true,
    codexTag: '스테이지 3 보스',
    codexDesc: '단단한 외피를 두른 노장 세균. 주기적으로 피해를 줄이는 보호막을 펼칩니다.',
    counterTip: 'Lv.2 이상 NK세포를 2기 이상 준비하면 보호막을 손쉽게 관통해요.',
    baseHp: 2250,
    baseSpeed: 34,
    armor: 0.32,
    reward: 200,
    scoreValue: 750,
    damageToHeart: 7,
    radius: 32,
    color: '#8b5cf6',
    accentColor: '#ddd6fe',
    darkColor: '#4c1d95',
    bossPattern: 'shield',
    patternLabel: '주기적 방어막 전개',
  },
  boss_ecoli: {
    type: 'boss_ecoli',
    name: '독소 대장균 킹',
    isBoss: true,
    codexTag: '스테이지 4 보스',
    codexDesc: '긴 편모를 흔들며 주변 세균의 체력을 채우는 회복 파동을 뿜어대는 대장균 왕입니다.',
    counterTip: '취약 표식을 거는 B세포와 고화력 포격으로 회복 속도를 압도하세요.',
    baseHp: 2800,
    baseSpeed: 37,
    armor: 0.25,
    reward: 240,
    scoreValue: 950,
    damageToHeart: 8,
    radius: 33,
    color: '#10b981',
    accentColor: '#a7f3d0',
    darkColor: '#065f46',
    bossPattern: 'heal',
    patternLabel: '주변 회복 파동',
  },
  boss_super: {
    type: 'boss_super',
    name: '슈퍼 내성균 오버로드',
    isBoss: true,
    codexTag: '최종 보스',
    codexDesc: '소환·방어막·가속 패턴을 모두 사용하는 대동맥의 최강 보스! 모든 면역세포의 협동이 필요합니다.',
    counterTip: 'Lv.3 B세포 + NK세포 집중 사격 + 대식세포 광역 방어 조합으로 승리하세요!',
    baseHp: 3750,
    baseSpeed: 36,
    armor: 0.34,
    reward: 320,
    scoreValue: 1500,
    damageToHeart: 10,
    radius: 36,
    color: '#f43f5e',
    accentColor: '#fecdd3',
    darkColor: '#881337',
    bossPattern: 'overload',
    patternLabel: '소환·방어막·가속 복합',
  },
};

export function sampleCatmullRomPath(controlPoints: Point[], segmentsPerSpan = 18): SampledPath {
  if (controlPoints.length < 2) {
    return { points: [...controlPoints], lengths: [0], totalLength: 0 };
  }

  const pts: Point[] = [];
  const n = controlPoints.length;

  for (let i = 0; i < n - 1; i++) {
    const p0 = controlPoints[Math.max(0, i - 1)];
    const p1 = controlPoints[i];
    const p2 = controlPoints[i + 1];
    const p3 = controlPoints[Math.min(n - 1, i + 2)];

    const steps = i === n - 2 ? segmentsPerSpan + 1 : segmentsPerSpan;
    for (let s = 0; s < steps; s++) {
      const t = s / segmentsPerSpan;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      pts.push({ x, y });
    }
  }

  const lengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    total += Math.hypot(dx, dy);
    lengths.push(total);
  }

  return { points: pts, lengths, totalLength: total };
}

export function getPointAtDistance(path: SampledPath, distance: number): { x: number; y: number; angle: number } {
  const { points, lengths, totalLength } = path;
  if (points.length === 0) return { x: 0, y: 0, angle: 0 };
  if (distance <= 0) {
    const dx = points[1].x - points[0].x;
    const dy = points[1].y - points[0].y;
    return { x: points[0].x, y: points[0].y, angle: Math.atan2(dy, dx) };
  }
  if (distance >= totalLength) {
    const last = points.length - 1;
    const dx = points[last].x - points[last - 1].x;
    const dy = points[last].y - points[last - 1].y;
    return { x: points[last].x, y: points[last].y, angle: Math.atan2(dy, dx) };
  }

  let lo = 0;
  let hi = lengths.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] <= distance) lo = mid;
    else hi = mid;
  }

  const segLen = Math.max(0.0001, lengths[hi] - lengths[lo]);
  const frac = (distance - lengths[lo]) / segLen;
  const x = points[lo].x + (points[hi].x - points[lo].x) * frac;
  const y = points[lo].y + (points[hi].y - points[lo].y) * frac;
  const angle = Math.atan2(points[hi].y - points[lo].y, points[hi].x - points[lo].x);
  return { x, y, angle };
}

export function getTowerSellValue(invested: number): number {
  return Math.floor(invested * SELL_REFUND_RATIO);
}

export function getWavePreviewLabel(groups: { enemy: EnemyType; count: number }[]): string {
  const totals = new Map<EnemyType, number>();
  for (const g of groups) {
    totals.set(g.enemy, (totals.get(g.enemy) ?? 0) + g.count);
  }
  return Array.from(totals.entries())
    .map(([type, count]) => `${ENEMIES[type].name} ${count}`)
    .join(' · ');
}
