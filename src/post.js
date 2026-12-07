// Responsive Real-Time Post: MSAA (2x) + 20-tap bokeh spiral + bloom + vignette + live resize
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const cocShader = {
  uniforms: {
    tColor: { value: null }, tDepth: { value: null },
    focus: { value: 0.3 }, aper: { value: 3.0 }, maxCoc: { value: 11 }, near: { value: 0.004 }, far: { value: 30 }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform float focus, aper, maxCoc, near, far;
    void main(){
      float d = texture2D(tDepth, vUv).x;
      float z = -perspectiveDepthToViewZ(d, near, far);
      float c = clamp(aper * (1.0/focus - 1.0/z), -maxCoc, maxCoc);
      gl_FragColor = vec4(texture2D(tColor, vUv).rgb, c);
    }`
};

function makeGatherShader(taps) {
  return {
    uniforms: { tIn: { value: null }, res: { value: new THREE.Vector2(1440, 810) }, maxCoc: { value: 11 } },
    vertexShader: cocShader.vertexShader,
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D tIn; uniform vec2 res; uniform float maxCoc;
      void main(){
        vec4 c0 = texture2D(tIn, vUv); float a0 = abs(c0.a);
        if (a0 < 0.6 || maxCoc < 0.5) { gl_FragColor = vec4(c0.rgb, 1.); return; }
        vec3 acc = c0.rgb / (a0*a0 + 1.); float wsum = 1. / (a0*a0 + 1.);
        const int N = ${taps};
        for (int i = 0; i < N; i++) {
          float r = maxCoc * sqrt((float(i) + .5) / float(N));
          float th = float(i) * 2.39996;
          vec2 off = vec2(cos(th), sin(th)) * r / res;
          vec4 s = texture2D(tIn, vUv + off);
          float sa = abs(s.a);
          if (s.a > c0.a) sa = min(sa, max(a0, 0.));
          float w = smoothstep(r - 1.5, r + .5, sa) / (sa*sa + 1.);
          acc += s.rgb * w; wsum += w;
        }
        gl_FragColor = vec4(acc / wsum, 1.);
      }`
  };
}

class DofScenePass extends Pass {
  constructor(scene, camera, w, h, mobile = false) {
    super(); this.scene = scene; this.camera = camera; this.needsSwap = true; this.mobile = mobile;
    const depthType = mobile ? THREE.UnsignedIntType : THREE.FloatType;
    this.rt = new THREE.WebGLRenderTarget(w, h, {
      samples: mobile ? 0 : 2,
      type: THREE.HalfFloatType,
      depthTexture: new THREE.DepthTexture(w, h, depthType)
    });
    this.rtC = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.coc = new FullScreenQuad(new THREE.ShaderMaterial(cocShader));
    this.gat = new FullScreenQuad(new THREE.ShaderMaterial(makeGatherShader(mobile ? 6 : 20)));
    this.focus = 0.3; this.aper = 3.0; this.maxCoc = 11;
  }
  setSize(w, h) {
    this.rt.setSize(w, h);
    this.rtC.setSize(w, h);
    this.gat.material.uniforms.res.value.set(w, h);
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, this.camera);
    const u = this.coc.material.uniforms;
    u.tColor.value = this.rt.texture; u.tDepth.value = this.rt.depthTexture;
    u.focus.value = this.focus; u.aper.value = this.aper; u.maxCoc.value = this.maxCoc;
    u.near.value = this.camera.near; u.far.value = this.camera.far;
    renderer.setRenderTarget(this.rtC); this.coc.render(renderer);
    const g = this.gat.material.uniforms; g.tIn.value = this.rtC.texture; g.maxCoc.value = this.maxCoc;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.gat.render(renderer);
  }
}

const vignetteShader = {
  uniforms: { tDiffuse: { value: null }, amt: { value: 0.24 }, fade: { value: 1 }, warm: { value: 0.16 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float amt, fade, warm;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - .5; d.x *= 1.25; float v = 1. - amt * smoothstep(.25, .85, length(d));
      c.rgb *= v * fade; c.rgb *= mix(vec3(1.), vec3(1.06, 1., .9), warm); gl_FragColor = c; }`
};

export function makePost(renderer, scene, camera, w, h, { mobile = false } = {}) {
  if (mobile) {
    // Direct hardware-antialiased swapchain render on phones (skips multi-pass HalfFloat/DoF render targets for 60fps scroll)
    return {
      composer: { render() { renderer.render(scene, camera); }, setSize() {} },
      dof: { focus: 0.3, aper: 3.0, maxCoc: 0 },
      bloom: { strength: 0, threshold: 2, resolution: new THREE.Vector2(w, h) },
      vig: {},
      resize() {},
    };
  }
  const composer = new EffectComposer(renderer);
  const dof = new DofScenePass(scene, camera, w, h, false);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.45, 1.90);
  const vig = new ShaderPass(vignetteShader);
  const out = new OutputPass();
  composer.addPass(dof);
  composer.addPass(bloom);
  composer.addPass(vig);
  composer.addPass(out);
  return {
    composer, dof, bloom, vig,
    resize(cssW, cssH, dpr) {
      composer._pixelRatio = dpr;
      composer.setSize(cssW, cssH);
      bloom.resolution.set(Math.max(1, Math.round(cssW * dpr)), Math.max(1, Math.round(cssH * dpr)));
    }
  };
}
