// VFX Studio Opening Title ("CHHATH 2026 / REIMAGINED") modeled on clean circular-geometric studio cards
import { clamp } from './lib.js';

const smoother = x => {
  const c = clamp(x, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

// Uniform geometric sans-serif strokes on a 30x36 design box (zero font-loading ambiguity across platforms)
const GLYPHS = {
  C: { w: 28, d: 'M 25.5 9.2 A 13.8 14.8 0 1 0 25.5 26.8', notch: true },
  H: { w: 28, d: 'M 4 0 V 36 M 24 0 V 36 M 4 18 H 24' },
  A: { w: 30, d: 'M 4 36 L 13 3 H 17 L 26 36 M 7.8 24 H 22.2' },
  T: { w: 28, d: 'M 1 3 H 27 M 14 3 V 36' },
  '2': { w: 27, d: 'M 4 11 A 9.8 8.4 0 0 1 23.2 11.2 C 23.2 17.6 13.5 22 4.5 33.2 H 24.5' },
  '0': { w: 29, d: 'M 14.5 2.8 A 11.2 15.2 0 1 0 14.51 2.8 Z' },
  '6': { w: 28, d: 'M 23.2 6.8 A 10.6 12.2 0 0 0 4 17 V 21 A 10.4 12.2 0 1 0 24.8 21 A 10.4 10.2 0 0 0 4 21' },
  R: { w: 28, d: 'M 4 36 V 2.8 H 16.5 A 8.8 8.8 0 0 1 16.5 20.4 H 4 M 15 20.4 L 24.5 36' },
  E: { w: 25, d: 'M 23 2.8 H 4.5 V 33.2 H 23 M 4.5 18 H 19.5' },
  I: { w: 12, d: 'M 6 0 V 36' },
  M: { w: 33, d: 'M 4 36 V 2.8 H 6.5 L 16.5 22.5 L 26.5 2.8 H 29 V 36' },
  G: { w: 29, d: 'M 25.5 9.2 A 13.4 14.8 0 1 0 25.5 26.8 V 18.2 H 15' },
  N: { w: 28, d: 'M 4.5 36 V 2.8 H 6.5 L 21.5 33.2 H 23.5 V 0' },
  D: { w: 29, d: 'M 4.5 2.8 H 13.5 A 14.8 14.8 0 0 1 13.5 33.2 H 4.5 Z' },
};

function layoutWord(text, spacing, spaceW) {
  let x = 0;
  const items = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') { x += spaceW; continue; }
    const g = GLYPHS[ch];
    if (!g) continue;
    items.push({ ch, x, g, first: i === 0 });
    x += g.w + spacing;
  }
  return { items, width: Math.max(1, x - spacing) };
}

function buildLineGroup(items, totalW, cy, scale, strokeW, color, shimmerId) {
  const startX = 450 - (totalW * scale) * 0.5;
  let paths = '';
  for (const it of items) {
    const useMask = it.first && it.g.notch ? ' mask="url(#dneg-slice)"' : '';
    paths += `<path d="${it.g.d}" transform="translate(${it.x},0)" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${useMask}/>`;
    if (shimmerId) {
      paths += `<path d="${it.g.d}" transform="translate(${it.x},0)" fill="none" stroke="url(#${shimmerId})" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${useMask}/>`;
    }
  }
  return `<g transform="translate(${startX.toFixed(2)},${cy}) scale(${scale})">${paths}</g>`;
}

export function createStudioIntro(rootEl) {
  const row1 = layoutWord('CHHATH 2026', 17, 26);
  const row2 = layoutWord('REIMAGINED', 22, 20);

  const el = document.createElement('div');
  el.id = 'studio-intro';
  el.innerHTML = `
    <div class="studio-mark">
      <svg viewBox="0 0 900 140" aria-label="Chhath 2026 Reimagined">
        <defs>
          <mask id="dneg-slice">
            <rect x="-10" y="-10" width="60" height="60" fill="#ffffff"/>
            <polygon points="-4,18 22,-4 25.5,-0.5 -0.5,21.5" fill="#000000"/>
          </mask>
          <linearGradient id="studio-sheen" x1="0%" y1="0%" x2="100%" y2="0%" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="42%" stop-color="#fffbeb" stop-opacity="0"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0.72"/>
            <stop offset="58%" stop-color="#fef3c7" stop-opacity="0"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g id="intro-row1" opacity="0">
          ${buildLineGroup(row1.items, row1.width, 18, 1.32, 5.8, '#e8e7e3', 'studio-sheen')}
        </g>
        <g id="intro-row2" opacity="0">
          ${buildLineGroup(row2.items, row2.width, 92, 0.58, 5.2, '#b9b8b2', null)}
        </g>
      </svg>
    </div>
  `;
  rootEl.appendChild(el);

  const r1 = el.querySelector('#intro-row1');
  const r2 = el.querySelector('#intro-row2');
  const sheen = el.querySelector('#studio-sheen');

  return {
    el,
    update(tIntro, manualOpacityOverride = null) {
      if (manualOpacityOverride !== null) {
        if (manualOpacityOverride <= 0.002) {
          el.style.display = 'none';
          return;
        }
        el.style.display = 'flex';
        el.style.opacity = manualOpacityOverride.toFixed(4);
        return;
      }

      if (tIntro >= 5.05) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'flex';

      const bgAlpha = 1 - smoother((tIntro - 3.65) / 1.30);
      el.style.opacity = bgAlpha.toFixed(4);

      const in1 = smoother((tIntro + 0.25) / 1.45);
      const outWords = 1 - smoother((tIntro - 3.45) / 1.00);
      const op1 = in1 * outWords;
      const sc1 = 0.94 + in1 * 0.06;
      const blur1 = (1 - in1) * 5.0 + (1 - outWords) * 3.0;
      r1.setAttribute('opacity', op1.toFixed(4));
      r1.style.transformOrigin = '450px 42px';
      r1.style.transform = `scale(${sc1.toFixed(4)})`;
      r1.style.filter = blur1 > 0.05 ? `blur(${blur1.toFixed(2)}px)` : 'none';

      const in2 = smoother((tIntro - 0.55) / 1.35);
      const op2 = in2 * outWords;
      const sc2 = 0.96 + in2 * 0.04;
      const blur2 = (1 - in2) * 6.0 + (1 - outWords) * 2.5;
      r2.setAttribute('opacity', op2.toFixed(4));
      r2.style.transformOrigin = '450px 104px';
      r2.style.transform = `scale(${sc2.toFixed(4)})`;
      r2.style.filter = blur2 > 0.05 ? `blur(${blur2.toFixed(2)}px)` : 'none';

      // Subtle VFX studio silver sweep gliding smoothly across the wordmark
      const sx = -260 + smoother((tIntro - 0.55) / 2.65) * 1420;
      sheen.setAttribute('x1', String(sx - 180));
      sheen.setAttribute('x2', String(sx + 180));
    },
  };
}
