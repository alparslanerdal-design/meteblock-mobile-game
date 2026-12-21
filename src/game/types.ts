import type { ThemeId } from '../config/themes';
import type { Lang } from '../config/i18n';

export const BOARD_SIZE = 8;

// null = empty, number 0..6 = index into active theme palette
export type CellValue = number | null;
export type Board = CellValue[][];

export interface Piece {
  uid: string;
  shape: number[][]; // 1 = filled, 0 = empty
  colorIndex: number; // 0..6
}

export interface Particle {
  id: number;
  row: number;
  col: number;
  color: string;
  dx: number;
  dy: number;
}

export interface FloatingText {
  id: number;
  text: string;
  subtext?: string;
  row: number;
  col: number;
  accent?: boolean;
}

export interface UndoSnapshot {
  board: Board;
  tray: (Piece | null)[];
  score: number;
  streak: number;
}

export interface BoosterCounts {
  undo: number;
  bomb: number;
  refresh: number;
}

export interface PersistentProfile {
  bestScore: number;
  coins: number;
  boosters: BoosterCounts;
  adFree: boolean;
  starterPackOwned: boolean;
  unlockedThemes: ThemeId[];
  activeTheme: ThemeId;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  lang: Lang;
  gamesPlayed: number;
  dailyStreak: number;
  lastDailyClaimDate: string | null; // YYYY-MM-DD
}
