import React from 'react';
import { Bomb, RefreshCw, Undo2, PlayCircle } from 'lucide-react';
import type { BoosterCounts } from '../game/types';
import type { TranslationKey } from '../config/i18n';
import { BOOSTER_COIN_COST } from '../config/monetization';

interface BoosterBarProps {
  boosters: BoosterCounts;
  coins: number;
  bombMode: boolean;
  canUndo: boolean;
  t: (k: TranslationKey) => string;
  onUseUndo: () => void;
  onToggleBomb: () => void;
  onUseRefresh: () => void;
}

export const BoosterBar: React.FC<BoosterBarProps> = ({
  boosters,
  coins,
  bombMode,
  canUndo,
  t,
  onUseUndo,
  onToggleBomb,
  onUseRefresh,
}) => {
  if (bombMode) {
    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderRadius: 16,
          background: 'rgba(244, 63, 94, 0.18)',
          border: '1px solid rgba(251, 113, 133, 0.55)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#FECDD3' }}>
          <Bomb size={18} color="#FB7185" />
          <span>{t('bombHint')}</span>
        </div>
        <button
          onClick={onToggleBomb}
          style={{
            padding: '6px 12px',
            borderRadius: 10,
            background: 'rgba(255,255,255,0.14)',
            color: '#FFF',
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          {t('cancel')}
        </button>
      </div>
    );
  }

  const items = [
    {
      key: 'undo' as const,
      label: t('undo'),
      count: boosters.undo,
      cost: BOOSTER_COIN_COST.undo,
      icon: <Undo2 size={18} color="#7DD3FC" />,
      disabled: !canUndo,
      onClick: onUseUndo,
    },
    {
      key: 'bomb' as const,
      label: t('bomb'),
      count: boosters.bomb,
      cost: BOOSTER_COIN_COST.bomb,
      icon: <Bomb size={18} color="#FB7185" />,
      disabled: false,
      onClick: onToggleBomb,
    },
    {
      key: 'refresh' as const,
      label: t('refresh'),
      count: boosters.refresh,
      cost: BOOSTER_COIN_COST.refresh,
      icon: <RefreshCw size={18} color="#5EEAD4" />,
      disabled: false,
      onClick: onUseRefresh,
    },
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8,
      }}
    >
      {items.map((item) => {
        const useAd = item.count === 0 && coins < item.cost;
        return (
          <button
            key={item.key}
            onClick={item.onClick}
            disabled={item.disabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '9px 8px',
              borderRadius: 15,
              background: 'rgba(255, 255, 255, 0.065)',
              border: '1px solid rgba(255, 255, 255, 0.11)',
              color: '#F8FAFC',
              opacity: item.disabled ? 0.45 : 1,
              position: 'relative',
            }}
          >
            {item.icon}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.1 }}>{item.label}</div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: item.count > 0 ? '#A7F3D0' : useAd ? '#FDE047' : '#FCD34D',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  marginTop: 2,
                }}
              >
                {item.count > 0 ? (
                  <span>×{item.count}</span>
                ) : useAd ? (
                  <>
                    <PlayCircle size={11} />
                    <span>{t('freeAd')}</span>
                  </>
                ) : (
                  <span>🪙 {item.cost}</span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
