import { useState } from 'react';
import { X } from 'lucide-react';
import {
  BOSS_ENEMY_ORDER,
  ENEMIES,
  NORMAL_ENEMY_ORDER,
  TOWERS,
  TOWER_ORDER,
} from '../game/data';
import { EntityCanvas } from './EntityCanvas';

interface CodexModalProps {
  onClose: () => void;
}

export function CodexModal({ onClose }: CodexModalProps) {
  const [tab, setTab] = useState<'towers' | 'enemies'>('towers');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2632]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="면역세포와 세균 도감"
      onClick={onClose}
    >
      <div
        className="cartoon-panel flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#3b2632]/15 bg-[#fff4ec] px-6 py-4">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-2xl text-[#3b2632]">세포·세균 도감</h2>
            <div className="flex items-center gap-1 rounded-xl border-2 border-[#3b2632] bg-white p-1">
              <button
                type="button"
                onClick={() => setTab('towers')}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-bold transition-colors ${
                  tab === 'towers'
                    ? 'bg-[#0ea5e9] text-white'
                    : 'text-[#6e4f60] hover:bg-[#fff3ec]'
                }`}
              >
                면역세포 ({TOWER_ORDER.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('enemies')}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-bold transition-colors ${
                  tab === 'enemies'
                    ? 'bg-[#e11d48] text-white'
                    : 'text-[#6e4f60] hover:bg-[#fff3ec]'
                }`}
              >
                세균·보스 ({NORMAL_ENEMY_ORDER.length + BOSS_ENEMY_ORDER.length})
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="도감 닫기"
            className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-[#3b2632]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {tab === 'towers' ? (
            <div className="grid gap-4 md:grid-cols-2">
              {TOWER_ORDER.map((type) => {
                const t = TOWERS[type];
                const lv1 = t.levels[0];
                const lv2 = t.levels[1];
                const lv3 = t.levels[2];
                return (
                  <div
                    key={type}
                    className="rounded-2xl border-2 border-[#3b2632]/20 bg-[#fffaf7] p-4"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#3b2632]"
                        style={{ backgroundColor: t.accentColor }}
                      >
                        <EntityCanvas kind="tower" type={type} level={3} className="h-16 w-16" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-xl text-[#3b2632]">{t.name}</h3>
                          <span className="tabular-nums text-sm font-bold text-[#b45309]">
                            {t.buildCost} ATP
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#6e4f60]">
                          {t.role} · 단축키 {t.hotkey}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#3b2632]/90">
                          {t.codexDesc}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1 border-t border-[#3b2632]/10 pt-2.5 text-xs">
                      <div className="text-[#6e4f60]">
                        <span className="font-bold text-[#3b2632]">Lv.1</span> {lv1.perkLabel}
                      </div>
                      <div className="text-[#6e4f60]">
                        <span className="font-bold text-[#0369a1]">Lv.2</span> {lv2.perkLabel}
                      </div>
                      <div className="text-[#6e4f60]">
                        <span className="font-bold text-[#b45309]">Lv.3</span> {lv3.perkLabel}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#3b2632]/10 pt-2.5 text-center text-xs tabular-nums">
                      <div>
                        <div className="text-[#6e4f60]">공격력</div>
                        <div className="font-bold text-[#3b2632]">
                          {lv1.damage} → {lv3.damage}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#6e4f60]">사거리</div>
                        <div className="font-bold text-[#3b2632]">
                          {lv1.range} → {lv3.range}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#6e4f60]">초당 발사</div>
                        <div className="font-bold text-[#3b2632]">
                          {lv1.fireRate.toFixed(1)} → {lv3.fireRate.toFixed(1)}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-[#0369a1]">전략 팁: {t.tip}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-display mb-3 text-lg text-[#3b2632]">
                  일반·특수 세균 ({NORMAL_ENEMY_ORDER.length}종)
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {NORMAL_ENEMY_ORDER.map((type) => {
                    const e = ENEMIES[type];
                    return (
                      <div
                        key={type}
                        className="flex items-start gap-3 rounded-2xl border-2 border-[#3b2632]/15 bg-[#fffaf7] p-3.5"
                      >
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-[#3b2632]"
                          style={{ backgroundColor: e.accentColor }}
                        >
                          <EntityCanvas kind="enemy" type={type} className="h-14 w-14" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="font-display text-lg text-[#3b2632]">{e.name}</h4>
                            <span className="text-xs font-semibold text-[#6e4f60] tabular-nums">
                              {e.codexTag} · 방어 {Math.round(e.armor * 100)}% · +{e.reward}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#3b2632]/90">
                            {e.codexDesc}
                          </p>
                          <p className="mt-1.5 text-xs font-medium text-[#047857]">
                            대처: {e.counterTip}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display mb-3 text-lg text-[#be123c]">
                  스테이지 · 레이드 보스 ({BOSS_ENEMY_ORDER.length}종)
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {BOSS_ENEMY_ORDER.map((type) => {
                    const e = ENEMIES[type];
                    return (
                      <div
                        key={type}
                        className="flex items-start gap-3 rounded-2xl border-2 border-[#be123c]/25 bg-[#fff1f2] p-3.5"
                      >
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-[#3b2632]"
                          style={{ backgroundColor: e.accentColor }}
                        >
                          <EntityCanvas kind="enemy" type={type} className="h-14 w-14" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="font-display text-lg text-[#3b2632]">{e.name}</h4>
                            <span className="text-xs font-semibold text-[#be123c]">
                              {e.codexTag}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-bold text-[#9f1239]">
                            특수 패턴: {e.patternLabel}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#3b2632]/90">
                            {e.codexDesc}
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#047857]">
                            대처: {e.counterTip}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
