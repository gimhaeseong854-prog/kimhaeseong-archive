import type {
  EnemyConfig,
  EnemyType,
  Point,
  SampledPath,
  TargetPriority,
  TowerConfig,
  TowerType,
  WaveDef,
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

export const TOWER_ORDER: TowerType[] = [
  'neutrophil',
  'macrophage',
  'nk',
  'bcell',
  'dendritic',
  'tcell',
  'eosinophil',
];

export const TOWERS: Record<TowerType, TowerConfig> = {
  neutrophil: {
    type: 'neutrophil',
    name: '호중구',
    role: '속사 올라운더',
    shortDesc: '빠른 연사로 세균을 톡톡 처치',
    codexDesc: '혈액 속을 가장 먼저 달려가는 든든한 기본 면역세포예요. 업그레이드하면 스파크탄과 황금 2연발 충격파 캐논으로 진화합니다.',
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
        perkLabel: '안정적인 버블 단발 사격',
      },
      {
        level: 2,
        damage: 26,
        range: 174,
        fireRate: 2.35,
        upgradeCost: 115,
        perkLabel: '스파크탄 & 발사 섬광 링',
      },
      {
        level: 3,
        damage: 38,
        range: 194,
        fireRate: 2.8,
        upgradeCost: 0,
        multiShot: 2,
        splashRadius: 28,
        perkLabel: '황금 2연발 & 미니 충격파',
      },
    ],
  },
  macrophage: {
    type: 'macrophage',
    name: '대식세포',
    role: '범위 효소 포격',
    shortDesc: '뭉친 세균에게 광역 효소 폭발',
    codexDesc: '큰 입으로 효소 방울을 팡! 터뜨려 광역 피해를 줍니다. 진화할수록 산성 웅덩이와 지속 부식 피해, 점착 둔화가 추가돼요.',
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
        damage: 55,
        range: 168,
        fireRate: 0.92,
        splashRadius: 86,
        dotDps: 10,
        dotDuration: 2.5,
        upgradeCost: 150,
        perkLabel: '산성 웅덩이 & 부식 지속피해',
      },
      {
        level: 3,
        damage: 84,
        range: 186,
        fireRate: 1.06,
        splashRadius: 106,
        slowAmount: 0.28,
        slowDuration: 1.8,
        dotDps: 20,
        dotDuration: 3.2,
        upgradeCost: 0,
        perkLabel: '메테오 효소 & 점착 둔화·강산성',
      },
    ],
  },
  nk: {
    type: 'nk',
    name: 'NK세포',
    role: '관통 보스 저격',
    shortDesc: '강력한 광선으로 방어막과 보스 제압',
    codexDesc: '초장거리 퍼포린 광선으로 단단한 방어와 보스를 꿰뚫습니다. 최고 레벨에서는 황금 슈퍼 노바 빔과 주변 스파크 연쇄가 터져요.',
    tip: '표적 우선순위를 "고체력"으로 바꾸면 철갑 아메바와 보스를 놓치지 않아요!',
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
        damage: 120,
        range: 265,
        fireRate: 0.72,
        armorPierce: 0.85,
        bossMultiplier: 1.42,
        critChance: 0.24,
        upgradeCost: 175,
        perkLabel: '이중 퍼포린 광선 · 치명타 24%',
      },
      {
        level: 3,
        damage: 185,
        range: 298,
        fireRate: 0.86,
        armorPierce: 1.0,
        bossMultiplier: 1.65,
        critChance: 0.34,
        splashRadius: 54,
        upgradeCost: 0,
        perkLabel: '황금 노바 빔 · 치명타 주변 폭발',
      },
    ],
  },
  bcell: {
    type: 'bcell',
    name: 'B세포',
    role: '항체 감속·증폭',
    shortDesc: 'Y자 항체로 느리게 하고 피해 증폭',
    codexDesc: '반짝이는 Y자 항체를 발사해 세균의 발을 묶고 취약 표식을 남깁니다. Lv.3에서는 프리즘 3갈래 항체가 주변에 서리 파동을 퍼뜨려요.',
    tip: '화력 타워 앞쪽 길목에 두면 시너지가 두 배가 돼요.',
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
        range: 192,
        fireRate: 1.38,
        slowAmount: 0.45,
        slowDuration: 2.8,
        vulnAmount: 0.32,
        vulnDuration: 3.1,
        multiShot: 2,
        upgradeCost: 135,
        perkLabel: '쌍둥이 항체 · 감속 서리 고리',
      },
      {
        level: 3,
        damage: 34,
        range: 215,
        fireRate: 1.56,
        slowAmount: 0.56,
        slowDuration: 3.4,
        vulnAmount: 0.46,
        vulnDuration: 3.7,
        multiShot: 3,
        splashRadius: 56,
        upgradeCost: 0,
        perkLabel: '3갈래 프리즘 · 범위 감속 전이',
      },
    ],
  },
  dendritic: {
    type: 'dendritic',
    name: '수지상세포',
    role: '연쇄 번개·기절',
    shortDesc: '전격 펄스가 주변 세균으로 튕김',
    codexDesc: '긴 돌기에서 찌릿한 신경 신호를 방출해 여러 세균에게 연쇄 번개를 꽂고 잠시 기절시킵니다. 다수의 잡균·고속 몹에 최고예요.',
    tip: '직선 구간에 두면 번개가 줄지어 달리는 세균을 쭉 꿰뚫어 감전시켜요!',
    buildCost: 110,
    hotkey: '5',
    primaryColor: '#06b6d4',
    accentColor: '#cffafe',
    darkColor: '#0e7490',
    levels: [
      {
        level: 1,
        damage: 22,
        range: 165,
        fireRate: 1.05,
        chainCount: 2,
        stunDuration: 0.25,
        upgradeCost: 105,
        perkLabel: '2체 연쇄 번개 · 짧은 경직',
      },
      {
        level: 2,
        damage: 35,
        range: 185,
        fireRate: 1.18,
        chainCount: 4,
        stunDuration: 0.38,
        upgradeCost: 160,
        perkLabel: '4체 아크 번개 · 기절 시간 강화',
      },
      {
        level: 3,
        damage: 54,
        range: 208,
        fireRate: 1.32,
        chainCount: 6,
        stunDuration: 0.55,
        upgradeCost: 0,
        perkLabel: '6체 폭풍 전격 · 스파크 파동',
      },
    ],
  },
  tcell: {
    type: 'tcell',
    name: 'T세포',
    role: '부메랑·공속 버프',
    shortDesc: '회전 칼날 + 주변 세포 공속 강화',
    codexDesc: '사이토카인 회전 칼날을 날려 화상을 입히고, 주변 아군 면역세포의 공격 속도를 높이는 든든한 지휘관 세포입니다.',
    tip: '호중구·NK세포·호산구가 많이 모인 중심 슬롯에 배치하면 팀 전체 화력이 폭증해요!',
    buildCost: 105,
    hotkey: '6',
    primaryColor: '#fb7185',
    accentColor: '#ffe4e6',
    darkColor: '#be123c',
    levels: [
      {
        level: 1,
        damage: 28,
        range: 160,
        fireRate: 1.15,
        auraBuffRadius: 155,
        auraBuffRate: 0.16,
        upgradeCost: 100,
        perkLabel: '회전 칼날 · 주변 공속 +16%',
      },
      {
        level: 2,
        damage: 44,
        range: 178,
        fireRate: 1.32,
        dotDps: 14,
        dotDuration: 2.6,
        auraBuffRadius: 175,
        auraBuffRate: 0.24,
        upgradeCost: 155,
        perkLabel: '불꽃 칼날 화상 · 공속 +24%',
      },
      {
        level: 3,
        damage: 68,
        range: 196,
        fireRate: 1.5,
        multiShot: 2,
        dotDps: 24,
        dotDuration: 3.2,
        auraBuffRadius: 205,
        auraBuffRate: 0.34,
        upgradeCost: 0,
        perkLabel: '쌍둥이 무지개 칼날 · 공속 +34%',
      },
    ],
  },
  eosinophil: {
    type: 'eosinophil',
    name: '호산구',
    role: '독성 과립·파쇄',
    shortDesc: '다중 과립으로 방어력을 녹이고 중독',
    codexDesc: '기생충과 대형 세균에 강한 핑크빛 면역세포! 다중 독성 과립을 뿌려 방어력을 부수고 지속적인 중독 피해를 입힙니다.',
    tip: '거품 진균·철갑 아메바·갑옷 보스 상대로 NK세포와 환상의 궁합이에요.',
    buildCost: 100,
    hotkey: '7',
    primaryColor: '#e879f9',
    accentColor: '#fae8ff',
    darkColor: '#a21caf',
    levels: [
      {
        level: 1,
        damage: 14,
        range: 162,
        fireRate: 1.15,
        multiShot: 2,
        dotDps: 8,
        dotDuration: 2.8,
        armorShred: 0.15,
        armorShredDuration: 3.0,
        upgradeCost: 95,
        perkLabel: '2발 독성 과립 · 방어 -15%',
      },
      {
        level: 2,
        damage: 22,
        range: 180,
        fireRate: 1.28,
        multiShot: 3,
        dotDps: 15,
        dotDuration: 3.4,
        armorShred: 0.25,
        armorShredDuration: 3.8,
        upgradeCost: 145,
        perkLabel: '3발 폭발 과립 · 방어 -25%',
      },
      {
        level: 3,
        damage: 32,
        range: 198,
        fireRate: 1.44,
        multiShot: 4,
        splashRadius: 42,
        dotDps: 26,
        dotDuration: 4.0,
        armorShred: 0.35,
        armorShredDuration: 4.5,
        upgradeCost: 0,
        perkLabel: '4발 과립 소나기 · 광역 중독·파쇄',
      },
    ],
  },
};

export const NORMAL_ENEMY_ORDER: EnemyType[] = [
  'coccus',
  'bacillus',
  'virus',
  'capsule',
  'slime',
  'spore',
  'mycoplasma',
  'fungus',
  'toxin',
  'amoeba',
];

export const BOSS_ENEMY_ORDER: EnemyType[] = [
  'boss_staph',
  'boss_pneumo',
  'boss_tb',
  'boss_ecoli',
  'boss_super',
  'boss_omega',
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
    codexDesc: '길쭉한 몸과 팔랑거리는 꼬리로 혈관을 쏜살같이 달리는 세균이에요.',
    counterTip: 'B세포나 수지상세포로 발을 묶어 속도를 늦추세요.',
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
  virus: {
    type: 'virus',
    name: '가시 바이러스',
    isBoss: false,
    codexTag: '초고속',
    codexDesc: '아주 작고 민첩하게 지그재그로 빠져나가는 가시 달린 침입자예요.',
    counterTip: '연쇄 번개(수지상세포)와 속사 호중구 조합이 효과적이에요.',
    baseHp: 38,
    baseSpeed: 128,
    armor: 0.05,
    reward: 14,
    scoreValue: 40,
    damageToHeart: 1,
    radius: 11,
    color: '#fb7185',
    accentColor: '#fecdd3',
    darkColor: '#be123c',
  },
  capsule: {
    type: 'capsule',
    name: '단단 캡슐균',
    isBoss: false,
    codexTag: '장갑',
    codexDesc: '두꺼운 방패막을 쓰고 있어 일반 공격 피해를 38%나 줄여요.',
    counterTip: 'NK세포의 관통 광선이나 호산구의 방어 파쇄에 약해요.',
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
    codexDesc: '일정 간격마다 주변 세균들에게 치유 방울을 뿌려 체력을 회복시켜요.',
    counterTip: '대식세포와 T세포 화력으로 회복하기 전에 빠르게 녹이세요.',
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
    counterTip: '대식세포나 수지상세포 연쇄 공격으로 한꺼번에 처리해요.',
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
  mycoplasma: {
    type: 'mycoplasma',
    name: '유령 마이코플라즈마',
    isBoss: false,
    codexTag: '감속저항',
    codexDesc: '세포벽이 없어 흐물흐물 떠다니며 감속 효과를 65%나 무시해요.',
    counterTip: '감속 대신 NK세포나 T세포의 순수 화력·화상으로 제압하세요!',
    baseHp: 122,
    baseSpeed: 82,
    armor: 0.1,
    slowResist: 0.65,
    reward: 23,
    scoreValue: 72,
    damageToHeart: 2,
    radius: 15,
    color: '#a855f7',
    accentColor: '#f3e8ff',
    darkColor: '#6b21a8',
  },
  fungus: {
    type: 'fungus',
    name: '거품 진균',
    isBoss: false,
    codexTag: '보호막',
    codexDesc: '체력이 튼튼하고, 쓰러질 때 주변 동료 세균들에게 보호막 거품을 씌워줘요.',
    counterTip: '호산구로 방어력을 깎거나 NK세포로 단번에 터뜨리세요.',
    baseHp: 260,
    baseSpeed: 40,
    armor: 0.22,
    reward: 28,
    scoreValue: 85,
    damageToHeart: 3,
    radius: 20,
    color: '#d97706',
    accentColor: '#fde68a',
    darkColor: '#78350f',
  },
  toxin: {
    type: 'toxin',
    name: '톡톡 독소구균',
    isBoss: false,
    codexTag: '광폭',
    codexDesc: '체력이 60% 이하로 떨어지면 화가 나 눈이 번쩍이며 이동속도가 빨라져요.',
    counterTip: 'B세포 취약 + 수지상세포 기절 조합으로 질주를 막아보세요.',
    baseHp: 165,
    baseSpeed: 62,
    armor: 0.12,
    reward: 24,
    scoreValue: 75,
    damageToHeart: 2,
    radius: 16,
    color: '#ef4444',
    accentColor: '#fecaca',
    darkColor: '#991b1b',
  },
  amoeba: {
    type: 'amoeba',
    name: '철갑 아메바',
    isBoss: false,
    codexTag: '재생·중장갑',
    codexDesc: '거대한 덩치와 두꺼운 막, 그리고 초당 2.2%씩 체력을 회복하는 강적 몹이에요.',
    counterTip: '호산구 독 중첩 + NK세포 집중 사격이 필수예요.',
    baseHp: 440,
    baseSpeed: 33,
    armor: 0.42,
    regenPerSec: 0.022,
    reward: 42,
    scoreValue: 130,
    damageToHeart: 4,
    radius: 24,
    color: '#0284c7',
    accentColor: '#bae6fd',
    darkColor: '#0c4a6e',
  },
  boss_staph: {
    type: 'boss_staph',
    name: '왕관 포도상구균',
    isBoss: true,
    codexTag: '스테이지 1 보스',
    codexDesc: '금빛 왕관을 쓴 거대 포도송이 세균! 주기적으로 작은 구균 3마리를 소환합니다.',
    counterTip: 'NK세포로 본체를 노리고 대식세포·수지상세포로 졸개를 정리하세요.',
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
    counterTip: 'B세포와 수지상세포를 경로 전반에 배치해 가속 구간을 버텨내세요.',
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
    counterTip: 'Lv.2 이상 NK세포와 호산구를 조합하면 보호막과 장갑을 손쉽게 뚫어요.',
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
    counterTip: '취약 표식 + 화상/중독 지속 피해로 회복 속도를 압도하세요.',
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
    codexTag: '스테이지 5 보스',
    codexDesc: '소환·방어막·가속 패턴을 모두 사용하는 대동맥의 최강 보스! 모든 면역세포의 협동이 필요합니다.',
    counterTip: 'T세포 공속 오라 + Lv.3 NK·호산구·B세포 조합으로 집중 공략하세요!',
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
  boss_omega: {
    type: 'boss_omega',
    name: '오메가 팬데믹 코어',
    isBoss: true,
    codexTag: '레이드 최종 보스',
    codexDesc: '모든 변이 능력을 흡수한 전설의 거대 코어 세균! 소환, 회복, 방어막, 자가 재생을 모두 구사합니다.',
    counterTip: '모든 세포를 Lv.3으로 진화시키고 T세포 버프를 중첩해 총력전을 펼치세요!',
    baseHp: 6400,
    baseSpeed: 32,
    armor: 0.38,
    regenPerSec: 0.008,
    slowResist: 0.35,
    reward: 500,
    scoreValue: 3000,
    damageToHeart: 15,
    radius: 40,
    color: '#312e81',
    accentColor: '#c4b5fd',
    darkColor: '#1e1b4b',
    bossPattern: 'omega',
    patternLabel: '전 패턴 복합 · 자가 재생',
  },
};

export const RAID_WAVES: WaveDef[] = [
  {
    isBossWave: true,
    bonusAtp: 150,
    groups: [
      { enemy: 'boss_staph', count: 1, interval: 2.0 },
      { enemy: 'virus', count: 6, interval: 0.7, startDelay: 2.2 },
    ],
  },
  {
    isBossWave: true,
    bonusAtp: 180,
    groups: [
      { enemy: 'boss_pneumo', count: 1, interval: 2.0 },
      { enemy: 'mycoplasma', count: 5, interval: 0.9, startDelay: 2.5 },
      { enemy: 'toxin', count: 4, interval: 1.1, startDelay: 5.0 },
    ],
  },
  {
    isBossWave: true,
    bonusAtp: 220,
    groups: [
      { enemy: 'boss_tb', count: 1, interval: 2.0 },
      { enemy: 'fungus', count: 3, interval: 1.8, startDelay: 2.2 },
      { enemy: 'amoeba', count: 2, interval: 2.6, startDelay: 5.5 },
    ],
  },
  {
    isBossWave: true,
    bonusAtp: 260,
    groups: [
      { enemy: 'boss_ecoli', count: 1, interval: 2.0 },
      { enemy: 'slime', count: 4, interval: 1.3, startDelay: 2.5 },
      { enemy: 'spore', count: 5, interval: 1.2, startDelay: 5.5 },
    ],
  },
  {
    isBossWave: true,
    bonusAtp: 300,
    groups: [
      { enemy: 'boss_super', count: 1, interval: 2.0 },
      { enemy: 'amoeba', count: 2, interval: 2.4, startDelay: 2.0 },
      { enemy: 'virus', count: 10, interval: 0.45, startDelay: 6.0 },
    ],
  },
  {
    isBossWave: true,
    bonusAtp: 0,
    groups: [
      { enemy: 'boss_staph', count: 1, interval: 2.0 },
      { enemy: 'boss_omega', count: 1, interval: 2.0, startDelay: 3.5 },
      { enemy: 'fungus', count: 4, interval: 1.6, startDelay: 6.0 },
      { enemy: 'toxin', count: 6, interval: 0.85, startDelay: 9.0 },
    ],
  },
];

export function generateEndlessWave(waveNumber: number): WaveDef {
  const isBossWave = waveNumber % 5 === 0;
  const groups: WaveDef['groups'] = [];
  const baseBonus = 40 + Math.min(180, waveNumber * 8);

  if (isBossWave) {
    const bossIdx = (Math.floor(waveNumber / 5) - 1) % BOSS_ENEMY_ORDER.length;
    const bossType = BOSS_ENEMY_ORDER[bossIdx];
    const bossCount = waveNumber >= 20 ? 2 : 1;
    groups.push({ enemy: bossType, count: bossCount, interval: 4.5 });
    groups.push({
      enemy: waveNumber >= 10 ? 'amoeba' : 'capsule',
      count: Math.min(8, 2 + Math.floor(waveNumber / 5)),
      interval: 1.4,
      startDelay: 2.5,
    });
    groups.push({
      enemy: waveNumber >= 15 ? 'mycoplasma' : 'virus',
      count: Math.min(16, 4 + waveNumber),
      interval: 0.55,
      startDelay: 4.5,
    });
    return { isBossWave: true, bonusAtp: baseBonus + 70, groups };
  }

  const pool: EnemyType[] = ['coccus', 'bacillus'];
  if (waveNumber >= 2) pool.push('virus');
  if (waveNumber >= 3) pool.push('capsule');
  if (waveNumber >= 4) pool.push('spore');
  if (waveNumber >= 5) pool.push('slime');
  if (waveNumber >= 6) pool.push('toxin');
  if (waveNumber >= 7) pool.push('mycoplasma');
  if (waveNumber >= 8) pool.push('fungus');
  if (waveNumber >= 11) pool.push('amoeba');

  const pick1 = pool[(waveNumber * 3) % pool.length];
  const pick2 = pool[(waveNumber * 5 + 1) % pool.length];
  const pick3 = pool[(waveNumber * 7 + 2) % pool.length];

  const count1 = Math.min(24, 6 + Math.floor(waveNumber * 1.1));
  const interval1 = Math.max(0.28, 0.92 - waveNumber * 0.03);
  groups.push({ enemy: pick1, count: count1, interval: interval1 });

  if (waveNumber >= 2) {
    groups.push({
      enemy: pick2,
      count: Math.min(16, 4 + Math.floor(waveNumber * 0.75)),
      interval: Math.max(0.35, 1.05 - waveNumber * 0.025),
      startDelay: 1.8,
    });
  }

  if (waveNumber >= 4) {
    groups.push({
      enemy: pick3,
      count: Math.min(12, 2 + Math.floor(waveNumber * 0.5)),
      interval: Math.max(0.45, 1.3 - waveNumber * 0.02),
      startDelay: 3.4,
    });
  }

  return { bonusAtp: baseBonus, groups };
}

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
