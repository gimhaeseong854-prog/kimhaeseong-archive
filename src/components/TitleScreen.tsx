import { useMemo, useState } from 'react';
import {
  BookOpen,
  Flame,
  Infinity as InfinityIcon,
  Lock,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sampleCatmullRomPath, WORLD_HEIGHT, WORLD_WIDTH } from '../game/data';
import { getTotalStars, isStageUnlocked } from '../game/storage';
import { STAGES } from '../game/stages';
import type { GameMode, SaveData, StageConfig } from '../game/types';

const HERO_IMAGE = '/src/assets/images/cell_guardians_hero_1798007355582.jpg';

interface TitleScreenProps {
  saveData: SaveData;
  onStartGame: (stageId: number, mode: GameMode) => void;
  onOpenCodex: () => void;
  onToggleMute: () => void;
  onResetSave: () => void;
}

function StageMiniMap({ stage }: { stage: StageConfig }) {
  const pathD = useMemo(() => {
    const sampled = sampleCatmullRomPath(stage.controlPoints, 8);
    return sampled.points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [stage]);

  return (
    <svg
      viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      className="h-24 w-full rounded-xl border-2 border-[#3b2632]/20"
      style={{ backgroundColor: stage.theme.bg }}
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke="#3b2632"
        strokeWidth={stage.vesselWidth + 24}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathD}
        fill="none"
        stroke={stage.theme.vesselOuter}
        strokeWidth={stage.vesselWidth + 10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathD}
        fill="none"
        stroke={stage.theme.vesselInner}
        strokeWidth={stage.vesselWidth - 4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TitleScreen({
  saveData,
  onStartGame,
  onOpenCodex,
  onToggleMute,
  onResetSave,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const totalStars = getTotalStars(saveData);

  const recommendedStage = useMemo(() => {
    for (let id = 1; id <= 5; id++) {
      if (isStageUnlocked(saveData, id) && !saveData.stages[id]?.cleared) {
        return id;
      }
    }
    return 1;
  }, [saveData]);

  return (
    <div className="min-h-screen bg-[#fff3ec] text-[#3b2632]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <div className="font-display whitespace-nowrap shrink-0 text-2xl text-[#3b2632]">
          세포 가디언즈
        </div>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-[#6e4f60] sm:flex">
          <a href="#challenges" className="whitespace-nowrap shrink-0 hover:text-[#3b2632]">
            챌린지
          </a>
          <a href="#stages" className="whitespace-nowrap shrink-0 hover:text-[#3b2632]">
            스테이지
          </a>
          <button
            type="button"
            onClick={onOpenCodex}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#3b2632]"
          >
            도감
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={saveData.muted ? '소리 켜기' : '소리 끄기'}
            className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
          >
            {saveData.muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={onOpenCodex}
            className="cartoon-btn flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#e0f2fe] px-3.5 text-sm font-bold text-[#0369a1]"
          >
            <BookOpen className="h-4 w-4" />
            도감
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-12">
        {/* Hero Split */}
        <section className="cartoon-panel overflow-hidden rounded-[2rem] bg-[#fffdfb]">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center p-7 lg:col-span-5 lg:p-9">
              <p className="text-sm font-bold text-[#e11d48]">
                면역세포 7종 · 세균·보스 16종 · 무한·레이드
              </p>
              <h1
                className="font-display mt-2 text-4xl leading-tight text-[#3b2632] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                몸속을 지키는
                <br />
                귀여운 세포 군단
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6e4f60] sm:text-base">
                호중구부터 수지상세포·T세포·호산구까지! 업그레이드할수록 화려해지는
                공격 이펙트와 특수 효과로 스테이지·무한 모드·보스 레이드에 도전하세요.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartGame(recommendedStage, 'stage')}
                  className="cartoon-btn flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-2xl bg-[#f43f5e] px-6 py-3.5 text-base font-bold text-white"
                >
                  <Play className="h-5 w-5 fill-white" />
                  스테이지 {recommendedStage} 시작
                </button>
                <button
                  type="button"
                  onClick={onOpenCodex}
                  className="cartoon-btn flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-2xl bg-[#fef3c7] px-5 py-3.5 text-sm font-bold text-[#92400e]"
                >
                  세포·세균 도감
                </button>
              </div>
            </div>

            <div className="relative min-h-[240px] overflow-hidden border-t-[2.5px] border-[#3b2632] bg-[#fceae8] lg:col-span-7 lg:border-l-[2.5px] lg:border-t-0">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="귀여운 면역세포들이 구불구불한 혈관 속에서 세균을 막아내는 일러스트"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-[#fceae8] via-[#ffd6de] to-[#e0f2fe] p-8 text-center">
                  <div className="font-display text-3xl text-[#3b2632]">세포 가디언즈</div>
                  <p className="mt-2 text-sm text-[#6e4f60]">면역세포와 세균의 혈관 전투</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Browser Saved Stats Strip */}
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="cartoon-panel-sm rounded-2xl px-4 py-3.5">
            <div className="text-xs font-semibold text-[#6e4f60]">최고 점수</div>
            <div className="font-display mt-0.5 tabular-nums text-2xl text-[#b45309]">
              {saveData.highScore.toLocaleString()}
            </div>
          </div>
          <div className="cartoon-panel-sm rounded-2xl px-4 py-3.5">
            <div className="text-xs font-semibold text-[#6e4f60]">스테이지 별점</div>
            <div className="font-display mt-0.5 tabular-nums text-2xl text-[#3b2632]">
              {totalStars} / 15
            </div>
          </div>
          <div className="cartoon-panel-sm rounded-2xl px-4 py-3.5">
            <div className="text-xs font-semibold text-[#6e4f60]">누적 처치 세균</div>
            <div className="font-display mt-0.5 tabular-nums text-2xl text-[#059669]">
              {saveData.totalDefeated.toLocaleString()}
            </div>
          </div>
          <div className="cartoon-panel-sm flex items-center justify-between rounded-2xl px-4 py-3.5">
            <div>
              <div className="text-xs font-semibold text-[#6e4f60]">기록 저장</div>
              <div className="mt-0.5 text-sm font-bold text-[#3b2632]">브라우저 자동 저장</div>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                  }}
                  className="cursor-pointer whitespace-nowrap rounded-lg bg-[#e11d48] px-2.5 py-1 text-xs font-bold text-white"
                >
                  확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer whitespace-nowrap rounded-lg bg-[#f3e8e2] px-2 py-1 text-xs font-bold text-[#3b2632]"
                >
                  취소
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                aria-label="기록 초기화"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-2 border-[#3b2632]/20 bg-white text-[#6e4f60] hover:bg-[#fff1f2] hover:text-[#e11d48]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>

        {/* Challenge Modes: Endless & Boss Raid */}
        <section id="challenges" className="mt-8">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl text-[#3b2632]">챌린지 모드</h2>
            <p className="text-xs font-semibold text-[#6e4f60]">
              언제든 바로 도전할 수 있는 특별 전투 모드
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Endless Mode */}
            <button
              type="button"
              onClick={() => onStartGame(3, 'endless')}
              className="cartoon-panel flex cursor-pointer items-center justify-between gap-4 rounded-3xl bg-[#eef8fb] p-5 text-left transition-transform hover:-translate-y-1"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#3b2632] bg-[#0ea5e9] text-white">
                  <InfinityIcon className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="font-display text-2xl text-[#3b2632]">무한 모드</h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    끝없이 몰려오는 세균 웨이브! 5웨이브마다 거대 보스가 등장합니다.
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#0369a1] tabular-nums">
                    최고 {saveData.endlessBestWave || 0}웨이브 · 최고 점수{' '}
                    {saveData.endlessBestScore.toLocaleString()}
                  </p>
                </div>
              </div>
              <span className="font-display hidden shrink-0 rounded-xl border-2 border-[#3b2632] bg-white px-4 py-2 text-sm text-[#0369a1] sm:inline">
                도전하기
              </span>
            </button>

            {/* Boss Raid Mode */}
            <button
              type="button"
              onClick={() => onStartGame(5, 'raid')}
              className="cartoon-panel flex cursor-pointer items-center justify-between gap-4 rounded-3xl bg-[#fdf0f3] p-5 text-left transition-transform hover:-translate-y-1"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#3b2632] bg-[#be123c] text-white">
                  <Flame className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-2xl text-[#3b2632]">보스 레이드</h3>
                    {saveData.raidCleared && (
                      <span className="text-xs font-bold text-[#059669]">클리어 완료</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#475569]">
                    시작 540 ATP! 6연속 보스 러시 끝에 ‘오메가 팬데믹 코어’가 기다립니다.
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#be123c] tabular-nums">
                    최고 {saveData.raidBestWave || 0}/6라운드 · 최고 점수{' '}
                    {saveData.raidBestScore.toLocaleString()}
                  </p>
                </div>
              </div>
              <span className="font-display hidden shrink-0 rounded-xl border-2 border-[#3b2632] bg-white px-4 py-2 text-sm text-[#be123c] sm:inline">
                도전하기
              </span>
            </button>
          </div>
        </section>

        {/* Stage Selector Grid */}
        <section id="stages" className="mt-8">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl text-[#3b2632]">혈관 스테이지 선택</h2>
            <p className="text-xs font-semibold text-[#6e4f60]">
              이전 스테이지를 클리어하면 다음 혈관이 열립니다
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((stage) => {
              const unlocked = isStageUnlocked(saveData, stage.id);
              const rec = saveData.stages[stage.id];
              return (
                <button
                  key={stage.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onStartGame(stage.id, 'stage')}
                  className={`cartoon-panel-sm flex flex-col rounded-2xl p-3.5 text-left transition-transform ${
                    unlocked
                      ? 'cursor-pointer hover:-translate-y-1 hover:bg-[#fffaf4]'
                      : 'cursor-not-allowed opacity-65'
                  }`}
                >
                  <div className="relative">
                    <StageMiniMap stage={stage} />
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-[#3b2632]/40">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#3b2632] bg-white">
                          <Lock className="h-5 w-5 text-[#3b2632]" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#e11d48]">
                      스테이지 {stage.id}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`별점 ${rec?.stars ?? 0}점`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= (rec?.stars ?? 0)
                              ? 'fill-[#fbbf24] text-[#3b2632]'
                              : 'fill-[#f3e8e2] text-[#3b2632]/30'
                          }`}
                          strokeWidth={2}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="font-display mt-1 text-lg text-[#3b2632]">{stage.name}</h3>
                  <p className="text-xs text-[#6e4f60]">
                    {stage.waves.length}웨이브 · 보스: {stage.bossName}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-[#3b2632]/10 pt-2.5 text-xs tabular-nums">
                    <span className="font-semibold text-[#6e4f60]">
                      최고 {rec?.bestScore ? rec.bestScore.toLocaleString() : '-'}
                    </span>
                    <span className="font-bold text-[#b45309]">
                      난이도 {'★'.repeat(stage.difficulty)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
