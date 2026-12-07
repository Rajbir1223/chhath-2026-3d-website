// VFX Studio 6-Second Progressive Reveal Opening Title ("CHHATH 2026 / REIMAGINED")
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

function buildLineGroup(items, totalW, cy, scale, strokeW, color, shimmerId, cls) {
  const startX = 450 - (totalW * scale) * 0.5;
  let paths = '';
  for (const it of items) {
    const useMask = it.first && it.g.notch ? ' mask="url(#dneg-slice)"' : '';
    paths += `<path class="${cls}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" d="${it.g.d}" transform="translate(${it.x},0)" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${useMask}/>`;
    if (shimmerId) {
      paths += `<path class="${cls}-sheen" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" d="${it.g.d}" transform="translate(${it.x},0)" fill="none" stroke="url(#${shimmerId})" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${useMask}/>`;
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
      <svg viewBox="0 0 900 145" aria-label="Chhath 2026 Reimagined">
        <defs>
          <mask id="dneg-slice">
            <rect x="-10" y="-10" width="60" height="60" fill="#ffffff"/>
            <polygon points="-4,18 22,-4 25.5,-0.5 -0.5,21.5" fill="#000000"/>
          </mask>
          <linearGradient id="studio-sheen" x1="0%" y1="0%" x2="100%" y2="0%" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="38%" stop-color="#fffbeb" stop-opacity="0"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0.86"/>
            <stop offset="62%" stop-color="#fef3c7" stop-opacity="0"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g id="intro-row1">
          ${buildLineGroup(row1.items, row1.width, 18, 1.32, 5.8, '#e8e7e3', 'studio-sheen', 'ir1')}
        </g>
        <line id="intro-rule" x1="280" y1="77" x2="620" y2="77" stroke="rgba(232,231,227,0.34)" stroke-width="1.2" opacity="0"/>
        <g id="intro-row2">
          ${buildLineGroup(row2.items, row2.width, 94, 0.58, 5.2, '#b9b8b2', null, 'ir2')}
        </g>
      </svg>
    </div>
  `;
  rootEl.appendChild(el);

  const r1 = el.querySelector('#intro-row1');
  const r2 = el.querySelector('#intro-row2');
  const rule = el.querySelector('#intro-rule');
  const r1Paths = [...el.querySelectorAll('.ir1')];
  const r1Sheens = [...el.querySelectorAll('.ir1-sheen')];
  const r2Paths = [...el.querySelectorAll('.ir2')];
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

      if (tIntro >= 6.45) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'flex';

      const bgAlpha = 1 - smoother((tIntro - 5.25) / 1.15);
      el.style.opacity = bgAlpha.toFixed(4);

      const outWords = 1 - smoother((tIntro - 5.05) / 0.95);

      // Progressive staggered silver stroke reveal across 0.25s .. 3.70s ("CHHATH 2026")
      const n1 = r1Paths.length;
      for (let i = 0; i < n1; i++) {
        const start = 0.20 + (i / Math.max(1, n1 - 1)) * 1.95;
        const p = smoother((tIntro - start) / 1.60);
        const off = ((1 - p) * 100).toFixed(2);
        const op = Math.min(1, p * 1.35).toFixed(3);
        r1Paths[i].setAttribute('stroke-dashoffset', off);
        r1Paths[i].style.opacity = op;
        r1Sheens[i].setAttribute('stroke-dashoffset', off);
        r1Sheens[i].style.opacity = op;
      }
      const sc1 = 0.935 + smoother(tIntro / 4.8) * 0.065;
      r1.style.opacity = outWords.toFixed(4);
      r1.style.transformOrigin = '450px 42px';
      r1.style.transform = `scale(${sc1.toFixed(4)})`;

      // Hairline studio divider expanding cleanly from center (1.75s .. 3.90s)
      const ruleP = smoother((tIntro - 1.75) / 2.10);
      rule.style.opacity = (ruleP * outWords).toFixed(4);
      rule.style.transformOrigin = '450px 77px';
      rule.style.transform = `scaleX(${ruleP.toFixed(4)})`;

      // Secondary staggered reveal across 2.35s .. 4.95s ("REIMAGINED")
      const n2 = r2Paths.length;
      for (let i = 0; i < n2; i++) {
        const start = 2.35 + (i / Math.max(1, n2 - 1)) * 1.35;
        const p = smoother((tIntro - start) / 1.30);
        r2Paths[i].setAttribute('stroke-dashoffset', ((1 - p) * 100).toFixed(2));
        r2Paths[i].style.opacity = Math.min(1, p * 1.3).toFixed(3);
      }
      const sc2 = 0.955 + smoother((tIntro - 2.1) / 3.0) * 0.045;
      r2.style.opacity = outWords.toFixed(4);
      r2.style.transformOrigin = '450px 106px';
      r2.style.transform = `scale(${sc2.toFixed(4)})`;

      // Slow VFX studio platinum shimmer sweeping continuously across 0.8s .. 5.2s
      const sx = -320 + smoother((tIntro - 0.80) / 4.40) * 1540;
      sheen.setAttribute('x1', String(sx - 200));
      sheen.setAttribute('x2', String(sx + 200));
    },
  };
}
