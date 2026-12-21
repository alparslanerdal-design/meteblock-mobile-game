import React from 'react';
import { Crown, PlayCircle, RotateCcw } from 'lucide-react';
import type { TranslationKey } from '../config/i18n';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  isNewRecord: boolean;
  canRevive: boolean;
  t: (k: TranslationKey) => string;
  onReviveWithAd: () => Promise<void>;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  isNewRecord,
  canRevive,
  t,
  onReviveWithAd,
  onRestart,
}) => {
  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ textAlign: 'center' }}>
        {isNewRecord && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #FDE047, #F59E0B)',
              color: '#1C1033',
              fontSize: 12,
              fontWeight: 900,
              marginBottom: 8,
            }}
          >
            <Crown size={14} />
            <span>{t('newRecord')}</span>
          </div>
        )}

        <h2 style={{ fontSize: 26, fontWeight: 900, marginBottom: 14 }}>{t('gameOver')}</h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 16,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.09)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: '#A5B4FC' }}>{t('score')}</div>
            <div style={{ fontSize: 28, fontWeight: 900, marginTop: 2 }}>
              {score.toLocaleString()}
            </div>
          </div>
          <div
            style={{
              padding: '12px',
              borderRadius: 16,
              background: 'rgba(251, 191, 36, 0.1)',
              border: '1px solid rgba(251, 191, 36, 0.25)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: '#FDE68A' }}>{t('best')}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#FDE047', marginTop: 2 }}>
              {bestScore.toLocaleString()}
            </div>
          </div>
        </div>

        {/* #1 Highest-Revenue Rewarded Placement: Second Chance Revive */}
        {canRevive && (
          <div style={{ marginBottom: 12 }}>
            <button
              onClick={onReviveWithAd}
              style={{
                width: '100%',
                padding: '15px 14px',
                borderRadius: 18,
                background: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 900,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                boxShadow: '0 10px 28px rgba(16, 185, 129, 0.45)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PlayCircle size={22} />
                <span>{t('reviveBtn')}</span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.92 }}>
                {t('reviveSub')}
              </span>
            </button>
          </div>
        )}

        <button
          onClick={onRestart}
          style={{
            width: '100%',
            padding: '13px',
            borderRadius: 16,
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
            color: '#FFFFFF',
            fontSize: 15,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <RotateCcw size={18} />
          <span>{t('playAgain')}</span>
        </button>
      </div>
    </div>
  );
};
