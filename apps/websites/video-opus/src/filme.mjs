// Render por acumulação: N amostras por quadro variando pixel, lente, sol, céu e instante.
// A média dá, de uma vez, serrilhado zero, foco raso, sombra de área, oclusão e motion blur.
import * as THREE from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { criaCena } from './cena.mjs'
import { marcos } from './marcos.mjs'
import { IDIOMAS } from './idiomas.mjs'
import { criaTextos } from './textos.mjs'

const q = new URLSearchParams(location.search), W = 1920, A = 1080, FPS = 30
const N = +(q.get('n') || 48)
const I = IDIOMAS[q.get('idioma') || 'pt']; document.documentElement.lang = I.lang
const tempo = await (await fetch(`build${I.sufixo}/tempo.json`)).json(), M = marcos(tempo, I.ancoras)
await Promise.all([document.fonts.load('400 80px Bungee'), document.fonts.load('800 80px Figtree'), document.fonts.load('600 40px Figtree')])
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('tela'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
R.setSize(W, A, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false
const cena = await criaCena(M, I.placas), cam = new THREE.PerspectiveCamera(26, W / A, 0.5, 200)
const alvo = (w, h, type, depthBuffer = false) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false })
const am = alvo(W, A, THREE.HalfFloatType, true), soma = alvo(W, A, THREE.FloatType)
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
const passe = (fragmentShader, uniforms, extra = {}) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra }))
const soma1 = passe('varying vec2 u; uniform sampler2D a; uniform float p; void main(){ gl_FragColor = vec4(min(texture2D(a,u).rgb, vec3(12.0))*p, p); }', { a: { value: am.texture }, p: { value: 1 / N } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true })
const niveis = [2, 4, 8, 16, 32].map((d) => [alvo(W / d | 0, A / d | 0, THREE.HalfFloatType), alvo(W / d | 0, A / d | 0, THREE.HalfFloatType)])
const claro = passe('varying vec2 u; uniform sampler2D a; void main(){ vec3 c = texture2D(a,u).rgb; float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(1.0,1.9,l),1.0); }', { a: { value: soma.texture } })
const borra = passe('varying vec2 u; uniform sampler2D a; uniform vec2 d; void main(){ vec3 s = vec3(0.0); float w = 0.0; for(int i=-6;i<=6;i++){ float g = exp(-float(i*i)/14.0); s += texture2D(a,u+d*float(i)).rgb*g; w += g; } gl_FragColor = vec4(s/w,1.0); }', { a: { value: null }, d: { value: new THREE.Vector2() } })
const final = passe(`varying vec2 u; uniform sampler2D a,b0,b1,b2,b3,b4; uniform float exp0,q,noite;
  vec3 neutro(vec3 c){ float x=min(c.r,min(c.g,c.b)), o = x<0.08 ? x-6.25*x*x : 0.04; c-=o; float p=max(c.r,max(c.g,c.b)); const float s=0.76; if(p<s) return c; float d=1.0-s, n=1.0-d*d/(p+d-s); c*=n/p; float g=1.0-1.0/(0.15*(p-n)+1.0); return mix(c,vec3(n),g); }
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=texture2D(a,u).rgb; c+=(texture2D(b0,u).rgb*0.3+texture2D(b1,u).rgb*0.3+texture2D(b2,u).rgb*0.26+texture2D(b3,u).rgb*0.2+texture2D(b4,u).rgb*0.16)*mix(0.35,0.9,noite);
    vec2 v=(u-0.5)*vec2(1.0,0.8); c*=1.0-dot(v,v)*0.62; c=neutro(c*exp0);
    float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.09);
    c=mix(c*12.92,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055,step(0.0031308,c));
    c=mix(c,c*c*(3.0-2.0*c),0.22); c+=(h(gl_FragCoord.xy+q*17.0)-0.5)*0.016; gl_FragColor=vec4(c,1.0); }`,
  { a: { value: soma.texture }, ...Object.fromEntries(niveis.map((n, i) => ['b' + i, { value: n[0].texture }])), exp0: { value: 0.98 }, q: { value: 0 }, noite: { value: 0 } })
const vai = (p, rt) => { R.setRenderTarget(rt); p.render(R) }
// sequência R: bem espalhada em 7 dimensões
const G = (() => { let x = 1.1; for (let i = 0; i < 40; i++) x = (1 + x) ** (1 / 8); return Array.from({ length: 7 }, (_, i) => x ** -(i + 1)) })()
const rs = (j, d) => (0.5 + (j + 1) * G[d]) % 1
const alv = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3()
const textos = criaTextos(M, tempo, I)

window.quadro = (f, n = N) => {
  const t0 = f / FPS; R.autoClear = false
  R.setRenderTarget(soma); R.setClearColor(0, 0); R.clear()
  soma1.material.uniforms.p.value = 1 / n
  for (let j = 0; j < n; j++) {
    const t = Math.max(0, t0 + ((j + 0.5) / n - 0.5) * (0.4 / FPS)); cena.anima(t)
    const [px, py, pz, ax, ay, az, fov, ab] = cena.cam(t), tre = 0.006
    cam.position.set(px + tre * Math.sin(t * 1.3) * 3, py + tre * Math.sin(t * 1.7 + 2) * 2, pz)
    // tranco da câmera nos impactos
    const tr = (a, v) => (t > a ? v * Math.exp(-9 * (t - a)) * Math.sin(55 * (t - a)) : 0); cam.position.y += tr(M.impacto, 0.09) + tr(M.nome + 0.32, 0.035) + tr(M.terreno, 0.05) + tr(M.tranca + 0.2, 0.025) + tr(M.escapa, 0.05)
    alv.set(ax, ay, az); cam.lookAt(alv); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    const foco = cam.position.distanceTo(alv), ang = 2 * Math.PI * rs(j, 2), ra = ab * Math.sqrt(rs(j, 3)), dx = ra * Math.cos(ang), dy = ra * Math.sin(ang)
    rt.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1)
    cam.position.addScaledVector(rt, dx).addScaledVector(up, dy); cam.updateMatrixWorld()
    const e = cam.projectionMatrix.elements; e[8] += (-e[0] * dx) / foco + (2 * (rs(j, 0) - 0.5)) / W; e[9] += (-e[5] * dy) / foco + (2 * (rs(j, 1) - 0.5)) / A
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    cena.ilumina(t0, rs(j, 0), rs(j, 1), (j + 0.5) / n, rs(j, 5), alv, Math.min(20, Math.max(8, foco * 0.8)))
    R.setRenderTarget(am); R.clear(); R.render(cena.S, cam); vai(soma1, soma)
  }
  vai(claro, niveis[0][0])
  niveis.forEach(([a, b], i) => { const w = 1 / a.width, h = 1 / a.height, U = borra.material.uniforms; U.a.value = i ? niveis[i - 1][0].texture : a.texture; U.d.value.set(w * 1.2, 0); vai(borra, b); U.a.value = b.texture; U.d.value.set(0, h * 1.2); vai(borra, a) })
  const U = final.material.uniforms; U.q.value = f % 97; U.noite.value = cena.clima(t0)[13]; vai(final, null)
  textos(t0); R.getContext().finish()
}
window.FPS = FPS; window.TOTAL = tempo.total; window.M = M; window.TEMPO = tempo
quadro(Math.round(+(q.get('t') || 0) * FPS), 4); window.pronto = true
