// 4:5 (1080×1350) share banner drawn in the browser:
// background photo (or green gradient) → logo on top → Arabic + Bangla + reference → Google Play / website bar.
import { siteConfig } from '@/config/site';

const W = 1080;
const H = 1350;
const PAD = 100;

function fontOf(className) {
  const el = document.createElement('span');
  el.className = className;
  el.style.position = 'absolute';
  el.style.visibility = 'hidden';
  document.body.appendChild(el);
  const family = getComputedStyle(el).fontFamily;
  el.remove();
  return family;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

let assets;
const loadAssets = () => {
  assets ??= Promise.all([loadImage('/logo.svg').catch(() => null), loadImage('/google-play-badge.svg').catch(() => null)]);
  return assets;
};

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

// Centred text, shrinking the font until it fits `maxHeight`. Returns the height used.
function block(ctx, { text, y, family, size, minSize, maxHeight, color, weight = '400', lineHeight = 1.6, rtl = false }) {
  let s = size;
  let lines;
  for (;;) {
    ctx.font = `${weight} ${s}px ${family}`;
    lines = wrap(ctx, text, W - PAD * 2);
    if (lines.length * s * lineHeight <= maxHeight || s <= minSize) break;
    s -= 2;
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + s + i * s * lineHeight));
  ctx.shadowBlur = 0;
  return lines.length * s * lineHeight;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCover(ctx, img) {
  const scale = Math.max(W / img.width, H / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/**
 * Draws the banner on `canvas` (sized 1080×1350).
 * options: { background?: HTMLImageElement, label?, arabic?, bangla?, reference? }
 */
export async function drawBanner(canvas, { background, label, arabic, bangla, reference }) {
  const bn = fontOf('font-bangla');
  const ar = fontOf('arabic');
  const [[logo, badge]] = await Promise.all([loadAssets(), document.fonts.load(`700 40px ${bn}`), document.fonts.load(`400 40px ${ar}`)].map((p) => p.catch(() => null)));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  if (background) {
    drawCover(ctx, background);
  } else {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#04301f');
    bg.addColorStop(0.55, '#005b1f');
    bg.addColorStop(1, '#008c2f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }
  // Darken top, middle and bottom so white text and the logo always read well
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(0,20,10,0.55)');
  shade.addColorStop(0.3, 'rgba(0,20,10,0.35)');
  shade.addColorStop(0.55, 'rgba(0,20,10,0.55)');
  shade.addColorStop(1, 'rgba(0,20,10,0.85)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  // Gold frame
  ctx.strokeStyle = 'rgba(251,191,36,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Logo on a white pill
  let y = 80;
  if (logo) {
    const lw = 360;
    const lh = (lw * 47) / 204;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, (W - lw - 50) / 2, y, lw + 50, lh + 30, 22);
    ctx.fill();
    ctx.drawImage(logo, (W - lw) / 2, y + 15, lw, lh);
    y += lh + 50;
  }
  if (label) {
    ctx.font = `700 32px ${bn}`;
    const w = Math.min(W - 160, ctx.measureText(label).width + 60);
    ctx.fillStyle = 'rgba(120,80,0,0.55)';
    roundRect(ctx, (W - w) / 2, y + 10, w, 58, 29);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.direction = 'ltr';
    ctx.fillText(label, W / 2, y + 50, W - 200);
    y += 90;
  }

  // Text, vertically centred in the space between the header and the bottom bar
  const top = Math.max(y + 40, 430);
  const bottomLimit = H - 230;
  const measure = document.createElement('canvas').getContext('2d');
  const heights = [];
  const blocks = [
    arabic && { text: arabic, family: ar, size: 60, minSize: 34, maxHeight: 360, color: '#fde68a', lineHeight: 1.9, rtl: true, gap: 40 },
    bangla && { text: bangla, family: bn, size: 42, minSize: 26, maxHeight: 420, color: '#ffffff', weight: '700', lineHeight: 1.6, gap: 34 },
    reference && { text: `— ${reference}`, family: bn, size: 32, minSize: 24, maxHeight: 100, color: '#fbbf24', weight: '600', gap: 0 },
  ].filter(Boolean);
  for (const b of blocks) heights.push(block(measure, { ...b, y: 0 }) + b.gap);
  let cursor = Math.max(top, top + (bottomLimit - top - heights.reduce((t, h) => t + h, 0)) / 2);
  blocks.forEach((b, i) => {
    block(ctx, { ...b, y: cursor });
    cursor += heights[i];
  });

  // Bottom bar: Google Play badge + app name + website
  const barY = H - 175;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, 80, barY, W - 160, 100, 24);
  ctx.fill();
  if (badge) ctx.drawImage(badge, 105, barY + 22, 190, 56);
  ctx.textAlign = 'left';
  ctx.direction = 'ltr';
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 30px ${bn}`;
  ctx.fillText(siteConfig.shortName, badge ? 315 : 110, barY + 60);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fbbf24';
  ctx.font = `600 28px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillText(siteConfig.domain, W - 110, barY + 60);
  return canvas;
}

export async function makeBanner(options) {
  const canvas = await drawBanner(document.createElement('canvas'), options);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Share the PNG (phones) or download it (desktop)
export async function shareBlob(blob, filename = 'deen-er-pothe.png', title = siteConfig.name) {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch {
      /* cancelled → fall through to download */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- Quiz certificate (4:5, 1080×1350) ----------

const GOLD = '#b8860b';
const GOLD_LIGHT = '#e9c46a';
const GREEN = '#064e3b';

// Eight-point star (two overlapping squares) used as corner and seal ornaments
function star(ctx, cx, cy, r, { fill, stroke, lineWidth = 2 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  for (const angle of [0, Math.PI / 4]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.rect(-r, -r, r * 2, r * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function centered(ctx, text, y, font, color, maxWidth = W - 240) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.direction = 'ltr';
  ctx.fillText(text, W / 2, y, maxWidth);
}

/**
 * Certificate for the Islamic quiz.
 * options: { name, score, total, level, date (Bangla string), serial }
 */
export async function drawCertificate(canvas, { name, score, total, level, date, serial }) {
  const bn = fontOf('font-bangla');
  const ar = fontOf('arabic');
  const [[logo]] = await Promise.all([loadAssets(), document.fonts.load(`700 40px ${bn}`), document.fonts.load(`700 40px ${ar}`)].map((p) => p.catch(() => null)));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Paper
  const paper = ctx.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H / 2, H * 0.75);
  paper.addColorStop(0, '#fffdf6');
  paper.addColorStop(1, '#f3ead2');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  // Faint star pattern on the paper
  ctx.globalAlpha = 0.05;
  for (let y = 120; y < H; y += 120) for (let x = 120; x < W; x += 120) star(ctx, x, y, 22, { stroke: GREEN, lineWidth: 2 });
  ctx.globalAlpha = 1;

  // Frame: green band, then gold double line
  ctx.lineWidth = 26;
  ctx.strokeStyle = GREEN;
  ctx.strokeRect(13, 13, W - 26, H - 26);
  ctx.lineWidth = 4;
  ctx.strokeStyle = GOLD;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  for (const [x, y] of [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]]) {
    star(ctx, x, y, 22, { fill: '#fffdf6', stroke: GOLD, lineWidth: 3 });
    star(ctx, x, y, 9, { fill: GOLD });
  }

  // Logo
  let y = 120;
  if (logo) {
    const lw = 300;
    const lh = (lw * 47) / 204;
    ctx.drawImage(logo, (W - lw) / 2, y, lw, lh);
    y += lh + 40;
  } else {
    y += 40;
  }

  centered(ctx, 'ইসলামিক নলেজ অলিম্পিয়াড', y + 20, `700 30px ${bn}`, GOLD);
  centered(ctx, 'সম্মাননা সনদ', y + 120, `700 96px ${bn}`, GREEN);
  centered(ctx, 'شهادة تقدير', y + 195, `700 46px ${ar}`, GOLD);

  // Divider with a small star
  y += 240;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, y);
  ctx.lineTo(W / 2 - 30, y);
  ctx.moveTo(W / 2 + 30, y);
  ctx.lineTo(W / 2 + 220, y);
  ctx.stroke();
  star(ctx, W / 2, y, 10, { fill: GOLD });

  centered(ctx, 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে', y + 70, `400 32px ${bn}`, '#475569');

  // Name, shrunk to fit, with a dotted gold underline
  let size = 78;
  ctx.font = `700 ${size}px ${bn}`;
  while (ctx.measureText(name).width > W - 280 && size > 40) {
    size -= 4;
    ctx.font = `700 ${size}px ${bn}`;
  }
  centered(ctx, name, y + 170, `700 ${size}px ${bn}`, '#022c22');
  const nameWidth = Math.min(W - 260, Math.max(360, ctx.measureText(name).width + 80));
  ctx.setLineDash([3, 9]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo((W - nameWidth) / 2, y + 200);
  ctx.lineTo((W + nameWidth) / 2, y + 200);
  ctx.stroke();
  ctx.setLineDash([]);

  // Body text
  ctx.font = `400 32px ${bn}`;
  const body = `“দীন এর পথে” ইসলামিক কুইজ চ্যালেঞ্জে অংশ নিয়ে ${total}টি প্রশ্নের মধ্যে ${score}টির সঠিক উত্তর দিয়েছেন। আল্লাহ তাঁর জ্ঞানে বরকত দান করুন।`;
  wrap(ctx, body, W - 300).forEach((line, i) => centered(ctx, line, y + 270 + i * 50, `400 32px ${bn}`, '#334155'));

  // Score seal
  const sealY = H - 330;
  star(ctx, W / 2, sealY, 92, { fill: GOLD_LIGHT });
  star(ctx, W / 2, sealY, 92, { stroke: GOLD, lineWidth: 3 });
  ctx.beginPath();
  ctx.arc(W / 2, sealY, 78, 0, Math.PI * 2);
  ctx.fillStyle = GREEN;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = GOLD_LIGHT;
  ctx.stroke();
  centered(ctx, 'স্কোর', sealY - 22, `600 24px ${bn}`, GOLD_LIGHT);
  centered(ctx, `${score}/${total}`, sealY + 30, `700 54px ${bn}`, '#ffffff');
  centered(ctx, level, sealY + 140, `700 34px ${bn}`, GREEN);

  // Date and signature columns
  const lineY = H - 150;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  for (const x of [130, W - 430]) {
    ctx.beginPath();
    ctx.moveTo(x, lineY);
    ctx.lineTo(x + 300, lineY);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#022c22';
  ctx.font = `700 28px ${bn}`;
  ctx.fillText(date, 280, lineY - 14);
  ctx.fillText(siteConfig.shortName, W - 280, lineY - 14);
  ctx.fillStyle = '#64748b';
  ctx.font = `400 22px ${bn}`;
  ctx.fillText('তারিখ', 280, lineY + 32);
  ctx.fillText('কর্তৃপক্ষ', W - 280, lineY + 32);

  // Footer
  ctx.font = `600 20px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillStyle = GOLD;
  ctx.fillText(`${siteConfig.domain}  •  ${serial}`, W / 2, H - 82);
  return canvas;
}
