import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const RAW_SHOT =
  'C:/Users/ALP/.gemini/antigravity/brain/88a396c4-99ab-44e3-aeab-d7b9e77a4000/browser_evidence/a0446312-3d63-4052-8365-7e0bdadd9ffa/final_step_30.png';

const GP_DIR = path.resolve('store/screenshots/google-play');
const IOS_DIR = path.resolve('store/screenshots/app-store-6.7');
fs.mkdirSync(GP_DIR, { recursive: true });
fs.mkdirSync(IOS_DIR, { recursive: true });

function makeBgSvg(w, h, title, subtitle, bg1, bg2, badge) {
  const titleSize = Math.round(w * 0.068);
  const subSize = Math.round(w * 0.036);
  const badgeSize = Math.round(w * 0.028);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <linearGradient id="tgrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="70%" stop-color="#FDE68A"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <circle cx="${w * 0.85}" cy="${h * 0.14}" r="${w * 0.36}" fill="#8B5CF6" fill-opacity="0.22"/>
  <circle cx="${w * 0.15}" cy="${h * 0.85}" r="${w * 0.32}" fill="#EC4899" fill-opacity="0.16"/>
  <rect x="${w * 0.25}" y="${h * 0.042}" width="${w * 0.5}" height="${h * 0.034}" rx="${h * 0.017}" fill="#F59E0B" fill-opacity="0.2" stroke="#FBBF24" stroke-opacity="0.55" stroke-width="2"/>
  <text x="${w / 2}" y="${h * 0.065}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${badgeSize}" font-weight="800" fill="#FDE68A">${badge}</text>
  <text x="${w / 2}" y="${h * 0.125}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${titleSize}" font-weight="900" fill="url(#tgrad)">${title}</text>
  <text x="${w / 2}" y="${h * 0.162}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${subSize}" font-weight="600" fill="#DDD6FE">${subtitle}</text>
</svg>`);
}

function makeThemesCardSvg(w, h) {
  const padX = Math.round(w * 0.08);
  const cardW = w - padX * 2;
  const cardH = Math.round(h * 0.145);
  const gap = Math.round(h * 0.024);
  const startY = Math.round(h * 0.22);
  const themes = [
    { name: 'Gece Parıltısı • Midnight Glow', c1: '#2B1D5E', c2: '#15102C', dots: ['#FF7E9D', '#FDE047', '#5EEAD4', '#7DD3FC', '#C4B5FD'] },
    { name: 'Sakura Huzuru • Sakura Cozy', c1: '#4A1942', c2: '#27102B', dots: ['#FDA4AF', '#EC4899', '#FDE68A', '#A855F7', '#2DD4BF'] },
    { name: 'Okyanus Esintisi • Ocean Breeze', c1: '#0E3A5D', c2: '#09203A', dots: ['#67E8F9', '#2563EB', '#5EEAD4', '#FDE047', '#FB7185'] },
    { name: 'Altın Ahşap • Golden Wood', c1: '#432818', c2: '#25150C', dots: ['#FDE68A', '#EA580C', '#10B981', '#EF4444', '#F59E0B'] },
  ];
  const cards = themes
    .map((t, i) => {
      const y = startY + i * (cardH + gap);
      const dots = t.dots
        .map((d, j) => `<rect x="${padX + 44 + j * Math.round(w * 0.11)}" y="${y + Math.round(cardH * 0.48)}" width="${Math.round(w * 0.085)}" height="${Math.round(w * 0.085)}" rx="18" fill="${d}"/>`)
        .join('');
      return `
      <rect x="${padX}" y="${y}" width="${cardW}" height="${cardH}" rx="34" fill="${t.c1}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="3"/>
      <text x="${padX + 44}" y="${y + Math.round(cardH * 0.34)}" font-family="Segoe UI, Arial, sans-serif" font-size="${Math.round(w * 0.042)}" font-weight="800" fill="#FFFFFF">${t.name}</text>
      ${dots}`;
    })
    .join('');

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cards}</svg>`);
}

function makeBoostersCardSvg(w, h) {
  const padX = Math.round(w * 0.08);
  const cardW = w - padX * 2;
  const cardH = Math.round(h * 0.15);
  const gap = Math.round(h * 0.025);
  const startY = Math.round(h * 0.22);
  const items = [
    { icon: '💣', title: '3x3 Bomba • Area Bomb', desc: 'Sıkıştığında 3x3 alanı tek dokunuşla temizle!', color: '#F43F5E' },
    { icon: '↩️', title: 'Geri Al • Smart Undo', desc: 'Son hamleni geri al, stratejini yeniden kur.', color: '#38BDF8' },
    { icon: '🔄', title: 'Yenile • Piece Refresh', desc: 'Yeni 3 blok getir, rekor serini sürdür!', color: '#14B8A6' },
    { icon: '🎁', title: 'Günlük Ödül • Daily Bonus', desc: 'Her gün ücretsiz altın kazan, temaları aç!', color: '#F59E0B' },
  ];
  const cards = items
    .map((it, i) => {
      const y = startY + i * (cardH + gap);
      return `
      <rect x="${padX}" y="${y}" width="${cardW}" height="${cardH}" rx="34" fill="#1D1542" stroke="${it.color}" stroke-opacity="0.6" stroke-width="3"/>
      <circle cx="${padX + 90}" cy="${y + cardH / 2}" r="52" fill="${it.color}" fill-opacity="0.22"/>
      <text x="${padX + 175}" y="${y + Math.round(cardH * 0.44)}" font-family="Segoe UI, Arial, sans-serif" font-size="${Math.round(w * 0.044)}" font-weight="900" fill="#FFFFFF">${it.title}</text>
      <text x="${padX + 175}" y="${y + Math.round(cardH * 0.72)}" font-family="Segoe UI, Arial, sans-serif" font-size="${Math.round(w * 0.031)}" font-weight="600" fill="#CBD5E1">${it.desc}</text>`;
    })
    .join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cards}</svg>`);
}

async function renderFramedGameplay(w, h, outFile, title, subtitle, badge) {
  const meta = await sharp(RAW_SHOT).metadata();
  // Crop out bottom 54px web demo banner so store screenshot is spotless
  const cropH = (meta.height || 844) - 54;
  const phoneW = Math.round(w * 0.78);
  const phoneH = Math.round(phoneW * (cropH / (meta.width || 390)));
  const maxPhoneH = Math.round(h * 0.76);
  const finalH = Math.min(phoneH, maxPhoneH);
  const finalW = Math.round(finalH * ((meta.width || 390) / cropH));

  const roundedMask = Buffer.from(
    `<svg width="${finalW}" height="${finalH}"><rect x="0" y="0" width="${finalW}" height="${finalH}" rx="44" ry="44" fill="#fff"/></svg>`
  );

  const croppedGame = await sharp(RAW_SHOT)
    .extract({ left: 0, top: 0, width: meta.width || 390, height: cropH })
    .resize(finalW, finalH, { kernel: 'lanczos3' })
    .composite([{ input: roundedMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const frameW = finalW + 24;
  const frameH = finalH + 24;
  const bezelSvg = Buffer.from(
    `<svg width="${frameW}" height="${frameH}"><rect x="2" y="2" width="${frameW - 4}" height="${frameH - 4}" rx="54" fill="#0B071C" stroke="#8B5CF6" stroke-opacity="0.55" stroke-width="4"/></svg>`
  );

  const leftFrame = Math.round((w - frameW) / 2);
  const topFrame = Math.round(h * 0.2);

  await sharp(makeBgSvg(w, h, title, subtitle, '#1E1445', '#0D0920', badge))
    .composite([
      { input: bezelSvg, left: leftFrame, top: topFrame },
      { input: croppedGame, left: leftFrame + 12, top: topFrame + 12 },
    ])
    .flatten({ background: '#0D0920' })
    .png()
    .toFile(outFile);
}

async function main() {
  const targets = [
    { dir: GP_DIR, w: 1080, h: 1920 },
    { dir: IOS_DIR, w: 1290, h: 2796 },
  ];

  for (const t of targets) {
    await renderFramedGameplay(
      t.w,
      t.h,
      path.join(t.dir, '01-gameplay-tr.png'),
      'Rahatla ve Patlat!',
      'Zaman sınırı yok • Tek elle akıcı keyif',
      'METEBLOCK • ÜCRETSİZ'
    );
    await renderFramedGameplay(
      t.w,
      t.h,
      path.join(t.dir, '02-gameplay-en.png'),
      'Relax. Match. Glow.',
      'Zero timer • Satisfying 8x8 block combos',
      'METEBLOCK • PLAY FREE'
    );
    await sharp(
      makeBgSvg(
        t.w,
        t.h,
        '4 Rahatlatıcı Tema',
        'Tarzını seç, gözünü yormadan oyna',
        '#28154F',
        '#110B26',
        'COZY THEMES'
      )
    )
      .composite([{ input: makeThemesCardSvg(t.w, t.h), left: 0, top: 0 }])
      .flatten({ background: '#110B26' })
      .png()
      .toFile(path.join(t.dir, '03-themes.png'));

    await sharp(
      makeBgSvg(
        t.w,
        t.h,
        'Akıllı Güçlendiriciler',
        'Bomba, Geri Al ve Günlük Altın Ödülleri',
        '#18244D',
        '#0B1026',
        'BOOSTERS &amp; REWARDS'
      )
    )
      .composite([{ input: makeBoostersCardSvg(t.w, t.h), left: 0, top: 0 }])
      .flatten({ background: '#0B1026' })
      .png()
      .toFile(path.join(t.dir, '04-boosters.png'));
  }

  console.log('✓ Rendered 4 Google Play (1080x1920) & 4 App Store (1290x2796) screenshots!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
