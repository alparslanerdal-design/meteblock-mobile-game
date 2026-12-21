import React, { useEffect, useState } from 'react';
import { Tv, CheckCircle2, X } from 'lucide-react';
import type { TranslationKey } from '../config/i18n';
import type { SimulatedAdRequest } from '../services/admob';

interface AdSimulatorOverlayProps {
  request: SimulatedAdRequest | null;
  t: (k: TranslationKey) => string;
  onFinish: (completed: boolean) => void;
}

export const AdSimulatorOverlay: React.FC<AdSimulatorOverlayProps> = ({
  request,
  t,
  onFinish,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (!request) return;
    setSecondsLeft(request.type === 'rewarded' ? 3 : 2);
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [request]);

  if (!request) return null;

  const isRewarded = request.type === 'rewarded';

  return (
    <div className="modal-backdrop" style={{ zIndex: 300 }}>
      <div className="modal-card" style={{ textAlign: 'center', maxWidth: 350 }}>
        <div
          style={{
            width: 56,
            height: 56,
            margin: '0 auto 12px',
            borderRadius: 18,
            background: isRewarded
              ? 'linear-gradient(135deg, #10B981, #059669)'
              : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Tv size={28} color="#FFF" />
        </div>

        <h3 style={{ fontSize: 19, fontWeight: 900, marginBottom: 6 }}>
          {isRewarded ? t('adSimRewardedTitle') : t('adSimInterstitialTitle')}
        </h3>
        <p style={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.45, marginBottom: 18 }}>
          {t('adSimDesc')}
        </p>

        {secondsLeft > 0 ? (
          <div
            style={{
              padding: '12px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.08)',
              fontSize: 14,
              fontWeight: 800,
              color: '#FDE047',
            }}
          >
            {t('adSimWait').replace('{s}', String(secondsLeft))}
          </div>
        ) : (
          <button
            onClick={() => onFinish(true)}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 15,
              background: 'linear-gradient(135deg, #34D399, #059669)',
              color: '#FFF',
              fontSize: 15,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={18} />
            <span>{isRewarded ? t('adSimClose') : t('adSimSkip')}</span>
          </button>
        )}

        {isRewarded && secondsLeft > 0 && (
          <button
            onClick={() => onFinish(false)}
            style={{
              marginTop: 10,
              background: 'transparent',
              color: '#94A3B8',
              fontSize: 12,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <X size={13} />
            <span>{t('cancel')}</span>
          </button>
        )}
      </div>
    </div>
  );
};
