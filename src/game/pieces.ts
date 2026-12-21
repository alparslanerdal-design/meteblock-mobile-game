import { BOARD_SIZE, type Board, type Piece } from './types';
import { canPlaceAnywhere } from './engine';

interface ShapeDef {
  shape: number[][];
  weight: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const SHAPE_CATALOG: ShapeDef[] = [
  // Easy & versatile shapes
  { shape: [[1]], weight: 6, difficulty: 'easy' },
  { shape: [[1, 1]], weight: 10, difficulty: 'easy' },
  { shape: [[1], [1]], weight: 10, difficulty: 'easy' },
  { shape: [[1, 1, 1]], weight: 12, difficulty: 'easy' },
  { shape: [[1], [1], [1]], weight: 12, difficulty: 'easy' },
  { shape: [[1, 1], [1, 1]], weight: 14, difficulty: 'easy' },
  { shape: [[1, 0], [1, 1]], weight: 9, difficulty: 'easy' },
  { shape: [[0, 1], [1, 1]], weight: 9, difficulty: 'easy' },
  { shape: [[1, 1], [1, 0]], weight: 9, difficulty: 'easy' },
  { shape: [[1, 1], [0, 1]], weight: 9, difficulty: 'easy' },

  // Medium classic Block Blast shapes
  { shape: [[1, 1, 1, 1]], weight: 9, difficulty: 'medium' },
  { shape: [[1], [1], [1], [1]], weight: 9, difficulty: 'medium' },
  { shape: [[1, 1, 1], [0, 1, 0]], weight: 8, difficulty: 'medium' },
  { shape: [[0, 1, 0], [1, 1, 1]], weight: 8, difficulty: 'medium' },
  { shape: [[1, 0], [1, 1], [1, 0]], weight: 7, difficulty: 'medium' },
  { shape: [[0, 1], [1, 1], [0, 1]], weight: 7, difficulty: 'medium' },
  { shape: [[1, 1, 0], [0, 1, 1]], weight: 6, difficulty: 'medium' },
  { shape: [[0, 1, 1], [1, 1, 0]], weight: 6, difficulty: 'medium' },
  { shape: [[1, 0, 0], [1, 0, 0], [1, 1, 1]], weight: 6, difficulty: 'medium' },
  { shape: [[0, 0, 1], [0, 0, 1], [1, 1, 1]], weight: 6, difficulty: 'medium' },
  { shape: [[1, 1, 1], [1, 1, 1]], weight: 5, difficulty: 'medium' },
  { shape: [[1, 1], [1, 1], [1, 1]], weight: 5, difficulty: 'medium' },

  // Big satisfying pieces (higher score potential)
  { shape: [[1, 1, 1, 1, 1]], weight: 4, difficulty: 'hard' },
  { shape: [[1], [1], [1], [1], [1]], weight: 4, difficulty: 'hard' },
  { shape: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], weight: 4, difficulty: 'hard' },
];

let pieceCounter = 1;

function pickWeightedShape(allowHard: boolean): number[][] {
  const pool = allowHard
    ? SHAPE_CATALOG
    : SHAPE_CATALOG.filter((s) => s.difficulty !== 'hard');
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item.shape;
  }
  return pool[0].shape;
}

export function createPiece(shape: number[][], colorIndex?: number): Piece {
  return {
    uid: `p_${Date.now()}_${pieceCounter++}`,
    shape,
    colorIndex: colorIndex ?? Math.floor(Math.random() * 7),
  };
}

/**
 * Smart Fair Spawner:
 * Ensures a relaxing, rewarding flow state by preferring pieces that can fit
 * on the current board while preserving challenge at higher scores.
 */
export function spawnTray(board: Board, score: number): Piece[] {
  const allowHard = score >= 150;
  const usedColors = new Set<number>();

  const nextColor = (): number => {
    for (let i = 0; i < 10; i++) {
      const c = Math.floor(Math.random() * 7);
      if (!usedColors.has(c)) {
        usedColors.add(c);
        return c;
      }
    }
    return Math.floor(Math.random() * 7);
  };

  const pieces: Piece[] = [];
  for (let i = 0; i < 3; i++) {
    pieces.push(createPiece(pickWeightedShape(allowHard), nextColor()));
  }

  // Guarantee at least 1 piece fits if the board isn't completely full
  const anyFits = pieces.some((p) => canPlaceAnywhere(board, p));
  if (!anyFits) {
    const emptyCells = board.flat().filter((c) => c === null).length;
    if (emptyCells > 0) {
      const fittingShapes = SHAPE_CATALOG.filter((s) =>
        canPlaceAnywhere(board, { uid: 'test', shape: s.shape, colorIndex: 0 })
      );
      if (fittingShapes.length > 0) {
        const chosen = fittingShapes[Math.floor(Math.random() * fittingShapes.length)];
        pieces[0] = createPiece(chosen.shape, nextColor());
      }
    }
  }

  // Early game cozy boost: keep occupancy gentle on very low score
  if (score < 120) {
    const filled = board.flat().filter((c) => c !== null).length;
    if (filled > BOARD_SIZE * BOARD_SIZE * 0.65) {
      pieces[1] = createPiece([[1, 1]], nextColor());
    }
  }

  return pieces;
}
