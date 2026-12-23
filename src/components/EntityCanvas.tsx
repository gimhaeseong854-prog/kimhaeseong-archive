import { useEffect, useRef } from 'react';
import { renderEnemyPreview, renderTowerPreview } from '../game/sprites';
import type { EnemyType, TowerType } from '../game/types';

interface TowerPreviewProps {
  kind: 'tower';
  type: TowerType;
  level?: 1 | 2 | 3;
  className?: string;
}

interface EnemyPreviewProps {
  kind: 'enemy';
  type: EnemyType;
  className?: string;
}

export function EntityCanvas(props: TowerPreviewProps | EnemyPreviewProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (props.kind === 'tower') {
      renderTowerPreview(canvas, props.type, props.level ?? 1);
    } else {
      renderEnemyPreview(canvas, props.type);
    }
  }, [props.kind, props.type, props.kind === 'tower' ? props.level : undefined]);

  return (
    <canvas
      ref={ref}
      className={props.className ?? 'h-12 w-12'}
      aria-hidden="true"
    />
  );
}
