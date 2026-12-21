import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';
import {
  IAP_PRODUCTS,
  REVENUECAT_KEYS,
  type IapProductId,
  type StoreProduct,
} from '../config/monetization';

export interface PurchaseResult {
  success: boolean;
  product?: StoreProduct;
  cancelled?: boolean;
  error?: string;
}

class IapService {
  private initialized = false;
  private localizedPrices: Partial<Record<IapProductId, string>> = {};

  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (!Capacitor.isNativePlatform()) return;

    const platform = Capacitor.getPlatform();
    const apiKey = platform === 'ios' ? REVENUECAT_KEYS.ios : REVENUECAT_KEYS.android;
    if (!apiKey || apiKey.includes('REPLACE_WITH')) {
      console.warn('[IAP] RevenueCat API key not configured yet.');
      return;
    }

    try {
      await Purchases.setLogLevel({ level: LOG_LEVEL.WARN });
      await Purchases.configure({ apiKey });
      const offerings = await Purchases.getOfferings();
      const packages = offerings.current?.availablePackages || [];
      for (const pkg of packages) {
        const id = pkg.product.identifier as IapProductId;
        if (pkg.product.priceString) {
          this.localizedPrices[id] = pkg.product.priceString;
        }
      }
    } catch (err) {
      console.warn('[IAP] Init warning:', err);
    }
  }

  getPriceLabel(product: StoreProduct, lang: 'tr' | 'en'): string {
    return (
      this.localizedPrices[product.id] ||
      (lang === 'tr' ? product.fallbackPriceTr : product.fallbackPriceEn)
    );
  }

  async purchase(productId: IapProductId): Promise<PurchaseResult> {
    const product = IAP_PRODUCTS.find((p) => p.id === productId);
    if (!product) return { success: false, error: 'Product not found' };

    // Web preview simulation so user can test full IAP UX in browser
    if (!Capacitor.isNativePlatform()) {
      await new Promise((r) => setTimeout(r, 350));
      return { success: true, product };
    }

    try {
      const offerings = await Purchases.getOfferings();
      const targetPkg = offerings.current?.availablePackages.find(
        (pkg) => pkg.product.identifier === productId
      );
      if (!targetPkg) {
        return { success: false, error: 'Store package unavailable' };
      }
      await Purchases.purchasePackage({ aPackage: targetPkg });
      return { success: true, product };
    } catch (err: unknown) {
      const e = err as { userCancelled?: boolean; message?: string };
      if (e?.userCancelled) {
        return { success: false, cancelled: true };
      }
      return { success: false, error: e?.message || 'Purchase failed' };
    }
  }

  /**
   * Required by Apple App Store Review Guidelines 3.1.1!
   */
  async restorePurchases(): Promise<{ adFree: boolean; starterPackOwned: boolean }> {
    if (!Capacitor.isNativePlatform()) {
      return { adFree: false, starterPackOwned: false };
    }
    try {
      const { customerInfo } = await Purchases.restorePurchases();
      const activeEntitlements = customerInfo.entitlements.active || {};
      const adFree = Boolean(activeEntitlements['remove_ads'] || activeEntitlements['ad_free']);
      const starterPackOwned = Boolean(activeEntitlements['starter_pack']);
      return { adFree, starterPackOwned };
    } catch {
      return { adFree: false, starterPackOwned: false };
    }
  }
}

export const iapService = new IapService();
