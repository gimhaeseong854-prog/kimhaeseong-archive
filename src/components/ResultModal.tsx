import { Award, ArrowRight, RotateCcw, Star, Home } from 'lucide-react';
import { getStageById } from '../game/stages';
import type { GameMode } from '../game/types';

interface ResultModalProps {
  mode: GameMode;
  phase: 'VICTORY' | 'DEFEAT';
  stageId: number;
  score: number;
  defeated: number;
  lives: number;
  maxLives: number;
  wave: number;
  totalWaves: number;
  stars: number;
  isNewRecord: boolean;
  hasNextStage: boolean;
  onRetry: () => void;
  onNextStage: () => void;
  onTitle: () => void;
}

export function ResultModal({
  mode,
  phase,
  stageId,
  score,
  defeated,
  lives,
  maxLives,
  wave,
  totalWaves,
  stars,
  isNewRecord,
  hasNextStage,
  onRetry,
  onNextStage,
  onTitle,
}: ResultModalProps) {
  const isVictory = phase === 'VICTORY';
  const stage = getStageById(stageId);

  const subLabel =
    mode === 'endless'
      ? '챌린지 · 무한 모드'
      : mode === 'raid'
        ? '챌린지 · 보스 레이드'
        : `스테이지 ${stage.id} · ${stage.name}`;

  const heading =
    mode === 'endless'
      ? '무한 도전 종료!'
      : mode === 'raid'
        ? isVictory
          ? '레이드 제패!'
          : '레이드 실패'
        : isVictory
          ? '방어 성공!'
          : '혈관 돌파됨';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2632]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <div className="cartoon-panel w-full max-w-md rounded-3xl p-6 text-center">
        <p className="text-sm font-bold text-[#6e4f60]">{subLabel}</p>
        <h2
          className={`font-display mt-1 text-4xl ${
            isVictory ? 'text-[#059669]' : mode === 'endless' ? 'text-[#0284c7]' : 'text-[#e11d48]'
          }`}
        >
          {heading}
        </h2>

        {isVictory ? (
          <div className="mt-4 flex items-center justify-center gap-3">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-11 w-11 ${
                  n <= stars
                    ? 'fill-[#fbbf24] text-[#3b2632]'
                    : 'fill-[#f3e8e2] text-[#3b2632]/30'
                }`}
                strokeWidth={2.2}
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm font-medium text-[#6e4f60]">
            {mode === 'endless'
              ? `${wave}웨이브까지 버텨냈어요! 조합을 다듬어 신기록에 도전해 보세요.`
              : '수지상세포·T세포·호산구를 조합해 다시 도전해 보세요!'}
          </p>
        )}

        {isNewRecord && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#3b2632] bg-[#fef08a] px-3.5 py-1.5 text-sm font-bold text-[#854d0e]">
            <Award className="h-4 w-4" />
            최고 기록 경신!
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border-2 border-[#3b2632]/15 bg-[#fff6ef] p-4 tabular-nums">
          <div>
            <div className="text-xs font-semibold text-[#6e4f60]">최종 점수</div>
            <div className="font-display text-2xl text-[#3b2632]">
              {score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#6e4f60]">처치한 세균</div>
            <div className="font-display text-2xl text-[#3b2632]">{defeated}마리</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#6e4f60]">남은 생명력</div>
            <div className="font-display text-xl text-[#e11d48]">
              {lives} / {maxLives}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#6e4f60]">도달 웨이브</div>
            <div className="font-display text-xl text-[#0284c7]">
              {totalWaves > 0 ? `${wave} / ${totalWaves}` : `${wave}웨이브`}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onTitle}
            className="cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#3b2632]"
          >
            <Home className="h-4 w-4" />
            메인 화면
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#fef3c7] px-4 py-3 text-sm font-bold text-[#92400e]"
          >
            <RotateCcw className="h-4 w-4" />
            다시 도전
          </button>
          {mode === 'stage' && isVictory && hasNextStage && (
            <button
              type="button"
              onClick={onNextStage}
              className="cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#10b981] px-4 py-3 text-sm font-bold text-white"
            >
              다음 스테이지
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
