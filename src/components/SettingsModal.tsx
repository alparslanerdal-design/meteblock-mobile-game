import React from 'react';
import { ExternalLink, Globe, RotateCcw, RefreshCw, Vibrate, Volume2, VolumeX, X } from 'lucide-react';
import type { Lang, TranslationKey } from '../config/i18n';
import { PRIVACY_POLICY_URL } from '../config/monetization';

interface SettingsModalProps {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  lang: Lang;
  t: (k: TranslationKey) => string;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onToggleLang: () => void;
  onRestorePurchases: () => Promise<void>;
  onNewGame: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  soundEnabled,
  hapticsEnabled,
  lang,
  t,
  onToggleSound,
  onToggleHaptics,
  onToggleLang,
  onRestorePurchases,
  onNewGame,
  onClose,
}) => {
  const rowStyle: React.CSSProperties = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    borderRadius: 15,
    background: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.09)',
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: 700,
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ fontSize: 21, fontWeight: 900 }}>{t('settings')}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <button style={rowStyle} onClick={onToggleSound}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {soundEnabled ? <Volume2 size={18} color="#5EEAD4" /> : <VolumeX size={18} color="#94A3B8" />}
              {t('sound')}
            </span>
            <span style={{ color: soundEnabled ? '#34D399' : '#94A3B8' }}>
              {soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button style={rowStyle} onClick={onToggleHaptics}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Vibrate size={18} color={hapticsEnabled ? '#A78BFA' : '#94A3B8'} />
              {t('haptics')}
            </span>
            <span style={{ color: hapticsEnabled ? '#34D399' : '#94A3B8' }}>
              {hapticsEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button style={rowStyle} onClick={onToggleLang}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Globe size={18} color="#7DD3FC" />
              {t('language')}
            </span>
            <span style={{ color: '#FDE047', fontWeight: 900 }}>
              {lang === 'tr' ? 'Türkçe 🇹🇷' : 'English 🇬🇧'}
            </span>
          </button>

          <button
            style={rowStyle}
            onClick={() => {
              onNewGame();
              onClose();
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <RefreshCw size={18} color="#FB7185" />
              {t('newGame')}
            </span>
          </button>

          <button style={rowStyle} onClick={onRestorePurchases}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <RotateCcw size={18} color="#FCD34D" />
              {t('restorePurchases')}
            </span>
          </button>

          <a
            href={PRIVACY_POLICY_URL}
            target="_blank"
            rel="noreferrer"
            style={{ ...rowStyle, textDecoration: 'none' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ExternalLink size={18} color="#94A3B8" />
              {t('privacyPolicy')}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
