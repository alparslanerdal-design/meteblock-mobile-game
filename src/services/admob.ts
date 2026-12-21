import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  type BannerAdOptions,
  type AdOptions,
  type RewardAdOptions,
} from '@capacitor-community/admob';
import { ADMOB_IDS, AD_PACING, USE_LIVE_ADS } from '../config/monetization';

export type SimulatedAdRequest = {
  type: 'rewarded' | 'interstitial';
  resolve: (completed: boolean) => void;
};

type WebAdSimulatorHandler = (req: SimulatedAdRequest) => void;

class AdMobService {
  private initialized = false;
  private bannerVisible = false;
  private lastInterstitialAt = 0;
  private webSimulator: WebAdSimulatorHandler | null = null;

  public registerWebSimulator(handler: WebAdSimulatorHandler) {
    this.webSimulator = handler;
  }

  private getPlatformIds() {
    const platform = Capacitor.getPlatform();
    return platform === 'ios' ? ADMOB_IDS.ios : ADMOB_IDS.android;
  }

  async initialize(adFree: boolean): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (!Capacitor.isNativePlatform()) {
      return;
    }

    try {
      await AdMob.initialize({
        initializeForTesting: !USE_LIVE_ADS,
      });

      // iOS App Tracking Transparency (ATT) prompt when available
      if (Capacitor.getPlatform() === 'ios') {
        const status = await AdMob.trackingAuthorizationStatus().catch(() => null);
        if (status && status.status === 'notDetermined') {
          await AdMob.requestTrackingAuthorization().catch(() => {});
        }
      }

      // Preload rewarded & interstitial ads for instant display
      await this.preloadRewarded();
      if (!adFree) {
        await this.preloadInterstitial();
        await this.showBanner();
      }
    } catch (err) {
      console.warn('[AdMob] Init warning:', err);
    }
  }

  async showBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform() || this.bannerVisible) return;
    try {
      const options: BannerAdOptions = {
        adId: this.getPlatformIds().banner,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: !USE_LIVE_ADS,
      };
      await AdMob.showBanner(options);
      this.bannerVisible = true;
    } catch (err) {
      console.warn('[AdMob] Banner error:', err);
    }
  }

  async hideBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform() || !this.bannerVisible) return;
    try {
      await AdMob.hideBanner();
      this.bannerVisible = false;
    } catch (err) {
      console.warn('[AdMob] Hide banner error:', err);
    }
  }

  private async preloadInterstitial(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const options: AdOptions = {
        adId: this.getPlatformIds().interstitial,
        isTesting: !USE_LIVE_ADS,
      };
      await AdMob.prepareInterstitial(options);
    } catch {
      // Will retry next trigger
    }
  }

  private async preloadRewarded(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const options: RewardAdOptions = {
        adId: this.getPlatformIds().rewarded,
        isTesting: !USE_LIVE_ADS,
      };
      await AdMob.prepareRewardVideoAd(options);
    } catch {
      // Will retry next trigger
    }
  }

  /**
   * Smart Interstitial: Respects Ad-Free status, skips first game, enforces 90s cooldown.
   */
  async showInterstitialIfEligible(adFree: boolean, gamesPlayed: number): Promise<boolean> {
    if (adFree) return false;
    if (gamesPlayed < AD_PACING.minGamesBeforeInterstitial) return false;

    const now = Date.now();
    if (now - this.lastInterstitialAt < AD_PACING.interstitialCooldownMs) {
      return false;
    }

    this.lastInterstitialAt = now;

    if (!Capacitor.isNativePlatform()) {
      if (!this.webSimulator) return false;
      return new Promise<boolean>((resolve) => {
        this.webSimulator?.({ type: 'interstitial', resolve });
      });
    }

    try {
      await AdMob.showInterstitial();
      this.preloadInterstitial();
      return true;
    } catch {
      this.preloadInterstitial();
      return false;
    }
  }

  /**
   * Rewarded Video Ad: Highest eCPM placement (Revive, Free Booster, 2x Daily Bonus, Free Theme).
   * Returns true ONLY if the player completed the ad and earned the reward.
   */
  async showRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      if (!this.webSimulator) return true;
      return new Promise<boolean>((resolve) => {
        this.webSimulator?.({ type: 'rewarded', resolve });
      });
    }

    try {
      await this.preloadRewarded();
      const rewardItem = await AdMob.showRewardVideoAd();
      this.preloadRewarded();
      return Boolean(rewardItem && rewardItem.amount > 0);
    } catch (err) {
      console.warn('[AdMob] Rewarded error:', err);
      this.preloadRewarded();
      return false;
    }
  }
}

export const adMobService = new AdMobService();
