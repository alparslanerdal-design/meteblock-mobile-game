/**
 * Central Monetization Configuration (Google AdMob + RevenueCat IAP)
 *
 * IMPORTANT:
 * - Official Google AdMob TEST IDs are used by default so your AdMob account
 *   can never be suspended for invalid traffic during development.
 * - Before publishing to Google Play & Apple App Store, set VITE_USE_LIVE_ADS=true
 *   and fill your real AdMob & RevenueCat keys in `.env.local` (or GitHub Secrets).
 */

export const USE_LIVE_ADS = import.meta.env.VITE_USE_LIVE_ADS === 'true';

// Official Google AdMob Test Unit IDs (safe for testing on real devices)
const GOOGLE_TEST_ADS = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
};

export const ADMOB_IDS = {
  android: {
    banner: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_ANDROID_BANNER || 'ca-app-pub-1049009280453940/3952272464'
      : GOOGLE_TEST_ADS.android.banner,
    interstitial: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_ANDROID_INTERSTITIAL || 'ca-app-pub-1049009280453940/5979670004'
      : GOOGLE_TEST_ADS.android.interstitial,
    rewarded: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_ANDROID_REWARDED || 'ca-app-pub-1049009280453940/4613104672'
      : GOOGLE_TEST_ADS.android.rewarded,
  },
  ios: {
    banner: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_IOS_BANNER || 'ca-app-pub-1049009280453940/7101179980'
      : GOOGLE_TEST_ADS.ios.banner,
    interstitial: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_IOS_INTERSTITIAL || 'ca-app-pub-1049009280453940/3321717072'
      : GOOGLE_TEST_ADS.ios.interstitial,
    rewarded: USE_LIVE_ADS
      ? import.meta.env.VITE_ADMOB_IOS_REWARDED || 'ca-app-pub-1049009280453940/6909608298'
      : GOOGLE_TEST_ADS.ios.rewarded,
  },
};

// Smart pacing rules to maximize eCPM without hurting player retention
export const AD_PACING = {
  // Never show an interstitial on the user's very first game over
  minGamesBeforeInterstitial: 2,
  // Minimum 90 seconds between interstitial ads
  interstitialCooldownMs: 90_000,
};

export const REVENUECAT_KEYS = {
  android: import.meta.env.VITE_REVENUECAT_ANDROID_KEY || '',
  ios: import.meta.env.VITE_REVENUECAT_IOS_KEY || '',
};

export const PRIVACY_POLICY_URL =
  import.meta.env.VITE_PRIVACY_POLICY_URL ||
  'https://alparslanerdal-design.github.io/meteblock-mobile-game/privacy-policy.html';

export type IapProductId =
  | 'meteblock_remove_ads'
  | 'meteblock_starter_pack'
  | 'meteblock_coins_500'
  | 'meteblock_coins_1500'
  | 'meteblock_coins_5000';

export interface StoreProduct {
  id: IapProductId;
  type: 'non_consumable' | 'consumable';
  fallbackPriceTr: string;
  fallbackPriceEn: string;
  badgeKey?: 'bestValue' | 'popular' | 'oneTime';
  coins?: number;
  bombs?: number;
  refreshes?: number;
  undos?: number;
  removesAds?: boolean;
}

export const IAP_PRODUCTS: StoreProduct[] = [
  {
    id: 'meteblock_starter_pack',
    type: 'non_consumable',
    fallbackPriceTr: '₺149,99',
    fallbackPriceEn: '$4.99',
    badgeKey: 'bestValue',
    removesAds: true,
    coins: 500,
    bombs: 5,
    refreshes: 5,
    undos: 5,
  },
  {
    id: 'meteblock_remove_ads',
    type: 'non_consumable',
    fallbackPriceTr: '₺89,99',
    fallbackPriceEn: '$2.99',
    badgeKey: 'oneTime',
    removesAds: true,
  },
  {
    id: 'meteblock_coins_500',
    type: 'consumable',
    fallbackPriceTr: '₺29,99',
    fallbackPriceEn: '$0.99',
    coins: 500,
  },
  {
    id: 'meteblock_coins_1500',
    type: 'consumable',
    fallbackPriceTr: '₺74,99',
    fallbackPriceEn: '$2.49',
    badgeKey: 'popular',
    coins: 1500,
  },
  {
    id: 'meteblock_coins_5000',
    type: 'consumable',
    fallbackPriceTr: '₺199,99',
    fallbackPriceEn: '$6.99',
    coins: 5000,
  },
];

export const BOOSTER_COIN_COST = {
  undo: 60,
  bomb: 100,
  refresh: 80,
};
