# METEBLOCK — Cozy Block & Combo Puzzle (Android & iOS)

Relaxing, trend-aligned 8×8 block puzzle mobile game built with **React + TypeScript + Vite + Capacitor**, featuring full **Google AdMob** monetization and **Google Play / Apple StoreKit In-App Purchases (RevenueCat)**.

## Highlights
- **Zero-stress, high-retention gameplay:** 8×8 glowing gem grid, thumb-lifted smooth drag-and-drop, live line-clear glow previews, streak & multi-line combo multipliers, particle bursts, cozy Web Audio marimba synth, native haptics.
- **Smart Fair Spawner:** Guarantees satisfying flow early while scaling challenge naturally.
- **Boosters & Retention Loops:** 3×3 Bomb, Undo, Piece Refresh, 4 Cozy Themes, 7-Day Daily Login Bonus, Bilingual **TR / EN** support.
- **Maximum-Revenue Monetization Ready:**
  - **AdMob Rewarded Video** (Game Over Revive, Free Boosters, 2× Daily Reward, Free Theme Unlock)
  - **AdMob Smart Interstitial** (90s cooldown, skipped on first run, disabled for Ad-Free buyers)
  - **AdMob Adaptive Banner** (Safe-area anchored, hidden for Ad-Free buyers)
  - **In-App Purchases** (Super Starter Pack, Remove Ads, 3 Coin Packs + Store-required Restore Purchases)
- **Store-Ready Infrastructure:** GitHub Pages legal docs (`docs/privacy-policy.html`, `docs/app-ads.txt`), ASO store listings (`store/`), GitHub Actions Android/iOS workflows (`.github/workflows/`), and `codemagic.yaml` for Mac-free iOS App Store builds.

## Quick Start
```bash
npm install
npm run dev
```

## Build & Sync Native Mobile Projects
```bash
npm run build
npx cap sync
```

See [YAYINLAMA_VE_GELIR_REHBERI.md](./YAYINLAMA_VE_GELIR_REHBERI.md) for the complete Turkish guide to connecting your bank account (AdMob, Google Play Console, App Store Connect) and publishing to both stores.
