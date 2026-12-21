import React from 'react';
import { Crown, Gift, Palette, Settings, ShoppingBag, Coins } from 'lucide-react';
import type { TranslationKey } from '../config/i18n';
import type { GameTheme } from '../config/themes';

interface HeaderBarProps {
  score: number;
  bestScore: number;
  coins: number;
  streak: number;
  hasDailyReward: boolean;
  adFree: boolean;
  theme: GameTheme;
  t: (k: TranslationKey) => string;
  onOpenShop: () => void;
  onOpenThemes: () => void;
  onOpenDaily: () => void;
  onOpenSettings: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  score,
  bestScore,
  coins,
  streak,
  hasDailyReward,
  adFree,
  theme,
  t,
  onOpenShop,
  onOpenThemes,
  onOpenDaily,
  onOpenSettings,
}) => {
  return (
    <header style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Top Action Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        {/* Coin Pill -> opens Shop */}
        <button
          onClick={onOpenShop}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 999,
            background: 'rgba(251, 191, 36, 0.16)',
            border: '1px solid rgba(251, 191, 36, 0.38)',
            color: '#FDE68A',
            fontWeight: 800,
            fontSize: 14,
          }}
        >
          <Coins size={16} color="#FBBF24" />
          <span>{coins.toLocaleString()}</span>
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              background: '#F59E0B',
              color: '#1C1033',
              fontSize: 14,
              lineHeight: '18px',
              fontWeight: 900,
              marginLeft: 2,
            }}
          >
            +
          </span>
        </button>

        {/* Action Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <button className="icon-btn" onClick={onOpenDaily} aria-label={t('daily')}>
            <Gift size={18} color="#FBBF24" />
            {hasDailyReward && <span className="dot-badge" />}
          </button>
          <button className="icon-btn" onClick={onOpenThemes} aria-label={t('themes')}>
            <Palette size={18} color="#C4B5FD" />
          </button>
          <button
            className="icon-btn"
            onClick={onOpenShop}
            aria-label={t('shop')}
            style={
              adFree
                ? { borderColor: 'rgba(52, 211, 153, 0.5)', background: 'rgba(16, 185, 129, 0.15)' }
                : undefined
            }
          >
            <ShoppingBag size={18} color={adFree ? '#34D399' : '#FB7185'} />
          </button>
          <button className="icon-btn" onClick={onOpenSettings} aria-label={t('settings')}>
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Score & Best Score Banner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.055)',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          borderRadius: 18,
          padding: '8px 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Crown size={18} color="#FBBF24" />
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, letterSpacing: 0.8 }}>
              {t('best')}
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#FDE68A', lineHeight: 1.1 }}>
              {bestScore.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, letterSpacing: 1 }}>
            {t('score')}
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 900,
              color: theme.textPrimary,
              lineHeight: 1.05,
              letterSpacing: -0.5,
            }}
          >
            {score.toLocaleString()}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {streak >= 2 ? (
            <div
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #F59E0B 0%, #EC4899 100%)',
                fontSize: 12,
                fontWeight: 900,
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(236, 72, 153, 0.45)',
              }}
            >
              🔥 {t('streak')} ×{streak}
            </div>
          ) : (
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: theme.textMuted,
                opacity: 0.7,
              }}
            >
              METEBLOCK
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
