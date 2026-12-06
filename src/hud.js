// Fully Responsive 2D Overlay HUD: Scales crisply for Phones, Tablets, Laptops & Wide Displays
import { CAPTIONS, BUB, CHAPTERS, CREDITS, POST_CREDITS_AT } from './story.js';
import { clamp, seg, back, ss, eo, lerp, TAU, mulberry } from './lib.js';

const INK = '#3a2a24';
export const CPS = 62;

function wrap(x, text, maxW) {
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function drawSubs(x, t, W, H) {
  const s = clamp(Math.min(W / 1440, H / 810), 0.48, 1.25);
  const fs = Math.round(clamp(W * 0.025, 16, 38));
  const tagFs = Math.round(fs * 0.72);
  const lineH = Math.round(fs * 1.18);

  for (const [t0, t1, en, tag] of CAPTIONS) {
    const a = Math.min(seg(t, t0 - 0.16, t0 + 0.14), 1 - seg(t, t1 - 0.12, t1 + 0.18));
    if (a <= 0) continue;
    x.save();
    x.globalAlpha = a;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.font = `600 ${fs}px Fredoka`;
    const lines = wrap(x, en, W * 0.88);
    let y = H - Math.round(Math.max(36, H * 0.055)) - (lines.length - 1) * lineH;
    x.lineJoin = 'round';
    const out = (str, yy, font, lw, fill = '#fffaf0') => {
      x.font = font; x.lineWidth = lw;
      x.strokeStyle = 'rgba(28,18,12,0.86)'; x.strokeText(str, W * 0.5, yy);
      x.fillStyle = fill; x.fillText(str, W * 0.5, yy);
    };
    x.shadowColor = 'rgba(0,0,0,0.42)'; x.shadowBlur = Math.round(12 * s);
    for (const l of lines) {
      out(l, y - (tag ? Math.round(tagFs * 1.15) : 0), `600 ${fs}px Fredoka`, Math.max(4, Math.round(fs * 0.24)));
      y += lineH;
    }
    x.shadowBlur = 0;
    if (tag) out(tag, y - Math.round(tagFs * 1.15), `bold ${tagFs}px "Baloo 2", Fredoka`, Math.max(3, Math.round(tagFs * 0.24)), '#fde68a');
    x.restore();
  }
}

export function drawBubbles(x, t, anchors, W, H) {
  const portrait = W < H;
  const s = clamp(W / 1450, 0.24, 0.92);
  const fs = Math.round(clamp(portrait ? W * 0.030 : 34 * s, 10, 32));
  const hiFs = Math.round(clamp(fs * 0.82, 9, 22));
  const padX = Math.round(clamp(24 * s, 8, 24));
  const padY = Math.round(clamp(14 * s, 5, 14));
  const lineH = Math.round(fs * 1.15);

  for (const [who, t0, t1, en, hindi] of BUB) {
    if (t < t0 - 0.05 || t > t1 + 0.25) continue;
    const an = anchors[who]; if (!an) continue;
    const kin = back(seg(t, t0, t0 + 0.20), 2.1), kout = 1 - ss(seg(t, t1, t1 + 0.18)), k = kin * kout;
    if (k <= 0) continue;
    const n = Math.floor(clamp((t - t0) * CPS + 4, 0, en.length));
    x.save();
    x.font = `600 ${fs}px Fredoka`;
    const lines = wrap(x, en, portrait ? W * 0.56 : W * 0.46);
    const typedText = en.slice(0, n);
    const maxLineW = Math.max(...lines.map(l => x.measureText(l).width), Math.round(80 * s));
    const bw = clamp(maxLineW + padX * 2, Math.round(105 * s), W - 28);
    const hNow = padY * 2 + lines.length * lineH + (hindi ? Math.round(hiFs * 1.25) : 0);
    const bx = clamp(an[0] - bw * 0.45, 14, W - bw - 14);
    const liftY = portrait ? Math.max(60, Math.round(H * 0.088)) : Math.round(64 * s);
    const minTop = portrait ? Math.max(122, Math.round(H * 0.16)) : Math.round(28 * s);
    const by = clamp(an[1] - hNow - liftY, minTop, H - hNow - Math.round(110 * s));
    const tx = clamp(an[0], bx + Math.round(22 * s), bx + bw - Math.round(22 * s));
    x.translate(tx, by + hNow); x.scale(k, k); x.translate(-tx, -(by + hNow));
    x.globalAlpha = clamp(kout * 1.6);

    const rad = Math.round(clamp(22 * s, 12, 26));
    x.fillStyle = 'rgba(40,25,15,0.20)';
    x.beginPath(); x.roundRect(bx + 5 * s, by + 6 * s, bw, hNow, rad); x.fill();

    const maxTail = portrait ? clamp(H * 0.068, 28, 52) : 48 * s;
    const tipY = clamp(an[1] - 8, by + hNow + 8, by + hNow + maxTail);
    const tailW = clamp(12 * s, 6, 14);
    x.beginPath(); x.roundRect(bx, by, bw, hNow, rad);
    x.moveTo(tx - tailW, by + hNow - 2);
    x.lineTo(lerp(tx, clamp(an[0], 20, W - 20), 0.72), tipY);
    x.lineTo(tx + tailW * 0.9, by + hNow - 2);
    x.fillStyle = 'rgba(255,253,248,0.96)'; x.fill();
    x.lineWidth = Math.max(2, 4.5 * s); x.strokeStyle = INK; x.lineJoin = 'round';
    x.beginPath(); x.roundRect(bx, by, bw, hNow, rad); x.stroke();
    x.beginPath(); x.moveTo(tx - tailW, by + hNow);
    x.lineTo(lerp(tx, clamp(an[0], 20, W - 20), 0.72), tipY);
    x.lineTo(tx + tailW * 0.9, by + hNow); x.stroke();
    x.fillStyle = 'rgba(255,253,248,0.96)'; x.fillRect(tx - tailW * 0.85, by + hNow - 5, tailW * 1.6, 7);

    x.fillStyle = '#241814'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    let shown = 0, tyText = by + padY + fs * 0.92;
    for (const l of lines) {
      const take = clamp(typedText.length - shown, 0, l.length);
      if (take > 0) x.fillText(l.slice(0, take), bx + padX, tyText);
      shown += l.length + 1;
      tyText += lineH;
    }
    if (hindi) {
      const ha = seg(t, t0 + 0.08 + en.length / CPS, t0 + 0.28 + en.length / CPS);
      x.globalAlpha *= ha;
      x.font = `bold ${hiFs}px "Baloo 2", Fredoka`; x.fillStyle = '#8b3a24';
      x.fillText(hindi, bx + padX, tyText + Math.round(hiFs * 0.15));
    }
    x.restore();
  }
}

export function drawChapter(x, t, W, H) {
  const s = clamp(Math.min(W / 1500, H / 860), 0.44, 1.0);
  for (const [t0, t1, badge, title, hindi] of CHAPTERS) {
    if (t < t0 || t > t1 + 0.55) continue;
    const kin = seg(t, t0, t0 + 0.55), kout = seg(t, t1, t1 + 0.45);
    const drop = (1 - back(kin, 1.45)) * -260 - ss(kout) * 320;
    const sw = Math.sin((t - t0) * 3.4) * 0.025 * (1 - kin * 0.6) * (1 - kout);
    x.save();
    x.translate(W * 0.5, Math.round(82 * s) + drop * s);
    x.scale(s, s);
    x.rotate(sw);
    x.strokeStyle = '#6b5a4a'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(-240, -28); x.lineTo(-240, -380); x.moveTo(240, -28); x.lineTo(240, -380); x.stroke();

    x.font = '60px "Lilita One"';
    const w = Math.max(480, x.measureText(title).width + 120);
    x.fillStyle = 'rgba(40,25,15,0.25)'; x.beginPath(); x.roundRect(-w / 2 + 8, -22 + 10, w, 138, 18); x.fill();
    x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(-w / 2 - 8, -32, w + 16, 158, 22); x.fill();
    x.fillStyle = '#f4e6c8'; x.beginPath(); x.roundRect(-w / 2, -22, w, 138, 18); x.fill();
    x.lineWidth = 6; x.strokeStyle = INK; x.stroke();

    x.fillStyle = '#c81e28';
    x.beginPath(); x.moveTo(-145, -46); x.lineTo(145, -46); x.lineTo(128, -17);
    x.lineTo(145, 12); x.lineTo(-145, 12); x.lineTo(-128, -17); x.closePath();
    x.fill(); x.stroke();

    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '26px "Lilita One"'; x.fillStyle = '#fef3c7'; x.fillText(badge, 0, -16);
    x.font = '60px "Lilita One"'; x.lineWidth = 10; x.strokeStyle = INK; x.lineJoin = 'round';
    x.strokeText(title, 0, 44); x.fillStyle = '#facc15'; x.fillText(title, 0, 44);
    x.font = 'bold 26px "Baloo 2", Fredoka'; x.fillStyle = '#7c2d12'; x.fillText(hindi, 0, 92);
    x.restore();
  }
}

export function drawAction(x, t, list, W, H) {
  const s = clamp(W / 1550, 0.32, 0.96);
  for (const { t0, t1, text, p, col } of list) {
    const end = t1 || (t0 + 1.4);
    if (t < t0 || t > end || !p) continue;
    const k = back(seg(t, t0, t0 + 0.16), 2.4), fo = 1 - seg(t, end - 0.3, end);
    x.save();
    x.translate(clamp(p[0], W * 0.15, W * 0.85), clamp(p[1] - 28 * s - seg(t, t0, end) * 28 * s, H * 0.12, H * 0.80));
    x.rotate(-0.10); x.scale(k * s, k * s); x.globalAlpha = fo;
    const R = mulberry(Math.round(t0 * 10));
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + R() * 0.3, r0 = 75, r1 = 128 + R() * 48 * eo(seg(t, t0, t0 + 0.35));
      x.strokeStyle = i % 2 ? '#fde047' : '#ffffff'; x.lineWidth = 7; x.lineCap = 'round';
      x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.6); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.6); x.stroke();
    }
    x.font = 'italic 94px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = 22; x.strokeStyle = '#fffaf0'; x.strokeText(text, 0, 0);
    x.lineWidth = 10; x.strokeStyle = INK; x.strokeText(text, 0, 0);
    const g = x.createLinearGradient(0, -45, 0, 45);
    g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); x.fillStyle = g; x.fillText(text, 0, 0);
    x.restore();
  }
}

export function drawEnd(x, t, W, H) {
  const T0 = POST_CREDITS_AT + 1.0;
  if (t < 38.35 || t > 44.15) return;
  const s = clamp(Math.min(W / 1440, H / 810), 0.45, 1.05);
  const waiting = t < T0;
  const k = (waiting
    ? seg(t, 38.35, 38.72) * (1 - seg(t, T0 - 0.18, T0))
    : seg(t, T0, T0 + 0.52) * (1 - seg(t, 43.35, 44.05)));
  if (k <= 0.002) return;
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.translate(W * 0.5, H * 0.34); x.scale(s, s);
  x.globalAlpha = k; x.translate(0, (1 - eo(k)) * 12);
  if (waiting) {
    const messages = [
      [38.35, 39.15, 'BEFORE THIS STORY ENDS'],
      [39.15, 40.00, 'BEFORE WE SAY GOODBYE'],
      [40.00, T0, "THERE'S ONE MORE THING"],
    ];
    const message = messages.find(([, end]) => t < end)?.[2] || messages[messages.length - 1][2];
    const edge = messages.find(([, end]) => t < end)?.[1] || T0;
    const fade = Math.min(seg(t, edge - 0.16, edge), 1 - seg(t, T0 - 0.18, T0));
    x.globalAlpha *= fade;
    x.font = '300 22px Arial, sans-serif';
    x.fillStyle = 'rgba(232,231,227,0.92)';
    x.shadowColor = 'rgba(255,255,255,0.18)'; x.shadowBlur = 14;
    const tracking = 3.2;
    const width = x.measureText(message).width + tracking * (message.length - 1);
    let cx = -width / 2;
    for (const char of message) {
      x.fillText(char, cx, 0);
      cx += x.measureText(char).width + tracking;
    }
    x.shadowBlur = 0;
    x.strokeStyle = 'rgba(232,231,227,0.48)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(-62, 31); x.lineTo(62, 31); x.stroke();
  } else {
    x.shadowColor = 'rgba(0,0,0,0.38)'; x.shadowBlur = 20;
    x.font = '26px "Lilita One"'; x.fillStyle = '#fda4af';
    x.fillText('NEXT GRAND MEET UP', 0, 0);
    x.font = '56px "Lilita One"'; x.lineWidth = 10; x.strokeStyle = INK;
    x.strokeText("Mohan Bhaiya's Shaadi", 0, 56); x.fillStyle = '#fde68a'; x.fillText("Mohan Bhaiya's Shaadi", 0, 56);
    x.font = '22px "IM Fell English"'; x.fillStyle = 'rgba(255,250,240,0.9)';
    x.fillText("Let's meet again.", 0, 100);
    const creditsAlpha = seg(t, T0 + 0.55, T0 + 1.05) * (1 - seg(t, 43.35, 44.05));
    if (creditsAlpha > 0.01) {
      x.globalAlpha = creditsAlpha * 0.92;
      x.font = '14px Fredoka'; x.fillStyle = 'rgba(255,248,235,0.9)';
      let y = 146;
      for (const line of CREDITS) {
        for (const part of wrap(x, line, W * 0.90 / s)) {
          x.fillText(part, 0, y);
          y += 20;
        }
      }
    }
  }
  x.restore();
}
