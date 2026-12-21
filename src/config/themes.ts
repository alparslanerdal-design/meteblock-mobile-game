export type ThemeId = 'midnight' | 'sakura' | 'ocean' | 'wood';

export interface GameTheme {
  id: ThemeId;
  nameTr: string;
  nameEn: string;
  costCoins: number; // 0 = free
  bgGradient: string;
  boardBg: string;
  boardBorder: string;
  cellEmpty: string;
  cellEmptyBorder: string;
  accent: string;
  textPrimary: string;
  textMuted: string;
  palette: [string, string, string, string, string, string, string];
}

export const GAME_THEMES: GameTheme[] = [
  {
    id: 'midnight',
    nameTr: 'Gece Parıltısı',
    nameEn: 'Midnight Glow',
    costCoins: 0,
    bgGradient: 'radial-gradient(circle at 20% 10%, #2b1d5e 0%, #15102c 55%, #0c091a 100%)',
    boardBg: 'rgba(26, 20, 56, 0.92)',
    boardBorder: 'rgba(139, 92, 246, 0.35)',
    cellEmpty: 'rgba(255, 255, 255, 0.055)',
    cellEmptyBorder: 'rgba(255, 255, 255, 0.06)',
    accent: '#A855F7',
    textPrimary: '#F8FAFC',
    textMuted: '#A5B4FC',
    palette: [
      'linear-gradient(135deg, #FF7E9D 0%, #F43F5E 100%)',
      'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)',
      'linear-gradient(135deg, #5EEAD4 0%, #14B8A6 100%)',
      'linear-gradient(135deg, #7DD3FC 0%, #3B82F6 100%)',
      'linear-gradient(135deg, #C4B5FD 0%, #8B5CF6 100%)',
      'linear-gradient(135deg, #FCA5A5 0%, #FB7185 100%)',
      'linear-gradient(135deg, #86EFAC 0%, #22C55E 100%)',
    ],
  },
  {
    id: 'sakura',
    nameTr: 'Sakura Huzuru',
    nameEn: 'Sakura Cozy',
    costCoins: 250,
    bgGradient: 'radial-gradient(circle at 25% 10%, #4A1942 0%, #27102B 55%, #160A1A 100%)',
    boardBg: 'rgba(54, 21, 51, 0.9)',
    boardBorder: 'rgba(244, 114, 182, 0.35)',
    cellEmpty: 'rgba(255, 228, 242, 0.07)',
    cellEmptyBorder: 'rgba(255, 200, 230, 0.08)',
    accent: '#F472B6',
    textPrimary: '#FFF1F2',
    textMuted: '#FBCFE8',
    palette: [
      'linear-gradient(135deg, #FDA4AF 0%, #F43F5E 100%)',
      'linear-gradient(135deg, #FBCFE8 0%, #EC4899 100%)',
      'linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%)',
      'linear-gradient(135deg, #C4B5FD 0%, #A855F7 100%)',
      'linear-gradient(135deg, #99F6E4 0%, #2DD4BF 100%)',
      'linear-gradient(135deg, #FED7AA 0%, #FB923C 100%)',
      'linear-gradient(135deg, #E9D5FF 0%, #C084FC 100%)',
    ],
  },
  {
    id: 'ocean',
    nameTr: 'Okyanus Esintisi',
    nameEn: 'Ocean Breeze',
    costCoins: 400,
    bgGradient: 'radial-gradient(circle at 20% 10%, #0E3A5D 0%, #09203A 55%, #051120 100%)',
    boardBg: 'rgba(12, 39, 68, 0.92)',
    boardBorder: 'rgba(56, 189, 248, 0.35)',
    cellEmpty: 'rgba(186, 230, 253, 0.065)',
    cellEmptyBorder: 'rgba(125, 211, 252, 0.08)',
    accent: '#38BDF8',
    textPrimary: '#F0F9FF',
    textMuted: '#7DD3FC',
    palette: [
      'linear-gradient(135deg, #67E8F9 0%, #06B6D4 100%)',
      'linear-gradient(135deg, #93C5FD 0%, #2563EB 100%)',
      'linear-gradient(135deg, #5EEAD4 0%, #0D9488 100%)',
      'linear-gradient(135deg, #FDE047 0%, #EAB308 100%)',
      'linear-gradient(135deg, #FDA4AF 0%, #FB7185 100%)',
      'linear-gradient(135deg, #A5B4FC 0%, #6366F1 100%)',
      'linear-gradient(135deg, #6EE7B7 0%, #10B981 100%)',
    ],
  },
  {
    id: 'wood',
    nameTr: 'Altın Ahşap',
    nameEn: 'Golden Wood',
    costCoins: 600,
    bgGradient: 'radial-gradient(circle at 20% 10%, #432818 0%, #25150C 55%, #160B06 100%)',
    boardBg: 'rgba(56, 33, 19, 0.92)',
    boardBorder: 'rgba(245, 158, 11, 0.38)',
    cellEmpty: 'rgba(254, 243, 199, 0.075)',
    cellEmptyBorder: 'rgba(251, 191, 36, 0.09)',
    accent: '#F59E0B',
    textPrimary: '#FFFBEB',
    textMuted: '#FDE68A',
    palette: [
      'linear-gradient(135deg, #FDE68A 0%, #D97706 100%)',
      'linear-gradient(135deg, #FDBA74 0%, #EA580C 100%)',
      'linear-gradient(135deg, #A7F3D0 0%, #059669 100%)',
      'linear-gradient(135deg, #FCA5A5 0%, #DC2626 100%)',
      'linear-gradient(135deg, #FCD34D 0%, #B45309 100%)',
      'linear-gradient(135deg, #93C5FD 0%, #1D4ED8 100%)',
      'linear-gradient(135deg, #D9F99D 0%, #65A30D 100%)',
    ],
  },
];

export function getThemeById(id: ThemeId): GameTheme {
  return GAME_THEMES.find((t) => t.id === id) || GAME_THEMES[0];
}
