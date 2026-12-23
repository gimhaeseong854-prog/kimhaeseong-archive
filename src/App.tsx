import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Coins,
  FastForward,
  Heart,
  Home,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { CodexModal } from './components/CodexModal';
import { EntityCanvas } from './components/EntityCanvas';
import { ResultModal } from './components/ResultModal';
import { TitleScreen } from './components/TitleScreen';
import { PRIORITY_OPTIONS, TOWERS, TOWER_ORDER } from './game/data';
import { GameEngine } from './game/engine';
import { soundEngine } from './game/sound';
import { getStageById, STAGES } from './game/stages';
import {
  loadSaveData,
  persistSaveData,
  recordGameOutcome,
  resetSaveData,
} from './game/storage';
import type { HudSnapshot, SaveData, TowerType } from './game/types';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => {
    const loaded = loadSaveData();
    soundEngine.setMuted(loaded.muted);
    return loaded;
  });
  const [view, setView] = useState<'title' | 'game'>('title');
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [codexOpen, setCodexOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const saveRef = useRef<SaveData>(saveData);
  const wasPausedBeforeCodexRef = useRef<boolean>(false);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  // Mount/destroy GameEngine when entering/leaving game view
  useEffect(() => {
    if (view !== 'game' || !canvasRef.current) return;

    const engine = new GameEngine(
      canvasRef.current,
      activeStageId,
      saveRef.current.autoWave,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onOutcome: (outcome) => {
          const { next, isNewRecord } = recordGameOutcome(saveRef.current, {
            stageId: outcome.stageId,
            score: outcome.score,
            waveReached: outcome.waveReached,
            defeated: outcome.defeated,
            cleared: outcome.phase === 'VICTORY',
            stars: outcome.stars,
          });
          setSaveData(next);
          engine.setNewRecordFlag(isNewRecord, outcome.stars);
        },
      }
    );
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [view, activeStageId]);

  const handleToggleMute = useCallback(() => {
    setSaveData((prev) => {
      const next = { ...prev, muted: !prev.muted };
      soundEngine.setMuted(next.muted);
      if (!next.muted) soundEngine.unlock();
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleAutoWave = useCallback(() => {
    setSaveData((prev) => {
      const next = { ...prev, autoWave: !prev.autoWave };
      persistSaveData(next);
      engineRef.current?.setAutoWave(next.autoWave);
      return next;
    });
  }, []);

  const handleStartStage = useCallback((stageId: number) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setActiveStageId(stageId);
    setView('game');
  }, []);

  const handleGoTitle = useCallback(() => {
    soundEngine.playClick();
    setCodexOpen(false);
    setHud(null);
    setView('title');
  }, []);

  const handleRetry = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    engineRef.current?.resetStage(activeStageId);
  }, [activeStageId]);

  const handleNextStage = useCallback(() => {
    if (activeStageId < STAGES.length) {
      soundEngine.unlock();
      soundEngine.playClick();
      const nextId = activeStageId + 1;
      setActiveStageId(nextId);
    }
  }, [activeStageId]);

  const handleResetSave = useCallback(() => {
    const fresh = resetSaveData();
    soundEngine.setMuted(fresh.muted);
    setSaveData(fresh);
  }, []);

  const handleOpenCodex = useCallback(() => {
    soundEngine.playClick();
    if (view === 'game' && engineRef.current) {
      const currentlyPaused = hud?.phase === 'PAUSED';
      wasPausedBeforeCodexRef.current = Boolean(currentlyPaused);
      if (!currentlyPaused && hud?.phase === 'PLAYING') {
        engineRef.current.setPaused(true);
      }
    }
    setCodexOpen(true);
  }, [view, hud?.phase]);

  const handleCloseCodex = useCallback(() => {
    soundEngine.playClick();
    setCodexOpen(false);
    if (
      view === 'game' &&
      engineRef.current &&
      !wasPausedBeforeCodexRef.current &&
      hud?.phase === 'PAUSED'
    ) {
      engineRef.current.setPaused(false);
    }
  }, [view, hud?.phase]);

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    if (view !== 'game' || codexOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      if (key === '1') engine.selectBuildType('neutrophil');
      else if (key === '2') engine.selectBuildType('macrophage');
      else if (key === '3') engine.selectBuildType('nk');
      else if (key === '4') engine.selectBuildType('bcell');
      else if (key === 'q') engine.cycleSpeed();
      else if (key === 'u') engine.upgradeSelectedTower();
      else if (key === 's') engine.sellSelectedTower();
      else if (key === 'escape') {
        if (hud?.placingType || hud?.selectedTower) {
          engine.clearSelection();
        } else {
          engine.togglePause();
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (hud && !hud.waveActive && hud.phase === 'PLAYING') {
          engine.startNextWave();
        } else {
          engine.togglePause();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, codexOpen, hud]);

  if (view === 'title') {
    return (
      <>
        <TitleScreen
          saveData={saveData}
          onStartStage={handleStartStage}
          onOpenCodex={handleOpenCodex}
          onToggleMute={handleToggleMute}
          onResetSave={handleResetSave}
        />
        {codexOpen && <CodexModal onClose={handleCloseCodex} />}
      </>
    );
  }

  const stage = getStageById(activeStageId);
  const selectedTower = hud?.selectedTower ?? null;
  const selectedCfg = selectedTower ? TOWERS[selectedTower.type] : null;
  const canUpgrade =
    selectedTower &&
    selectedTower.level < 3 &&
    (hud?.atp ?? 0) >= selectedTower.upgradeCost;

  return (
    <div className="flex h-screen max-h-screen flex-col overflow-hidden bg-[#fff3ec] text-[#3b2632]">
      {/* Top In-Game HUD Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#3b2632] bg-[#fffdfb] px-3 py-2 sm:px-4">
        {/* Left: Home & Stage */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleGoTitle}
            aria-label="스테이지 목록으로 돌아가기"
            className="cartoon-btn flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
          >
            <Home className="h-4.5 w-4.5" />
          </button>
          <div className="min-w-0 leading-tight">
            <div className="font-display truncate text-base text-[#3b2632] sm:text-lg">
              {stage.id}. {stage.name}
            </div>
            <div className="text-[11px] font-semibold text-[#6e4f60]">
              {stage.zone} · 보스 {stage.bossName}
            </div>
          </div>
        </div>

        {/* Center: Clean unboxed vital meters */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold tabular-nums sm:gap-x-5">
          <div className="flex items-center gap-1 text-[#e11d48]" title="남은 생명력">
            <Heart className="h-4 w-4 fill-[#f43f5e]" />
            <span>
              {hud?.lives ?? stage.startingLives}/{hud?.maxLives ?? stage.startingLives}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#b45309]" title="보유 ATP 에너지">
            <Coins className="h-4 w-4 text-[#f59e0b]" />
            <span>{hud?.atp ?? stage.startingAtp}</span>
          </div>
          <div className="flex items-center gap-1 text-[#0369a1]" title="진행 웨이브">
            <span>
              W {hud?.wave ?? 1}/{hud?.totalWaves ?? stage.waves.length}
            </span>
          </div>
          <div className="hidden items-center gap-1 text-[#3b2632] sm:flex" title="현재 점수">
            <Trophy className="h-4 w-4 text-[#d97706]" />
            <span>{(hud?.score ?? 0).toLocaleString()}</span>
          </div>
        </div>

        {/* Right: Speed, Pause, Codex, Mute */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => engineRef.current?.cycleSpeed()}
            aria-label="배속 전환"
            className={`cartoon-btn flex h-10 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl px-3 text-xs font-bold tabular-nums ${
              hud?.speed === 3
                ? 'bg-[#fde047] text-[#3b2632]'
                : hud?.speed === 2
                  ? 'bg-[#fef3c7] text-[#92400e]'
                  : 'bg-white text-[#3b2632]'
            }`}
          >
            <FastForward className="h-4 w-4" />
            {hud?.speed ?? 1}x
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.togglePause()}
            aria-label={hud?.phase === 'PAUSED' ? '계속하기' : '일시정지'}
            className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
          >
            {hud?.phase === 'PAUSED' ? (
              <Play className="h-4.5 w-4.5 fill-[#3b2632]" />
            ) : (
              <Pause className="h-4.5 w-4.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenCodex}
            aria-label="도감 열기"
            className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]"
          >
            <BookOpen className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={saveData.muted ? '소리 켜기' : '소리 끄기'}
            className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
          >
            {saveData.muted ? (
              <VolumeX className="h-4.5 w-4.5" />
            ) : (
              <Volume2 className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </header>

      {/* Main Battle Arena Canvas */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          className={`h-full w-full touch-none select-none ${
            hud?.placingType ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
        />

        {/* Boss Live HP Bar */}
        {hud?.boss && (
          <div className="cartoon-panel-sm pointer-events-none absolute left-1/2 top-3 z-20 w-[min(90%,420px)] -translate-x-1/2 rounded-2xl bg-[#fff5f7]/95 px-4 py-2">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="font-display text-base text-[#be123c]">{hud.boss.name}</span>
              <span className="flex items-center gap-1.5 text-[#3b2632] tabular-nums">
                {hud.boss.shieldActive && (
                  <span className="inline-flex items-center gap-0.5 text-[#6d28d9]">
                    <Shield className="h-3.5 w-3.5" /> 방어막
                  </span>
                )}
                {hud.boss.hasteActive && (
                  <span className="inline-flex items-center gap-0.5 text-[#e11d48]">
                    <Zap className="h-3.5 w-3.5" /> 가속
                  </span>
                )}
                {hud.boss.hp.toLocaleString()} / {hud.boss.maxHp.toLocaleString()}
              </span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-[#3b2632] bg-white">
              <div
                className="h-full bg-[#f43f5e] transition-[width] duration-100"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Boss Warning Banner */}
        {hud?.bossBannerText && hud.bossBannerSeq > 0 && (
          <div
            key={hud.bossBannerSeq}
            className="animate-banner-pop cartoon-panel pointer-events-none absolute left-1/2 top-16 z-30 rounded-2xl bg-[#be123c] px-6 py-2.5 text-center text-white"
          >
            <div className="font-display whitespace-nowrap text-xl sm:text-2xl">
              {hud.bossBannerText}
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {hud?.phase === 'PAUSED' && !codexOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#3b2632]/45 p-4 backdrop-blur-[2px]">
            <div className="cartoon-panel w-full max-w-xs rounded-3xl p-6 text-center">
              <h2 className="font-display text-3xl text-[#3b2632]">일시정지</h2>
              <p className="mt-1 text-xs font-semibold text-[#6e4f60]">
                스테이지 {stage.id} · {stage.name}
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#10b981] py-3 text-sm font-bold text-white"
                >
                  <Play className="h-4 w-4 fill-white" />
                  계속하기
                </button>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#fef3c7] py-3 text-sm font-bold text-[#92400e]"
                >
                  <RotateCcw className="h-4 w-4" />
                  처음부터 다시
                </button>
                <button
                  type="button"
                  onClick={handleOpenCodex}
                  className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#e0f2fe] py-3 text-sm font-bold text-[#0369a1]"
                >
                  <BookOpen className="h-4 w-4" />
                  세포·세균 도감
                </button>
                <button
                  type="button"
                  onClick={handleGoTitle}
                  className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-[#3b2632]"
                >
                  <Home className="h-4 w-4" />
                  스테이지 목록
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Dock: 4 Towers + Wave Launch OR Selected Tower Inspector */}
      <footer className="shrink-0 border-t-[2.5px] border-[#3b2632] bg-[#fffdfb] px-3 py-2.5 sm:px-4">
        {selectedTower && selectedCfg ? (
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            {/* Tower Identity & Stats */}
            <div className="flex items-center gap-3">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#3b2632]"
                style={{ backgroundColor: selectedCfg.accentColor }}
              >
                <EntityCanvas
                  kind="tower"
                  type={selectedTower.type}
                  level={selectedTower.level}
                  className="h-12 w-12"
                />
              </div>
              <div className="leading-snug">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-lg text-[#3b2632]">
                    {selectedCfg.name} Lv.{selectedTower.level}
                  </span>
                  <span className="text-xs font-semibold text-[#6e4f60]">
                    처치 {selectedTower.kills} · 누적 피해{' '}
                    {selectedTower.totalDamage.toLocaleString()}
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-bold text-[#6e4f60] tabular-nums">
                  공격력 {selectedTower.damage} · 사거리 {selectedTower.range} · 초당{' '}
                  {selectedTower.fireRate.toFixed(1)}회
                </div>
              </div>
            </div>

            {/* Target Priority Switcher */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border-2 border-[#3b2632]/20 bg-[#fff4ec] p-1">
              <span className="px-1.5 text-[11px] font-bold text-[#6e4f60]">표적</span>
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.desc}
                  onClick={() => engineRef.current?.setSelectedTowerPriority(opt.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    selectedTower.priority === opt.id
                      ? 'border border-[#3b2632] bg-[#0ea5e9] text-white'
                      : 'text-[#3b2632] hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Upgrade, Sell & Close */}
            <div className="flex items-center gap-2">
              {selectedTower.level < 3 ? (
                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() => engineRef.current?.upgradeSelectedTower()}
                  title={selectedTower.nextPerk}
                  className={`cartoon-btn flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold tabular-nums sm:text-sm ${
                    canUpgrade
                      ? 'bg-[#fbbf24] text-[#3b2632]'
                      : 'cursor-not-allowed bg-[#f3e8e2] text-[#6e4f60] opacity-75'
                  }`}
                >
                  <ArrowUpCircle className="h-4 w-4" />
                  강화 {selectedTower.upgradeCost} ATP
                </button>
              ) : (
                <div className="rounded-xl border-2 border-[#3b2632]/20 bg-[#fef9c3] px-3.5 py-2 text-xs font-bold text-[#854d0e]">
                  최고 진화 완료
                </div>
              )}

              <button
                type="button"
                onClick={() => engineRef.current?.sellSelectedTower()}
                className="cartoon-btn flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ffe4e6] px-3.5 text-xs font-bold text-[#be123c] tabular-nums sm:text-sm"
              >
                <Trash2 className="h-4 w-4" />
                판매 +{selectedTower.sellValue}
              </button>

              <button
                type="button"
                onClick={() => engineRef.current?.clearSelection()}
                aria-label="선택 닫기"
                className="cartoon-btn flex h-11 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5">
            {/* 4 Immune Cell Tower Cards */}
            <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
              {TOWER_ORDER.map((type: TowerType) => {
                const t = TOWERS[type];
                const isSelected = hud?.placingType === type;
                const affordable = (hud?.atp ?? 0) >= t.buildCost;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => engineRef.current?.selectBuildType(type)}
                    className={`cartoon-btn flex cursor-pointer items-center gap-2 rounded-2xl px-2.5 py-1.5 text-left ${
                      isSelected
                        ? 'bg-[#fef08a] ring-2 ring-[#3b2632]'
                        : affordable
                          ? 'bg-[#fffaf7] hover:bg-[#fff2e6]'
                          : 'bg-[#f5ede8] opacity-65'
                    }`}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#3b2632]"
                      style={{ backgroundColor: t.accentColor }}
                    >
                      <EntityCanvas kind="tower" type={type} className="h-10 w-10" />
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display truncate text-sm text-[#3b2632] sm:text-base">
                          {t.name}
                        </span>
                        <span className="hidden text-[10px] font-bold text-[#6e4f60] md:inline">
                          [{t.hotkey}]
                        </span>
                      </div>
                      <div className="truncate text-[11px] font-medium text-[#6e4f60]">
                        {t.role}
                      </div>
                      <div
                        className={`text-xs font-extrabold tabular-nums ${
                          affordable ? 'text-[#b45309]' : 'text-[#e11d48]'
                        }`}
                      >
                        {t.buildCost} ATP
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Wave Launch Control */}
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              <button
                type="button"
                onClick={handleToggleAutoWave}
                className={`cartoon-btn h-12 cursor-pointer whitespace-nowrap rounded-xl px-3 text-xs font-bold ${
                  hud?.autoWave
                    ? 'bg-[#d1fae5] text-[#065f46]'
                    : 'bg-white text-[#6e4f60]'
                }`}
              >
                자동 {hud?.autoWave ? 'ON' : 'OFF'}
              </button>

              {hud?.waveActive ? (
                <div className="flex h-12 min-w-[144px] flex-col items-center justify-center rounded-2xl border-2 border-[#3b2632] bg-[#fff4ec] px-4 tabular-nums">
                  <span className="text-[11px] font-bold text-[#e11d48]">전투 진행 중</span>
                  <span className="font-display text-sm text-[#3b2632]">
                    남은 세균 {hud.enemiesRemaining}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => engineRef.current?.startNextWave()}
                  title={hud?.nextWavePreview}
                  className={`cartoon-btn flex h-12 min-w-[152px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-4 text-sm font-bold text-white ${
                    hud?.nextWaveIsBoss ? 'bg-[#be123c]' : 'bg-[#10b981]'
                  }`}
                >
                  <Play className="h-4 w-4 fill-white" />
                  {hud?.nextWaveIsBoss
                    ? '보스 웨이브 시작'
                    : hud?.waveCountdown
                      ? `웨이브 시작 (${hud.waveCountdown})`
                      : `웨이브 ${hud?.wave ?? 1} 시작`}
                </button>
              )}
            </div>
          </div>
        )}
      </footer>

      {/* Codex Modal */}
      {codexOpen && <CodexModal onClose={handleCloseCodex} />}

      {/* Victory / Defeat Result Modal */}
      {(hud?.phase === 'VICTORY' || hud?.phase === 'DEFEAT') && (
        <ResultModal
          phase={hud.phase}
          stageId={hud.stageId}
          score={hud.score}
          defeated={hud.defeated}
          lives={hud.lives}
          maxLives={hud.maxLives}
          wave={hud.wave}
          totalWaves={hud.totalWaves}
          stars={hud.earnedStars}
          isNewRecord={hud.isNewRecord}
          hasNextStage={activeStageId < STAGES.length}
          onRetry={handleRetry}
          onNextStage={handleNextStage}
          onTitle={handleGoTitle}
        />
      )}
    </div>
  );
}
