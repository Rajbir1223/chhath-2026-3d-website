// Luxury Sculpted Studio Crest & 6-Second GPU-Composited Logo Reveal ("CHHATH 2026 / REIMAGINED")
import { clamp } from './lib.js';

const smoother = x => {
  const c = clamp(x, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

// Custom geometric letterforms designed as a cohesive metallic emblem lockup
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

function buildLockupPaths(items, totalW, cy, scale, strokeW, strokePaint) {
  const startX = 450 - (totalW * scale) * 0.5;
  let paths = '';
  for (const it of items) {
    const mask = it.first && it.g.notch ? ' mask="url(#dneg-slice)"' : '';
    paths += `<path d="${it.g.d}" transform="translate(${it.x},0)" fill="none" stroke="${strokePaint}" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${mask}/>`;
  }
  return `<g transform="translate(${startX.toFixed(2)},${cy}) scale(${scale})">${paths}</g>`;
}

export function createStudioIntro(rootEl) {
  const row1 = layoutWord('CHHATH 2026', 19, 28);
  const row2 = layoutWord('REIMAGINED', 24, 20);

  const el = document.createElement('div');
  el.id = 'studio-intro';
  el.setAttribute('aria-label', 'Chhath 2026 Reimagined');
  el.innerHTML = `
    <div class="studio-mark">
      <div class="studio-aura" aria-hidden="true"></div>
      <div class="studio-mark-inner">
        <div class="studio-crest" aria-hidden="true">
          <svg viewBox="0 0 120 74">
            <defs>
              <linearGradient id="crest-gold" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fffdf7"/>
                <stop offset="50%" stop-color="#f3deb3"/>
                <stop offset="100%" stop-color="#bfa068"/>
              </linearGradient>
            </defs>
            <g class="crest-ring">
              <circle cx="60" cy="38" r="24" fill="none" stroke="url(#crest-gold)" stroke-width="1.35" stroke-dasharray="116 36" stroke-linecap="round"/>
              <circle cx="60" cy="38" r="18" fill="none" stroke="rgba(243,222,179,0.42)" stroke-width="0.9"/>
            </g>
            <path class="crest-sun" d="M 48 38 A 12 12 0 0 1 72 38" fill="none" stroke="#fff7e2" stroke-width="2.1" stroke-linecap="round"/>
            <line x1="22" y1="43" x2="98" y2="43" stroke="url(#crest-gold)" stroke-width="1.2" stroke-linecap="round"/>
            <line x1="36" y1="50" x2="84" y2="50" stroke="rgba(243,222,179,0.55)" stroke-width="1.0" stroke-linecap="round"/>
            <path d="M 60 6 L 61.5 11.5 L 67 13 L 61.5 14.5 L 60 20 L 58.5 14.5 L 53 13 L 58.5 11.5 Z" fill="#fff9ea"/>
          </svg>
        </div>

        <div class="studio-lockup-wrap">
          <svg class="studio-lockup-svg" viewBox="0 0 900 132" aria-hidden="true">
            <defs>
              <mask id="dneg-slice">
                <rect x="-10" y="-10" width="60" height="60" fill="#ffffff"/>
                <polygon points="-4,18 22,-4 25.5,-0.5 -0.5,21.5" fill="#000000"/>
              </mask>
              <linearGradient id="logo-platinum" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="36">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="48%" stop-color="#f5ecd8"/>
                <stop offset="100%" stop-color="#c9b489"/>
              </linearGradient>
              <linearGradient id="logo-sub" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="36">
                <stop offset="0%" stop-color="#e5decb"/>
                <stop offset="100%" stop-color="#a8997a"/>
              </linearGradient>
            </defs>
            ${buildLockupPaths(row1.items, row1.width, 10, 1.32, 5.7, 'url(#logo-platinum)')}
            <line x1="168" y1="74" x2="395" y2="74" stroke="rgba(243,222,179,0.34)" stroke-width="1.1"/>
            <polygon points="450,70 454,74 450,78 446,74" fill="#f3deb3" opacity="0.72"/>
            <line x1="505" y1="74" x2="732" y2="74" stroke="rgba(243,222,179,0.34)" stroke-width="1.1"/>
            ${buildLockupPaths(row2.items, row2.width, 94, 0.56, 5.0, 'url(#logo-sub)')}
          </svg>
          <div class="logo-shutter logo-shutter-l" aria-hidden="true"></div>
          <div class="logo-shutter logo-shutter-r" aria-hidden="true"></div>
        </div>
      </div>
      <div class="studio-flare" aria-hidden="true"></div>
      <div class="studio-sheen-wrap" aria-hidden="true"><div class="studio-sheen"></div></div>
    </div>
  `;
  rootEl.appendChild(el);

  let scrubPaused = false;
  let lastBg = '';
  let lastDisp = '';

  const setVis = (disp, opStr) => {
    if (disp !== lastDisp) { el.style.display = disp; lastDisp = disp; }
    if (opStr !== null && opStr !== lastBg) { el.style.opacity = opStr; lastBg = opStr; }
  };

  return {
    el,
    update(tIntro, manualOpacityOverride = null, { seekCss = false } = {}) {
      if (manualOpacityOverride !== null) {
        if (manualOpacityOverride <= 0.002) {
          setVis('none', null);
          return;
        }
        setVis('flex', manualOpacityOverride.toFixed(4));
        return;
      }

      if (tIntro >= 6.45) {
        setVis('none', null);
        return;
      }
      const bgAlpha = 1 - smoother((tIntro - 5.25) / 1.15);
      setVis('flex', bgAlpha.toFixed(4));

      if (seekCss && el.getAnimations) {
        for (const anim of el.getAnimations({ subtree: true })) {
          if (!scrubPaused) anim.pause();
          anim.currentTime = tIntro * 1000;
        }
        scrubPaused = true;
      }
    },
  };
}
