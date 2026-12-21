import React from 'react';
import { Check, PlayCircle, X } from 'lucide-react';
import { GAME_THEMES, type ThemeId } from '../config/themes';
import type { Lang, TranslationKey } from '../config/i18n';

interface ThemesModalProps {
  lang: Lang;
  coins: number;
  activeTheme: ThemeId;
  unlockedThemes: ThemeId[];
  t: (k: TranslationKey) => string;
  onSelectTheme: (id: ThemeId) => void;
  onUnlockWithCoins: (id: ThemeId, cost: number) => void;
  onUnlockWithAd: (id: ThemeId) => Promise<void>;
  onClose: () => void;
}

export const ThemesModal: React.FC<ThemesModalProps> = ({
  lang,
  coins,
  activeTheme,
  unlockedThemes,
  t,
  onSelectTheme,
  onUnlockWithCoins,
  onUnlockWithAd,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <h2 style={{ fontSize: 21, fontWeight: 900 }}>{t('themesTitle')}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 13, color: '#C4B5FD', marginBottom: 14 }}>{t('themesSubtitle')}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {GAME_THEMES.map((item) => {
            const unlocked = unlockedThemes.includes(item.id);
            const active = activeTheme === item.id;
            return (
              <div
                key={item.id}
                style={{
                  padding: 13,
                  borderRadius: 18,
                  background: item.bgGradient,
                  border: active
                    ? '2px solid #FDE047'
                    : '1px solid rgba(255, 255, 255, 0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>
                    {lang === 'tr' ? item.nameTr : item.nameEn}
                  </div>
                  <div style={{ display: 'flex', gap: 5, marginTop: 7 }}>
                    {item.palette.slice(0, 5).map((bg, idx) => (
                      <span
                        key={idx}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 5,
                          background: bg,
                          display: 'inline-block',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {unlocked ? (
                  <button
                    onClick={() => onSelectTheme(item.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 12,
                      background: active ? '#FDE047' : 'rgba(255,255,255,0.16)',
                      color: active ? '#1C1033' : '#FFF',
                      fontWeight: 800,
                      fontSize: 13,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    {active && <Check size={14} />}
                    <span>{active ? t('activeTheme') : t('useTheme')}</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <button
                      onClick={() => onUnlockWithCoins(item.id, item.costCoins)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 10,
                        background:
                          coins >= item.costCoins
                            ? 'linear-gradient(135deg, #FDE047, #F59E0B)'
                            : 'rgba(255,255,255,0.12)',
                        color: coins >= item.costCoins ? '#1C1033' : '#CBD5E1',
                        fontWeight: 800,
                        fontSize: 12,
                      }}
                    >
                      🪙 {item.costCoins}
                    </button>
                    <button
                      onClick={() => onUnlockWithAd(item.id)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, #10B981, #059669)',
                        color: '#FFF',
                        fontWeight: 800,
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <PlayCircle size={13} />
                      <span>{t('watchAdUnlock')}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
