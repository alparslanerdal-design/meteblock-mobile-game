import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Generates ALL store-ready PNG graphics AND replaces default Capacitor Android/iOS
 * launcher icons & splash screens with crisp MeteBlock artwork.
 *
 * - Apple App Store strictly requires opaque (no alpha) 1024x1024 PNG icons.
 * - Google Play Console requires 512x512 PNG icon & 1024x500 PNG Feature Graphic.
 */

const ICON_SVG = path.resolve('assets/icon-only.svg');
const FEATURE_SVG = path.resolve('assets/feature-graphic.svg');
const SPLASH_SVG = path.resolve('assets/splash.svg');
const BG_COLOR = '#150E32';

fs.mkdirSync(path.resolve('store/assets'), { recursive: true });

async function renderIcon(dest, size, opaque = true) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let img = sharp(ICON_SVG, { density: 300 }).resize(size, size);
  if (opaque) {
    img = img.flatten({ background: BG_COLOR });
  }
  await img.png().toFile(dest);
}

async function renderSplash(dest, width, height) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(SPLASH_SVG, { density: 220 })
    .resize(width, height, { fit: 'cover', position: 'center' })
    .flatten({ background: BG_COLOR })
    .png()
    .toFile(dest);
}

async function main() {
  // 1. Store Upload Graphics
  await renderIcon(path.resolve('store/assets/app-icon-1024x1024.png'), 1024, true);
  await renderIcon(path.resolve('store/assets/play-icon-512x512.png'), 512, true);
  await sharp(FEATURE_SVG, { density: 300 })
    .resize(1024, 500)
    .flatten({ background: BG_COLOR })
    .png()
    .toFile(path.resolve('store/assets/feature-graphic-1024x500.png'));
  await renderSplash(path.resolve('store/assets/splash-2732x2732.png'), 2732, 2732);
  console.log('✓ Generated store/assets/ PNG icons, feature graphic & splash');

  // 2. Native Android Launcher Icons
  const androidDensities = [
    { dir: 'mipmap-mdpi', icon: 48, fg: 108 },
    { dir: 'mipmap-hdpi', icon: 72, fg: 162 },
    { dir: 'mipmap-xhdpi', icon: 96, fg: 216 },
    { dir: 'mipmap-xxhdpi', icon: 144, fg: 324 },
    { dir: 'mipmap-xxxhdpi', icon: 192, fg: 432 },
  ];

  for (const d of androidDensities) {
    const base = path.resolve('android/app/src/main/res', d.dir);
    await renderIcon(path.join(base, 'ic_launcher.png'), d.icon, true);
    await renderIcon(path.join(base, 'ic_launcher_round.png'), d.icon, true);
    await renderIcon(path.join(base, 'ic_launcher_foreground.png'), d.fg, false);
  }

  // Update Android adaptive icon background color to match MeteBlock
  const icBgPath = path.resolve('android/app/src/main/res/values/ic_launcher_background.xml');
  if (fs.existsSync(icBgPath)) {
    fs.writeFileSync(
      icBgPath,
      `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#150E32</color>\n</resources>\n`,
      'utf8'
    );
  }

  // Native Android Splash Screens
  const androidSplashes = [
    { dir: 'drawable', w: 480, h: 800 },
    { dir: 'drawable-port-mdpi', w: 320, h: 480 },
    { dir: 'drawable-port-hdpi', w: 480, h: 800 },
    { dir: 'drawable-port-xhdpi', w: 720, h: 1280 },
    { dir: 'drawable-port-xxhdpi', w: 960, h: 1600 },
    { dir: 'drawable-port-xxxhdpi', w: 1280, h: 1920 },
    { dir: 'drawable-land-mdpi', w: 480, h: 320 },
    { dir: 'drawable-land-hdpi', w: 800, h: 480 },
    { dir: 'drawable-land-xhdpi', w: 1280, h: 720 },
    { dir: 'drawable-land-xxhdpi', w: 1600, h: 960 },
    { dir: 'drawable-land-xxxhdpi', w: 1920, h: 1280 },
  ];

  for (const s of androidSplashes) {
    await renderSplash(
      path.resolve('android/app/src/main/res', s.dir, 'splash.png'),
      s.w,
      s.h
    );
  }
  console.log('✓ Replaced all native Android icons & splash screens with MeteBlock artwork');

  // 3. Native iOS AppIcon (opaque 1024x1024 required by Apple) & Splash Screens
  const iosIconDest = path.resolve(
    'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'
  );
  await renderIcon(iosIconDest, 1024, true);

  const iosSplashDir = path.resolve('ios/App/App/Assets.xcassets/Splash.imageset');
  for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
    await renderSplash(path.join(iosSplashDir, name), 2732, 2732);
  }
  console.log('✓ Replaced native iOS AppIcon & Splash screens with MeteBlock artwork');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
