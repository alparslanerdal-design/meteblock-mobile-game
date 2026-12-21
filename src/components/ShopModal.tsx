import React, { useState } from 'react';
import { Check, Coins, Crown, RotateCcw, ShieldOff, Sparkles, X } from 'lucide-react';
import { IAP_PRODUCTS, type IapProductId, type StoreProduct } from '../config/monetization';
import type { Lang, TranslationKey } from '../config/i18n';
import { iapService } from '../services/iap';

interface ShopModalProps {
  lang: Lang;
  adFree: boolean;
  starterPackOwned: boolean;
  t: (k: TranslationKey) => string;
  onBuy: (productId: IapProductId) => Promise<void>;
  onRestore: () => Promise<void>;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  lang,
  adFree,
  starterPackOwned,
  t,
  onBuy,
  onRestore,
  onClose,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  const getTitle = (p: StoreProduct) => {
    if (p.id === 'meteblock_remove_ads') return t('removeAdsTitle');
    if (p.id === 'meteblock_starter_pack') return t('starterPackTitle');
    return t('coinsPackTitle').replace('{n}', (p.coins || 0).toLocaleString());
  };

  const getDesc = (p: StoreProduct) => {
    if (p.id === 'meteblock_remove_ads') return t('removeAdsDesc');
    if (p.id === 'meteblock_starter_pack') return t('starterPackDesc');
    return t('coinsPackDesc');
  };

  const isOwned = (p: StoreProduct) => {
    if (p.id === 'meteblock_remove_ads') return adFree;
    if (p.id === 'meteblock_starter_pack') return starterPackOwned;
    return false;
  };

  const handleBuy = async (id: IapProductId) => {
    setBusyId(id);
    try {
      await onBuy(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <h2 style={{ fontSize: 21, fontWeight: 900 }}>{t('shopTitle')}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 13, color: '#C4B5FD', marginBottom: 14 }}>{t('shopSubtitle')}</p>

        {adFree && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 12px',
              borderRadius: 14,
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              color: '#6EE7B7',
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            <Check size={16} />
            <span>{t('adFreeActive')}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {IAP_PRODUCTS.map((product) => {
            const owned = isOwned(product);
            const highlight = product.id === 'meteblock_starter_pack';
            const price = iapService.getPriceLabel(product, lang);

            return (
              <div
                key={product.id}
                style={{
                  position: 'relative',
                  padding: '13px 14px',
                  borderRadius: 18,
                  background: highlight
                    ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.24) 0%, rgba(236, 72, 153, 0.2) 100%)'
                    : 'rgba(255, 255, 255, 0.06)',
                  border: highlight
                    ? '1.5px solid rgba(251, 191, 36, 0.65)'
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                {product.badgeKey && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -9,
                      left: 12,
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 10,
                      fontWeight: 900,
                      letterSpacing: 0.4,
                      background: highlight ? '#F59E0B' : '#8B5CF6',
                      color: highlight ? '#1E1033' : '#FFF',
                    }}
                  >
                    {t(product.badgeKey)}
                  </span>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 13,
                      background: 'rgba(255,255,255,0.09)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {product.id === 'meteblock_starter_pack' ? (
                      <Crown size={20} color="#FBBF24" />
                    ) : product.id === 'meteblock_remove_ads' ? (
                      <ShieldOff size={20} color="#34D399" />
                    ) : (
                      <Coins size={20} color="#FDE047" />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{getTitle(product)}</div>
                    <div style={{ fontSize: 11, color: '#CBD5E1', marginTop: 2, lineHeight: 1.3 }}>
                      {getDesc(product)}
                    </div>
                  </div>
                </div>

                <button
                  disabled={owned || busyId !== null}
                  onClick={() => handleBuy(product.id)}
                  style={{
                    padding: '9px 13px',
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 900,
                    whiteSpace: 'nowrap',
                    background: owned
                      ? 'rgba(52, 211, 153, 0.2)'
                      : highlight
                        ? 'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)'
                        : 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    color: owned ? '#6EE7B7' : highlight ? '#1C1033' : '#FFFFFF',
                    opacity: busyId === product.id ? 0.6 : 1,
                  }}
                >
                  {owned ? t('owned') : price}
                </button>
              </div>
            );
          })}
        </div>

        {/* Apple & Google required Restore Purchases button */}
        <button
          onClick={async () => {
            setBusyId('restore');
            try {
              await onRestore();
            } finally {
              setBusyId(null);
            }
          }}
          disabled={busyId !== null}
          style={{
            width: '100%',
            marginTop: 14,
            padding: '11px',
            borderRadius: 14,
            background: 'rgba(255, 255, 255, 0.07)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#E2E8F0',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <RotateCcw size={15} />
          <span>{t('restorePurchases')}</span>
        </button>

        <div
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            fontSize: 11,
            color: '#94A3B8',
          }}
        >
          <Sparkles size={12} />
          <span>Google Play Billing & Apple StoreKit Ready</span>
        </div>
      </div>
    </div>
  );
};
