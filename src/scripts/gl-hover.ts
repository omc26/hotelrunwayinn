// WebGL photo hover (owner, 2026-12-04: "apply 3D libraries and animation"; OGL 1.0.11, public domain).
// One shared canvas, never one per photo (browsers cap WebGL contexts). When the pointer enters a photograph that is a
// link (room feature, Aqua Lounge tiles, gallery, kitchen band, room strips), the canvas is placed exactly over that
// photo and redraws it with a soft liquid ripple, a hint of colour separation and a slow lean-in around the cursor.
// At rest the canvas is hidden and the real <img> is what people see, so nothing changes for anyone without the effect.
// - Mouse and trackpad only; never under reduced motion; never without WebGL; the canvas ignores the pointer.
// - Same-origin images only (all photographs are served from the site), drawn with their own object-fit/position.
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';

const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const SELECTOR = '.feature-link .media-frame img, .space-link .media-frame img, .lightbox-thumb img';

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;
const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform vec2 uMouse; uniform float uI; uniform float uTime;
uniform vec2 uScale; uniform vec2 uOffset; uniform float uAspect;
varying vec2 vUv;
vec4 sampleCover(vec2 uv) { return texture2D(tMap, uv * uScale + uOffset); }
void main() {
  vec2 uv = vUv;
  vec2 d = uv - uMouse; d.x *= uAspect;
  float dist = length(d);
  float wave = sin(dist * 26.0 - uTime * 2.6) * 0.0055 * uI * smoothstep(0.75, 0.0, dist);
  uv += normalize(d + 1e-5) * wave;
  uv = (uv - uMouse) / (1.0 + 0.045 * uI) + uMouse;            // lean in towards the cursor
  float shift = 0.0035 * uI * smoothstep(0.8, 0.0, dist);
  float r = sampleCover(uv + vec2(shift, 0.0)).r;
  vec4 g = sampleCover(uv);
  float b = sampleCover(uv - vec2(shift, 0.0)).b;
  gl_FragColor = vec4(r, g.g, b, 1.0);
}`;

function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'gl-hover';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: Renderer;
  try { renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 2), alpha: false, antialias: false }); }
  catch { return; }
  const gl = renderer.gl;
  if (!gl) return;
  document.body.appendChild(canvas);
  document.documentElement.classList.add('gl-hover-on');

  const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
  const program = new Program(gl, {
    vertex, fragment,
    uniforms: { tMap: { value: texture }, uMouse: { value: [0.5, 0.5] }, uI: { value: 0 }, uTime: { value: 0 }, uScale: { value: [1, 1] }, uOffset: { value: [0, 0] }, uAspect: { value: 1 } },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  let active: HTMLImageElement | null = null;
  let target = 0, intensity = 0, raf = 0, mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5;
  const t0 = performance.now();

  // Map the canvas onto the image as object-fit: cover with its own object-position would.
  const fit = (img: HTMLImageElement, w: number, h: number) => {
    const iw = img.naturalWidth || w, ih = img.naturalHeight || h;
    const s = Math.max(w / iw, h / ih);
    const sx = w / (iw * s), sy = h / (ih * s);
    const pos = getComputedStyle(img).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
    program.uniforms.uScale.value = [sx, sy];
    // texture is flipped (flipY), so vertical position counts from the bottom
    program.uniforms.uOffset.value = [(1 - sx) * (pos[0] ?? 0.5), (1 - sy) * (1 - (pos[1] ?? 0.5))];
    program.uniforms.uAspect.value = w / h;
  };

  const frame = (now: number) => {
    raf = 0;
    if (!active) return;
    const r = active.getBoundingClientRect();
    if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) { target = 0; }
    intensity += (target - intensity) * 0.09;
    mx += (tmx - mx) * 0.15; my += (tmy - my) * 0.15;
    canvas.style.transform = `translate(${r.left}px, ${r.top}px)`;
    if (canvas.width !== Math.round(r.width * renderer.dpr) || canvas.height !== Math.round(r.height * renderer.dpr)) {
      renderer.setSize(r.width, r.height); fit(active, r.width, r.height);
    }
    program.uniforms.uI.value = intensity;
    program.uniforms.uTime.value = (now - t0) / 1000;
    program.uniforms.uMouse.value = [mx, my];
    renderer.render({ scene: mesh });
    if (target === 0 && intensity < 0.01) { canvas.classList.remove('is-on'); active = null; return; }
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const enter = (img: HTMLImageElement) => {
    if (!fine.matches || reduce.matches || !img.complete || !img.naturalWidth) return;
    if (active !== img) {
      active = img; intensity = 0;
      texture.image = img; // same-origin, already decoded
      const r = img.getBoundingClientRect();
      renderer.setSize(r.width, r.height); fit(img, r.width, r.height);
    }
    target = 1; canvas.classList.add('is-on'); run();
  };

  document.addEventListener('pointerover', (e) => {
    const img = (e.target as Element)?.closest?.('a')?.querySelector?.('img');
    const host = (e.target as Element)?.closest?.('.feature-link, .space-link, .lightbox-thumb');
    if (img && host && img.matches(SELECTOR) && e.pointerType !== 'touch') enter(img as HTMLImageElement);
  });
  document.addEventListener('pointermove', (e) => {
    if (!active) return;
    const r = active.getBoundingClientRect();
    tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height;
    const inside = tmx >= 0 && tmx <= 1 && tmy >= 0 && tmy <= 1;
    target = inside ? 1 : 0; run();
  }, { passive: true });
  addEventListener('scroll', () => { if (active) run(); }, { passive: true });
  // Page changes, the menu and the lightbox cover the page: drop the effect at once.
  addEventListener('pagehide', () => { active = null; canvas.classList.remove('is-on'); });
}

if (fine.matches && !reduce.matches && 'WebGLRenderingContext' in window) {
  // Wait for the page to settle so the opening and the first images are never delayed.
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
export {};
