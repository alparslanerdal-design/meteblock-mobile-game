import { detectDefaultLang } from '../config/i18n';
import type { PersistentProfile } from './types';

const STORAGE_KEY = 'meteblock_profile_v1';

export const DEFAULT_PROFILE: PersistentProfile = {
  bestScore: 0,
  coins: 120,
  boosters: {
    undo: 2,
    bomb: 2,
    refresh: 2,
  },
  adFree: false,
  starterPackOwned: false,
  unlockedThemes: ['midnight'],
  activeTheme: 'midnight',
  soundEnabled: true,
  hapticsEnabled: true,
  lang: detectDefaultLang(),
  gamesPlayed: 0,
  dailyStreak: 0,
  lastDailyClaimDate: null,
};

export function loadProfile(): PersistentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE, boosters: { ...DEFAULT_PROFILE.boosters } };
    const parsed = JSON.parse(raw) as Partial<PersistentProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      boosters: {
        ...DEFAULT_PROFILE.boosters,
        ...(parsed.boosters || {}),
      },
      unlockedThemes:
        Array.isArray(parsed.unlockedThemes) && parsed.unlockedThemes.length > 0
          ? parsed.unlockedThemes
          : ['midnight'],
    };
  } catch {
    return { ...DEFAULT_PROFILE, boosters: { ...DEFAULT_PROFILE.boosters } };
  }
}

export function saveProfile(profile: PersistentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DAILY_REWARD_COINS = [50, 75, 100, 125, 150, 200, 350];
