// As peças da maquete: materiais de papel/argila, letreiros, lojinhas, prédio, casa, garra.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js'
import { Font } from 'three/addons/loaders/FontLoader.js'

export const COR = {
  tomate: '#f0492c', acafrao: '#ffb521', menta: '#2fbf8a', rosa: '#f77fb0', ciano: '#4bb8e0', violeta: '#6a50d8',
  creme: '#fff1d6', noite: '#1f1950', grama: '#5dba74', terra: '#b98457', rua: '#4b4286', calcada: '#ead9c0', madeira: '#a8683c',
}
export const T = {} // textos das placas, no idioma do filme (idiomas.mjs)
const cache = {}
export const mat = (cor, extra = {}) => (cache[cor + JSON.stringify(extra)] ??= new THREE.MeshStandardMaterial({ color: cor, roughness: 0.82, metalness: 0, ...extra }))
export const pose = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o)
export const grupo = (...f) => { const g = new THREE.Group(); g.add(...f); return g }
export const caixa = (l, a, p, cor, r = 0.05) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(l, a, p, 2, Math.min(r, l / 2.01, a / 2.01, p / 2.01)), cor.isMaterial ? cor : mat(cor))
  m.castShadow = m.receiveShadow = true
  return m
}
export const cilindro = (r0, r1, h, cor, n = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), cor.isMaterial ? cor : mat(cor)); m.castShadow = m.receiveShadow = true; return m }
export const bola = (r, cor, n = 20) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, n, n * 0.7), cor.isMaterial ? cor : mat(cor)); m.castShadow = m.receiveShadow = true; return m }
/** Luz de janela: cor emissiva própria, para acender e apagar cada uma. */
export const luz = (cor = '#ffc765') => new THREE.MeshStandardMaterial({ color: '#3a3468', emissive: cor, emissiveIntensity: 0, roughness: 0.5 })

let fonte
export async function carregaFonte(url) { fonte = new Font(await new TTFLoader().loadAsync(url)) }
export function letras3d(txt, tam, prof, cor) {
  const g = new THREE.Group(); let x = 0
  const m = cor.isMaterial ? cor : mat(cor)
  for (const c of txt) {
    if (c === ' ') { x += tam * 0.42; continue }
    const geo = new TextGeometry(c, { font: fonte, size: tam, depth: prof, curveSegments: 6, bevelEnabled: true, bevelThickness: tam * 0.025, bevelSize: tam * 0.02, bevelSegments: 2 })
    geo.computeBoundingBox(); const b = geo.boundingBox, l = b.max.x - b.min.x
    geo.translate(-b.min.x - l / 2, 0, 0)
    const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; me.position.x = x + l / 2; g.add(me); x += l + tam * 0.09
  }
  const larg = x - tam * 0.09; g.children.forEach((c) => (c.position.x -= larg / 2)); g.userData.larg = larg
  return g
}
/** Placa pintada: texto em Bungee ou Figtree numa textura. */
export function placa(txt, l, a, { fundo = COR.noite, cor = COR.creme, familia = 'Bungee', peso = 400, folga = 0.8, brilho = 0, borda, linhas } = {}) {
  const H = 256, W = Math.round((H * l) / a), c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d'); x.fillStyle = fundo; x.fillRect(0, 0, W, H)
  if (borda) { x.strokeStyle = borda; x.lineWidth = 12; x.strokeRect(14, 14, W - 28, H - 28) }
  const ls = linhas || [txt]; let s = (H * 0.66) / ls.length
  const f = () => (x.font = `${peso} ${s}px ${familia}`)
  f(); const lm = Math.max(...ls.map((t) => x.measureText(t).width)); if (lm > W * folga) { s *= (W * folga) / lm; f() }
  x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  ls.forEach((t, i) => { const m = x.measureText('H'); const cy = (H * (i + 0.5)) / ls.length + (ls.length > 1 ? (ls.length / 2 - i - 0.5) * H * 0.1 : 0); x.fillText(t, W / 2, cy + m.actualBoundingBoxAscent / 2) })
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = true
  const mt = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: brilho })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), mt); m.receiveShadow = true; return m
}
/** Toldo listrado com barra em ondas. */
export function toldo(l, h, p, corA, corB = COR.creme, n = 8) {
  const g = new THREE.Group(), w = l / n, ang = Math.atan2(h, p), comp = Math.hypot(h, p)
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? corB : corA, x = -l / 2 + w * (i + 0.5)
    const t = caixa(w * 0.995, 0.05, comp, c, 0.015); t.position.set(x, -h / 2, p / 2); t.rotation.x = ang; g.add(t)
    const b = cilindro(w / 2 * 0.995, w / 2 * 0.995, 0.05, c, 20); b.rotation.x = Math.PI / 2; b.scale.z = 1; b.position.set(x, -h, p); g.add(b)
  }
  return g
}

/** Uma lojinha-caixa: o "perfil" dentro do condomínio. 1.86 × 1.5 × 1.7, origem no centro da base. */
export function lojinha(nome, cor, { listra = COR.creme, sua = false } = {}) {
  const g = new THREE.Group(), L = 1.86, A = 1.5, P = 1.7
  g.add(pose(caixa(L, A, P, cor, 0.09), 0, A / 2, 0))
  const vidro = luz(), frente = P / 2
  g.add(pose(caixa(0.86, 0.62, 0.06, COR.creme, 0.03), -0.37, 0.47, frente + 0.01))
  g.add(pose(caixa(0.76, 0.52, 0.06, vidro, 0.02), -0.37, 0.47, frente + 0.025))
  // produtos na vitrine
  const prod = [COR.tomate, COR.menta, COR.rosa, COR.ciano]
  for (let i = 0; i < 4; i++) g.add(pose(caixa(0.11, 0.13 + 0.07 * (i % 2), 0.05, prod[(i + nome.length) % 4], 0.02), -0.64 + i * 0.18, 0.3, frente + 0.07))
  g.add(pose(caixa(0.5, 0.82, 0.06, COR.creme, 0.03), 0.52, 0.43, frente + 0.01))
  const porta = luz(); g.add(pose(caixa(0.4, 0.74, 0.06, porta, 0.02), 0.52, 0.4, frente + 0.03))
  g.add(pose(bola(0.03, COR.acafrao, 10), 0.38, 0.4, frente + 0.075))
  g.add(pose(toldo(L * 0.96, 0.2, 0.34, sua ? COR.tomate : cor === COR.creme ? COR.violeta : cor, listra, 8), 0, 1.02, frente))
  const letreiro = grupo(caixa(1.62, 0.34, 0.07, COR.noite, 0.04), pose(placa(nome, 1.54, 0.28, { cor: sua ? COR.acafrao : COR.creme, brilho: 0.25 }), 0, 0, 0.042))
  letreiro.position.set(0, 1.25, frente + 0.03); g.add(letreiro)
  // etiqueta de aluguel pendurada no canto
  const et = new THREE.Group()
  et.add(pose(caixa(0.012, 0.16, 0.012, COR.creme, 0.004), 0, -0.08, 0), pose(caixa(0.6, 0.3, 0.035, COR.tomate, 0.03), 0, -0.3, 0), pose(placa(T.alugado, 0.54, 0.24, { fundo: COR.tomate, folga: 0.92 }), 0, -0.3, 0.02))
  et.position.set(0.55, 1.08, frente + 0.42); g.add(et)
  // porta de aço
  const aco = new THREE.Group(), cinza = '#8f8aa8'
  for (let i = 0; i < 8; i++) aco.add(pose(caixa(1.66, 0.125, 0.07, cinza, 0.03), 0, 0.06 + i * 0.118, 0))
  aco.position.set(0, 0, frente + 0.13); g.add(aco)
  const cad = new THREE.Group(), arco = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 20, Math.PI), mat('#d9d5e6', { roughness: 0.35, metalness: 0.4 })); arco.castShadow = true
  cad.add(pose(arco, 0, 0.13, 0), caixa(0.42, 0.34, 0.14, COR.acafrao, 0.05), pose(caixa(0.06, 0.13, 0.03, COR.noite, 0.02), 0, -0.01, 0.07))
  cad.position.set(0, 0.36, frente + 0.26); g.add(cad)
  g.userData = { vidro, porta, letreiro, et, aco, cad }
  return g
}

export function arvore(h = 1.6, cor = COR.menta) {
  const g = new THREE.Group()
  g.add(pose(cilindro(0.07, 0.1, h * 0.5, COR.madeira, 10), 0, h * 0.25, 0), pose(bola(h * 0.3, cor), 0, h * 0.68, 0), pose(bola(h * 0.21, cor), h * 0.19, h * 0.52, h * 0.06), pose(bola(h * 0.18, cor), -h * 0.18, h * 0.55, -h * 0.04))
  return g
}
export function poste() {
  const g = new THREE.Group(), l = luz('#ffcf7a')
  g.add(pose(cilindro(0.035, 0.05, 1.9, COR.noite, 10), 0, 0.95, 0), pose(cilindro(0.13, 0.15, 0.08, COR.noite, 14), 0, 0.04, 0), pose(bola(0.15, l), 0, 1.98, 0), pose(cilindro(0.02, 0.17, 0.09, COR.noite, 14), 0, 2.13, 0))
  g.userData.luz = l; return g
}

/** O condomínio: estante de 4 × 4 vãos sobre a portaria. */
export const VAO = { l: 2.12, a: 1.76, col: 4, lin: 4, base: 2.0 }
export const posVao = (c, l) => [(c - 1.5) * VAO.l, VAO.base + l * VAO.a, -0.95]
export function condominio() {
  const g = new THREE.Group(), v = COR.violeta, L = VAO.col * VAO.l + 0.16, topo = VAO.base + VAO.lin * VAO.a, P = 2.1
  for (let i = 0; i <= VAO.lin; i++) g.add(pose(caixa(L + 0.24, 0.16, P + 0.14, i % 4 ? v : '#7d64ea', 0.03), 0, VAO.base + i * VAO.a - 0.09, -P / 2 + 0.02))
  for (let i = 0; i <= VAO.col; i++) g.add(pose(caixa(0.14, topo, P, v, 0.03), (i - 2) * VAO.l, topo / 2, -P / 2))
  g.add(pose(caixa(L, topo, 0.12, '#4a36a8', 0.02), 0, topo / 2, -P - 0.02))
  // portaria
  g.add(pose(caixa(L, VAO.base - 0.16, P - 0.3, '#5a43c4', 0.03), 0, (VAO.base - 0.16) / 2, -P / 2 - 0.05))
  const p = luz('#ffd890'); g.add(pose(caixa(2.0, 1.46, 0.1, COR.creme, 0.04), 0, 0.73, -0.12), pose(caixa(1.76, 1.34, 0.1, p, 0.02), 0, 0.67, -0.08), pose(caixa(0.06, 1.34, 0.12, COR.creme, 0.02), 0, 0.67, -0.06))
  const lats = [-1, 1].map((s) => { const m = luz('#ffd890'); g.add(pose(caixa(1.5, 0.7, 0.1, m, 0.03), s * 2.75, 0.95, -0.1)); return m })
  g.add(pose(caixa(3.0, 0.34, 0.1, COR.noite, 0.04), 0, 1.68, 0.06), pose(placa(T.adm, 2.86, 0.28, { brilho: 0.3 }), 0, 1.68, 0.118))
  // letreiro do telhado
  const l3 = letras3d(T.rede, T.rede.length > 11 ? 0.86 : 1.0, 0.22, mat(COR.rosa, { emissive: COR.rosa, emissiveIntensity: 0.0 }))
  l3.position.set(0, topo + 0.42, -0.6); g.add(l3)
  const hastes = new THREE.Group(); for (const c of l3.children) hastes.add(pose(caixa(0.06, 0.46, 0.06, COR.noite, 0.02), c.position.x, topo + 0.2, -0.55)); g.add(hastes)
  g.userData = { luzes: [p, ...lats], letras: l3, topo }
  return g
}

/** Material que recebe a onda de tinta: cru até o raio passar, colorido depois. */
export const onda = { value: 0 }, origemOnda = { value: new THREE.Vector3() }
export function pintavel(cor, cru = '#efe6d6') {
  const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.82 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { onda, origemOnda, cru: { value: new THREE.Color(cru) } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.0)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform float onda; uniform vec3 origemOnda, cru;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float raio = distance(vMundo, origemOnda) + 0.16 * sin(vMundo.x * 5.0 + vMundo.y * 4.0) + 0.1 * sin(vMundo.y * 11.0 - vMundo.x * 3.0);
        diffuseColor.rgb = mix(cru, diffuseColor.rgb, smoothstep(raio, raio + 0.05, onda));`)
  }
  m.customProgramCacheKey = () => 'pintavel'
  return m
}

/** A casa própria: loja embaixo, casa em cima. Cada parte cresce sozinha. Largura 5, frente em z=+1.8. */
export function casa() {
  const g = new THREE.Group(), pt = {}, P = 3.4, F = P / 2, L = 5
  const parte = (nome, y, ...f) => { const p = grupo(...f); p.position.y = y; g.add(p); pt[nome] = p; return p }
  const parede = pintavel(COR.tomate), alto = pintavel(COR.creme), branco = pintavel(COR.creme), menta = pintavel(COR.menta), telha = pintavel(COR.violeta), azul = pintavel(COR.acafrao)
  parte('base', 0, pose(caixa(L + 0.5, 0.18, P + 0.6, COR.calcada, 0.05), 0, 0.09, 0.05), pose(caixa(1.4, 0.1, 0.5, COR.calcada, 0.03), 0, 0.05, F + 0.55))
  parte('terreo', 0.18, pose(caixa(L, 2.2, P, parede, 0.07), 0, 1.1, 0))
  parte('andar', 2.38, pose(caixa(L + 0.16, 0.16, P + 0.16, branco, 0.04), 0, 0.08, 0), pose(caixa(L - 0.2, 1.75, P - 0.2, alto, 0.06), 0, 1.0, 0))
  // telhado de duas águas com a empena para a frente
  const yT = 4.27, h = 1.55, mv = L / 2 + 0.05
  const emp = new THREE.Shape([new THREE.Vector2(-mv + 0.15, 0), new THREE.Vector2(mv - 0.15, 0), new THREE.Vector2(0, h - 0.06)])
  const eg = new THREE.Mesh(new THREE.ExtrudeGeometry(emp, { depth: P - 0.24, bevelEnabled: false }), alto); eg.position.z = -F + 0.12; eg.castShadow = eg.receiveShadow = true
  const agua = (s) => { const c = Math.hypot(mv + 0.3, h + 0.18), m = caixa(c, 0.17, P + 0.5, telha, 0.05); m.position.set((s * (mv + 0.3)) / 2, h / 2 - 0.02, 0); m.rotation.z = -s * Math.atan2(h + 0.18, mv + 0.3); return m }
  const redonda = luz(), aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 12, 28), menta); aro.castShadow = true
  const rd = cilindro(0.33, 0.33, 0.06, redonda, 28); rd.rotation.x = Math.PI / 2
  parte('telhado', yT, eg, agua(1), agua(-1), pose(aro, 0, 0.62, F - 0.08), pose(rd, 0, 0.62, F - 0.1))
  parte('chamine', yT + 0.35, pose(caixa(0.55, 1.35, 0.55, parede, 0.05), 1.45, 0.68, -0.5), pose(caixa(0.7, 0.16, 0.7, branco, 0.04), 1.45, 1.36, -0.5))
  // térreo: porta e vitrines
  const vit = [], jan = [redonda]
  for (const s of [-1, 1]) {
    const v = luz('#ffc765'); vit.push(v)
    parte(s < 0 ? 'vitE' : 'vitD', 0.38, pose(caixa(1.62, 1.3, 0.12, branco, 0.04), s * 1.5, 0.65, F), pose(caixa(1.44, 1.12, 0.12, v, 0.03), s * 1.5, 0.65, F + 0.03), pose(caixa(1.7, 0.1, 0.36, branco, 0.03), s * 1.5, 0.0, F + 0.12))
    const j = luz('#ffc765'); jan.push(j)
    parte(s < 0 ? 'janE' : 'janD', 2.95, pose(caixa(1.0, 1.02, 0.1, menta, 0.04), s * 1.35, 0.5, F - 0.08), pose(caixa(0.84, 0.86, 0.1, j, 0.02), s * 1.35, 0.5, F - 0.05), pose(caixa(0.05, 0.86, 0.12, menta, 0.01), s * 1.35, 0.5, F - 0.03),
      pose(caixa(1.12, 0.2, 0.26, azul, 0.04), s * 1.35, -0.02, F + 0.06), ...[-0.36, -0.12, 0.12, 0.36].map((d, i) => pose(bola(0.11, i % 2 ? COR.rosa : COR.menta, 12), s * 1.35 + d, 0.13, F + 0.06)))
  }
  const portaLuz = luz('#ffd890'), folha = grupo(pose(caixa(0.86, 1.66, 0.09, menta, 0.04), 0.43, 0.83, 0), pose(caixa(0.56, 0.6, 0.1, portaLuz, 0.03), 0.43, 1.18, 0.01), pose(bola(0.055, COR.acafrao, 12), 0.74, 0.75, 0.08))
  folha.position.set(-0.43, 0, F + 0.05)
  const vao = luz('#ffd890'); parte('porta', 0.18, pose(caixa(1.06, 1.8, 0.1, branco, 0.04), 0, 0.9, F), pose(caixa(0.88, 1.68, 0.1, vao, 0.02), 0, 0.84, F + 0.015), folha)
  parte('toldo', 2.18, pose(toldo(L + 0.1, 0.38, 0.78, menta, branco, 14), 0, 0, F))
  // letreiro que entra por cima, com lâmpadas
  const lamp = luz('#ffdf9a'), pl = grupo(caixa(3.7, 0.66, 0.14, COR.noite, 0.06), pose(placa(T.nome, 3.5, 0.52, { cor: COR.acafrao, brilho: 0.4 }), 0, 0, 0.075))
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) pl.add(pose(bola(0.038, lamp, 8), -1.74 + i * 0.29, s * 0.285, 0.08))
  pl.position.z = F + 0.12; const pp = parte('placa', 2.6, pl)
  // conteúdo: quadros e produtos que pulam para a vitrine
  const itens = []
  const cs = [COR.menta, COR.rosa, COR.ciano, COR.violeta, COR.tomate, COR.acafrao]
  for (let i = 0; i < 6; i++) { const it = i % 3 === 1 ? bola(0.17, cs[i], 16) : caixa(0.28, i % 3 ? 0.5 : 0.36, 0.14, cs[i], 0.04); const y = 0.45 + (i % 3 === 1 ? 0.17 : i % 3 ? 0.25 : 0.18); it.position.set((i < 3 ? -1.5 : 1.5) + ((i % 3) - 1) * 0.42, y, F + 0.2); it.userData.y = y; g.add(it); itens.push(it) }
  g.userData = { pt, vit, jan, porta: [portaLuz, vao], folha, lamp, placa: pp, itens }
  return g
}

export function garra() {
  const g = new THREE.Group(), aco = mat('#cfcbe0', { roughness: 0.35, metalness: 0.55 }), dedos = []
  g.add(pose(cilindro(0.045, 0.045, 16, COR.noite, 10), 0, 8.5, 0), pose(cilindro(0.34, 0.5, 0.42, COR.tomate, 28), 0, 0.42, 0), pose(cilindro(0.2, 0.2, 0.3, aco, 20), 0, 0.72, 0), pose(cilindro(0.52, 0.52, 0.09, COR.acafrao, 28), 0, 0.24, 0))
  for (let i = 0; i < 4; i++) {
    const giro = new THREE.Group(), d = new THREE.Group(); giro.rotation.y = Math.PI / 4 + (i * Math.PI) / 2
    d.add(pose(caixa(0.95, 0.13, 0.2, aco, 0.05), 0.42, 0, 0))
    const b = pose(caixa(0.13, 0.95, 0.2, aco, 0.05), 0.86, -0.42, 0); d.add(b)
    const u = pose(caixa(0.32, 0.12, 0.2, COR.tomate, 0.04), 0.74, -0.86, 0); d.add(u)
    d.position.set(0.12, 0.2, 0); giro.add(d); g.add(giro); dedos.push(d)
  }
  g.userData.dedos = dedos; return g
}
