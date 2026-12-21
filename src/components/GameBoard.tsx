import React from 'react';
import {
  BOARD_SIZE,
  type Board,
  type FloatingText,
  type Particle,
  type Piece,
} from '../game/types';
import type { GameTheme } from '../config/themes';
import type { PreviewClearInfo } from '../game/engine';

interface GameBoardProps {
  boardRef: React.RefObject<HTMLDivElement>;
  board: Board;
  theme: GameTheme;
  ghostPiece: Piece | null;
  ghostPos: { row: number; col: number } | null;
  ghostValid: boolean;
  previewClears: PreviewClearInfo;
  recentCells: Set<string>;
  particles: Particle[];
  floatingTexts: FloatingText[];
  shaking: boolean;
  bombMode: boolean;
  bombHover: { row: number; col: number } | null;
  onBombCellClick: (row: number, col: number) => void;
  onBombCellHover: (pos: { row: number; col: number } | null) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  boardRef,
  board,
  theme,
  ghostPiece,
  ghostPos,
  ghostValid,
  previewClears,
  recentCells,
  particles,
  floatingTexts,
  shaking,
  bombMode,
  bombHover,
  onBombCellClick,
  onBombCellHover,
}) => {
  const ghostMap = new Set<string>();
  if (ghostPiece && ghostPos && ghostValid) {
    for (let r = 0; r < ghostPiece.shape.length; r++) {
      for (let c = 0; c < ghostPiece.shape[0].length; c++) {
        if (ghostPiece.shape[r][c] === 1) {
          ghostMap.add(`${ghostPos.row + r},${ghostPos.col + c}`);
        }
      }
    }
  }

  const clearRowSet = new Set(previewClears.rows);
  const clearColSet = new Set(previewClears.cols);

  const isInBombRadius = (r: number, c: number) => {
    if (!bombMode || !bombHover) return false;
    return Math.abs(r - bombHover.row) <= 1 && Math.abs(c - bombHover.col) <= 1;
  };

  return (
    <div
      ref={boardRef}
      className={shaking ? 'board-shake' : undefined}
      style={{
        width: '100%',
        maxWidth: 'min(92vw, 44dvh, 392px)',
        aspectRatio: '1 / 1',
        background: theme.boardBg,
        border: `2px solid ${bombMode ? '#FB7185' : theme.boardBorder}`,
        borderRadius: 22,
        padding: 8,
        display: 'grid',
        gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
        gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
        gap: 4,
        position: 'relative',
        boxShadow: bombMode
          ? '0 0 28px rgba(244, 63, 94, 0.45), inset 0 0 20px rgba(244, 63, 94, 0.2)'
          : '0 16px 40px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {board.map((row, r) =>
        row.map((cell, c) => {
          const key = `${r},${c}`;
          const isGhost = ghostMap.has(key);
          const willClear = clearRowSet.has(r) || clearColSet.has(c);
          const inBomb = isInBombRadius(r, c);
          const isPop = recentCells.has(key);

          let bg = theme.cellEmpty;
          let isFilled = false;

          if (cell !== null) {
            bg = theme.palette[cell % theme.palette.length];
            isFilled = true;
          } else if (isGhost && ghostPiece) {
            bg = theme.palette[ghostPiece.colorIndex % theme.palette.length];
          }

          return (
            <div
              key={key}
              onClick={bombMode ? () => onBombCellClick(r, c) : undefined}
              onPointerEnter={bombMode ? () => onBombCellHover({ row: r, col: c }) : undefined}
              onPointerLeave={bombMode ? () => onBombCellHover(null) : undefined}
              className={
                isFilled
                  ? `gem-cell${isPop ? ' pop-in' : ''}${willClear ? ' clear-preview' : ''}`
                  : isGhost
                    ? `gem-cell${willClear ? ' clear-preview' : ''}`
                    : undefined
              }
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '22%',
                background: bg,
                opacity: !isFilled && isGhost ? 0.52 : 1,
                border:
                  !isFilled && !isGhost
                    ? `1px solid ${inBomb ? 'rgba(251, 113, 133, 0.85)' : theme.cellEmptyBorder}`
                    : undefined,
                boxShadow: inBomb
                  ? 'inset 0 0 0 2px #FB7185, 0 0 12px rgba(251, 113, 133, 0.7)'
                  : undefined,
                cursor: bombMode ? 'crosshair' : 'default',
                transition: 'opacity 0.08s ease, transform 0.1s ease',
              }}
            />
          );
        })
      )}

      {/* Particle Bursts */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle-dot"
          style={
            {
              left: `${((p.col + 0.5) / BOARD_SIZE) * 100}%`,
              top: `${((p.row + 0.5) / BOARD_SIZE) * 100}%`,
              background: p.color,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floating Combo & Score Popups */}
      {floatingTexts.map((ft) => (
        <div
          key={ft.id}
          className="floating-text"
          style={{
            left: `${((ft.col + 0.5) / BOARD_SIZE) * 100}%`,
            top: `${((ft.row + 0.5) / BOARD_SIZE) * 100}%`,
          }}
        >
          <div
            style={{
              fontSize: ft.accent ? 24 : 20,
              fontWeight: 900,
              color: ft.accent ? '#FDE047' : '#FFFFFF',
            }}
          >
            {ft.text}
          </div>
          {ft.subtext && (
            <div style={{ fontSize: 13, fontWeight: 800, color: '#6EE7B7' }}>{ft.subtext}</div>
          )}
        </div>
      ))}
    </div>
  );
};
