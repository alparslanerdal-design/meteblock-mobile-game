import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

class HapticsService {
  public enabled = true;

  async light() {
    if (!this.enabled) return;
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
  }

  async medium() {
    if (!this.enabled) return;
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(18);
    }
  }

  async success() {
    if (!this.enabled) return;
    if (Capacitor.isNativePlatform()) {
      await Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([15, 30, 25]);
    }
  }
}

export const haptics = new HapticsService();
