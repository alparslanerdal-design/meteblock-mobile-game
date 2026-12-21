import { BOARD_SIZE, type Board, type Piece } from './types';

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  );
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function canPlacePiece(
  board: Board,
  piece: Piece,
  startRow: number,
  startCol: number
): boolean {
  const rows = piece.shape.length;
  const cols = piece.shape[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (piece.shape[r][c] === 1) {
        const br = startRow + r;
        const bc = startCol + c;
        if (br < 0 || br >= BOARD_SIZE || bc < 0 || bc >= BOARD_SIZE) {
          return false;
        }
        if (board[br][bc] !== null) {
          return false;
        }
      }
    }
  }
  return true;
}

export function canPlaceAnywhere(board: Board, piece: Piece): boolean {
  const rows = piece.shape.length;
  const cols = piece.shape[0].length;
  for (let r = 0; r <= BOARD_SIZE - rows; r++) {
    for (let c = 0; c <= BOARD_SIZE - cols; c++) {
      if (canPlacePiece(board, piece, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function hasAnyValidMove(board: Board, tray: (Piece | null)[]): boolean {
  for (const piece of tray) {
    if (piece && canPlaceAnywhere(board, piece)) {
      return true;
    }
  }
  return false;
}

export interface PreviewClearInfo {
  rows: number[];
  cols: number[];
}

/**
 * Predicts which rows and columns will clear if `piece` is dropped at (startRow, startCol).
 * Used to highlight glowing lines before drop!
 */
export function getPreviewClears(
  board: Board,
  piece: Piece,
  startRow: number,
  startCol: number
): PreviewClearInfo {
  if (!canPlacePiece(board, piece, startRow, startCol)) {
    return { rows: [], cols: [] };
  }
  const sim = cloneBoard(board);
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      if (piece.shape[r][c] === 1) {
        sim[startRow + r][startCol + c] = piece.colorIndex;
      }
    }
  }

  const fullRows: number[] = [];
  const fullCols: number[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (sim[r].every((cell) => cell !== null)) fullRows.push(r);
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (sim[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(c);
  }

  return { rows: fullRows, cols: fullCols };
}

export interface PlacementResult {
  newBoard: Board;
  clearedRows: number[];
  clearedCols: number[];
  clearedCells: Array<{ row: number; col: number; colorIndex: number }>;
  pointsEarned: number;
  coinsEarned: number;
  newStreak: number;
  isAllClear: boolean;
}

export function placePieceAndClear(
  board: Board,
  piece: Piece,
  startRow: number,
  startCol: number,
  currentStreak: number
): PlacementResult {
  const newBoard = cloneBoard(board);
  let blockCount = 0;

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      if (piece.shape[r][c] === 1) {
        newBoard[startRow + r][startCol + c] = piece.colorIndex;
        blockCount++;
      }
    }
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (newBoard[r].every((cell) => cell !== null)) {
      clearedRows.push(r);
    }
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (newBoard[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) clearedCols.push(c);
  }

  const clearedSet = new Set<string>();
  const clearedCells: Array<{ row: number; col: number; colorIndex: number }> = [];

  for (const r of clearedRows) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push({ row: r, col: c, colorIndex: newBoard[r][c] ?? 0 });
      }
    }
  }
  for (const c of clearedCols) {
    for (let r = 0; r < BOARD_SIZE; r++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push({ row: r, col: c, colorIndex: newBoard[r][c] ?? 0 });
      }
    }
  }

  for (const cell of clearedCells) {
    newBoard[cell.row][cell.col] = null;
  }

  const totalLines = clearedRows.length + clearedCols.length;
  const newStreak = totalLines > 0 ? currentStreak + 1 : 0;

  let pointsEarned = blockCount * 10;
  let coinsEarned = 0;

  if (totalLines > 0) {
    const lineBonus = totalLines * totalLines * 100;
    const streakMultiplier = 1 + (newStreak - 1) * 0.5;
    pointsEarned += Math.round(lineBonus * streakMultiplier);
    coinsEarned += totalLines * 3 + (totalLines >= 2 ? 4 : 0) + (newStreak >= 2 ? 2 : 0);
  }

  const isAllClear =
    totalLines > 0 && newBoard.every((row) => row.every((cell) => cell === null));

  if (isAllClear) {
    pointsEarned += 200;
    coinsEarned += 25;
  }

  return {
    newBoard,
    clearedRows,
    clearedCols,
    clearedCells,
    pointsEarned,
    coinsEarned,
    newStreak,
    isAllClear,
  };
}

/**
 * Bomb Booster: Clears a 3x3 area centered on (centerRow, centerCol).
 */
export function applyBombAt(
  board: Board,
  centerRow: number,
  centerCol: number
): {
  newBoard: Board;
  clearedCells: Array<{ row: number; col: number; colorIndex: number }>;
  pointsEarned: number;
} {
  const newBoard = cloneBoard(board);
  const clearedCells: Array<{ row: number; col: number; colorIndex: number }> = [];

  for (let r = Math.max(0, centerRow - 1); r <= Math.min(BOARD_SIZE - 1, centerRow + 1); r++) {
    for (let c = Math.max(0, centerCol - 1); c <= Math.min(BOARD_SIZE - 1, centerCol + 1); c++) {
      if (newBoard[r][c] !== null) {
        clearedCells.push({ row: r, col: c, colorIndex: newBoard[r][c] ?? 0 });
        newBoard[r][c] = null;
      }
    }
  }

  return {
    newBoard,
    clearedCells,
    pointsEarned: clearedCells.length * 15,
  };
}

/**
 * Rewarded Revive: Clears the central 4x4 region so the player can keep chasing their high score.
 */
export function applyReviveBoard(board: Board): {
  newBoard: Board;
  clearedCells: Array<{ row: number; col: number; colorIndex: number }>;
} {
  const newBoard = cloneBoard(board);
  const clearedCells: Array<{ row: number; col: number; colorIndex: number }> = [];

  for (let r = 2; r <= 5; r++) {
    for (let c = 2; c <= 5; c++) {
      if (newBoard[r][c] !== null) {
        clearedCells.push({ row: r, col: c, colorIndex: newBoard[r][c] ?? 0 });
        newBoard[r][c] = null;
      }
    }
  }

  return { newBoard, clearedCells };
}
