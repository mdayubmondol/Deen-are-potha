// Draws a 4:5 (1080×1350) share image in the browser: green background, Arabic text, Bangla text,
// reference and the site name. Returns a PNG Blob.
const W = 1080;
const H = 1350;
const PAD = 90;

function fontOf(selector) {
  const el = document.createElement('span');
  el.className = selector;
  el.style.position = 'absolute';
  el.style.visibility = 'hidden';
  document.body.appendChild(el);
  const family = getComputedStyle(el).fontFamily;
  el.remove();
  return family;
}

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

// Draw `text` centred, shrinking the font until it fits `maxHeight`. Returns the height used.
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
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + s + i * s * lineHeight));
  return lines.length * s * lineHeight;
}

export async function makeBanner({ label, arabic, bangla, reference, footer = 'দীন এর পথে' }) {
  const bn = fontOf('font-bangla');
  const ar = fontOf('arabic');
  await Promise.all([document.fonts.load(`700 40px ${bn}`), document.fonts.load(`400 40px ${ar}`)]).catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#04301f');
  bg.addColorStop(0.55, '#005b1f');
  bg.addColorStop(1, '#008c2f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.25, 120, 20, W * 0.25, 120, 700);
  glow.addColorStop(0, 'rgba(190,255,170,0.25)');
  glow.addColorStop(1, 'rgba(190,255,170,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  let y = 110;
  if (label) {
    ctx.font = `700 34px ${bn}`;
    const w = ctx.measureText(label).width + 60;
    ctx.fillStyle = 'rgba(251,191,36,0.18)';
    ctx.beginPath();
    ctx.roundRect((W - w) / 2, y, w, 64, 32);
    ctx.fill();
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.fillText(label, W / 2, y + 44);
    y += 120;
  }
  if (arabic) y += block(ctx, { text: arabic, y, family: ar, size: 64, minSize: 34, maxHeight: 430, color: '#ffffff', lineHeight: 1.9, rtl: true }) + 50;
  if (bangla) y += block(ctx, { text: bangla, y, family: bn, size: 44, minSize: 26, maxHeight: H - y - 260, color: 'rgba(255,255,255,0.92)', weight: '600', lineHeight: 1.65 }) + 40;
  if (reference) block(ctx, { text: `— ${reference}`, y, family: bn, size: 34, minSize: 24, maxHeight: 120, color: '#fcd34d', weight: '600' });

  ctx.font = `700 38px ${bn}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.direction = 'ltr';
  ctx.fillText(footer, W / 2, H - 90);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Share the PNG (phones) or download it (desktop)
export async function shareBanner(options, filename = 'deen-er-pothe.png') {
  const blob = await makeBanner(options);
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: options.label || 'দীন এর পথে' });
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
