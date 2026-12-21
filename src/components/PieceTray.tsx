import React from 'react';
import type { Board, Piece } from '../game/types';
import type { GameTheme } from '../config/themes';
import { canPlaceAnywhere } from '../game/engine';

interface PieceTrayProps {
  tray: (Piece | null)[];
  board: Board;
  theme: GameTheme;
  draggingIndex: number | null;
  disabled: boolean;
  onStartDrag: (index: number, piece: Piece, e: React.PointerEvent) => void;
}

export const PieceTray: React.FC<PieceTrayProps> = ({
  tray,
  board,
  theme,
  draggingIndex,
  disabled,
  onStartDrag,
}) => {
  return (
    <div
      style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8,
        padding: '8px 6px',
        background: 'rgba(255, 255, 255, 0.045)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 20,
        minHeight: 102,
      }}
    >
      {tray.map((piece, idx) => {
        if (!piece) {
          return <div key={`empty_${idx}`} style={{ minHeight: 84 }} />;
        }

        const fits = canPlaceAnywhere(board, piece);
        const isDragging = draggingIndex === idx;
        const rows = piece.shape.length;
        const cols = piece.shape[0].length;
        const maxDim = Math.max(rows, cols);
        const cellSize = maxDim >= 5 ? 14 : maxDim === 4 ? 17 : maxDim === 3 ? 21 : 24;

        return (
          <div
            key={piece.uid}
            onPointerDown={(e) => {
              if (disabled || !fits) return;
              onStartDrag(idx, piece, e);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 84,
              borderRadius: 14,
              cursor: !disabled && fits ? 'grab' : 'not-allowed',
              opacity: isDragging ? 0.12 : fits ? 1 : 0.34,
              filter: fits ? 'none' : 'grayscale(0.65)',
              transform: isDragging ? 'scale(0.88)' : 'scale(1)',
              transition: 'opacity 0.15s ease, transform 0.15s ease',
              touchAction: 'none',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
                gap: 3,
                pointerEvents: 'none',
              }}
            >
              {piece.shape.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={val === 1 ? 'gem-cell' : undefined}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      background:
                        val === 1
                          ? theme.palette[piece.colorIndex % theme.palette.length]
                          : 'transparent',
                    }}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
