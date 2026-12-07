// Pure GPU-Composited 6-Second VFX Studio Opening Reveal ("CHHATH 2026 / REIMAGINED")
import { clamp } from './lib.js';

const smoother = x => {
  const c = clamp(x, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

// Uniform geometric sans-serif strokes on a 30x36 design box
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

function glyphRowHtml(text, startDelay, stagger, strokeW, color, extraCls = '') {
  let html = '';
  let idx = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      html += '<span class="intro-space" aria-hidden="true"></span>';
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) continue;
    const delay = (startDelay + idx * stagger).toFixed(3);
    const mask = i === 0 && g.notch ? ' mask="url(#dneg-slice)"' : '';
    const maskDef = i === 0 && g.notch
      ? '<defs><mask id="dneg-slice"><rect x="-10" y="-10" width="60" height="60" fill="#fff"/><polygon points="-4,18 22,-4 25.5,-0.5 -0.5,21.5" fill="#000"/></mask></defs>'
      : '';
    html += `<span class="intro-glyph ${extraCls}" style="--d:${delay}s"><svg viewBox="-3 -2 ${g.w + 6} 40" aria-hidden="true">${maskDef}<path d="${g.d}" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="butt" stroke-linejoin="miter"${mask}/></svg></span>`;
    idx++;
  }
  return html;
}

export function createStudioIntro(rootEl) {
  const el = document.createElement('div');
  el.id = 'studio-intro';
  el.setAttribute('aria-label', 'Chhath 2026 Reimagined');
  el.innerHTML = `
    <div class="studio-mark">
      <div class="studio-mark-inner">
        <div class="studio-row studio-row1">${glyphRowHtml('CHHATH 2026', 0.22, 0.22, 5.4, '#ecebe6')}</div>
        <div class="intro-rule"></div>
        <div class="studio-row studio-row2">${glyphRowHtml('REIMAGINED', 2.45, 0.14, 5.0, '#c0bfb8', 'intro-sub')}</div>
      </div>
      <div class="studio-sheen-wrap"><div class="studio-sheen"></div></div>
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
