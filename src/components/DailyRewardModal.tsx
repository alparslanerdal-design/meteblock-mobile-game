import React from 'react';
import { Check, Gift, PlayCircle, X } from 'lucide-react';
import { DAILY_REWARD_COINS } from '../game/storage';
import type { TranslationKey } from '../config/i18n';

interface DailyRewardModalProps {
  dailyStreak: number;
  claimedToday: boolean;
  t: (k: TranslationKey) => string;
  onClaim: (doubled: boolean) => Promise<void>;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  dailyStreak,
  claimedToday,
  t,
  onClaim,
  onClose,
}) => {
  const currentDayIdx = dailyStreak % 7;
  const todayAmount = DAILY_REWARD_COINS[currentDayIdx];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Gift size={22} color="#FBBF24" />
            <h2 style={{ fontSize: 20, fontWeight: 900 }}>{t('dailyTitle')}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 13, color: '#C4B5FD', marginBottom: 14 }}>{t('dailySubtitle')}</p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8,
            marginBottom: 16,
          }}
        >
          {DAILY_REWARD_COINS.map((amount, idx) => {
            const isPast = idx < currentDayIdx;
            const isCurrent = idx === currentDayIdx && !claimedToday;
            const isBig = idx === 6;
            return (
              <div
                key={idx}
                style={{
                  gridColumn: isBig ? 'span 2' : 'span 1',
                  padding: '10px 6px',
                  borderRadius: 14,
                  textAlign: 'center',
                  background: isCurrent
                    ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.28), rgba(244, 63, 94, 0.22))'
                    : isPast
                      ? 'rgba(16, 185, 129, 0.16)'
                      : 'rgba(255, 255, 255, 0.06)',
                  border: isCurrent
                    ? '1.5px solid #FDE047'
                    : '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div style={{ fontSize: 10, fontWeight: 700, color: '#CBD5E1' }}>
                  {t('day')} {idx + 1}
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#FDE68A', marginTop: 4 }}>
                  {isPast ? <Check size={18} color="#34D399" /> : `🪙 ${amount}`}
                </div>
              </div>
            );
          })}
        </div>

        {claimedToday ? (
          <div
            style={{
              textAlign: 'center',
              padding: 12,
              borderRadius: 14,
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#6EE7B7',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {t('claimedToday')}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {/* Highest-revenue CTA: Watch Rewarded Ad for 2x Daily Bonus */}
            <button
              onClick={() => onClaim(true)}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)',
                color: '#1C1033',
                fontSize: 15,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 8px 24px rgba(245, 158, 11, 0.4)',
              }}
            >
              <PlayCircle size={20} />
              <span>
                {t('claim2x')} (+{todayAmount * 2} 🪙)
              </span>
            </button>

            <button
              onClick={() => onClaim(false)}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.09)',
                color: '#F8FAFC',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {t('claim')} (+{todayAmount} 🪙)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
