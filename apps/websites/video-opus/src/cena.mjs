// A história: tudo é função pura de t, então cada quadro (e cada amostra dentro dele) é independente.
import * as THREE from 'three'
import { T, COR, mat, pose, caixa, cilindro, bola, luz, letras3d, placa, lojinha, arvore, poste, condominio, casa, garra, VAO, posVao, onda, origemOnda, carregaFonte } from './pecas.mjs'
import { lim, mix, rampa, suave, sai, entra, mola, treme, quica, acaso, trilho } from './util.mjs'

const PX = -6.5, CX = 8.2, CZ = -1.2
const V = (x, y, z) => new THREE.Vector3(x, y, z)

export async function criaCena(M, placas) {
  Object.assign(T, placas)
  await carregaFonte('fontes/Bungee-Regular.ttf')
  const S = new THREE.Scene(); S.background = new THREE.Color(); S.fog = new THREE.Fog('#fff', 34, 78)
  const seg = (o) => (S.add(o), o)

  // ── tabuleiro ──────────────────────────────────────────────────────────────
  const mesaM = new THREE.MeshStandardMaterial({ roughness: 0.95 })
  const mesa = new THREE.Mesh(new THREE.CircleGeometry(140, 48), mesaM); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -0.75; mesa.receiveShadow = true; seg(mesa)
  seg(pose(caixa(31, 0.7, 19, COR.madeira, 0.12), 0.8, -0.42, -1.2))
  seg(pose(caixa(30.6, 0.1, 18.6, '#d9c6ea', 0.04), 0.8, -0.06, -1.2))
  seg(pose(caixa(30.6, 0.1, 4.3, COR.calcada, 0.03), 0.8, -0.03, 1.95))
  for (let i = 0; i < 22; i++) seg(pose(caixa(0.03, 0.02, 4.2, '#cdb99b', 0.005), -13.6 + i * 1.4, 0.015, 1.95))
  seg(pose(caixa(30.6, 0.06, 3.6, COR.rua, 0.02), 0.8, -0.02, 6.0))
  for (let i = 0; i < 13; i++) seg(pose(caixa(1.2, 0.02, 0.12, COR.creme, 0.005), -13 + i * 2.35, 0.015, 6.0))
  // quarteirão de papelão ao fundo
  const fundoL = []
  ;[[-13, 5.5, -7.5, 2.4], [-10.2, 8.4, -8, 2.2], [-7, 6, -8.4, 3], [-3.2, 7.2, -7.6, 2.4], [-0.2, 4.4, -7.4, 2.6], [2.8, 6.6, -8.4, 2.4], [6, 4.8, -8, 2.8], [9.4, 7.4, -8.6, 2.6], [12.6, 5.2, -7.6, 2.8], [1.4, 2.8, -5, 1.8], [13.6, 3.2, -4.6, 1.8]].forEach(([x, h, z, l], i) => {
    seg(pose(caixa(l, h, 2, ['#e8c9d6', '#cfc3ee', '#f0d9b8', '#bfe0dc'][i % 4], 0.06), x, h / 2, z))
    for (let a = 0; a < Math.floor(h / 0.95) - 1; a++) for (let c = 0; c < 3; c++) { const m = luz('#ffbf66'); m.color.set('#8d84b8'); m.userData.v = acaso(i * 31 + a * 7 + c); fundoL.push(m); seg(pose(caixa(l * 0.17, 0.46, 0.06, m, 0.02), x + (c - 1) * l * 0.28, 0.9 + a * 0.95, z + 1.01)) }
  })
  ;[[-12.6, 1.5, 1.9], [-1.0, -1.4, 1.7], [0.9, -2.4, 2.3], [3.2, -1.6, 1.6], [13.6, -0.6, 2.3], [14.3, 1.2, 1.5], [-13.2, -2.5, 2.4], [4.2, -4, 2.6]].forEach(([x, z, h], i) => { const a = arvore(h, i % 3 === 1 ? '#8ccf6a' : COR.menta); a.rotation.y = i * 1.3; seg(pose(a, x, 0, z)) })
  const postes = [-12, -1.2, 2.4, 13.0].map((x) => seg(pose(poste(), x, 0, 0.3)))
  const pl = [[-1.2, 2, 0.6], [2.4, 2, 0.6], [13, 2, 0.6], [-12, 2, 0.6]].map((p) => seg(pose(new THREE.PointLight('#ffbe6b', 0, 9, 1.8), ...p)))
  const luzCasa = seg(pose(new THREE.PointLight('#ffb657', 0, 12, 1.6), CX, 1.7, CZ + 3.1))
  const luzPort = seg(pose(new THREE.PointLight('#ffc46b', 0, 10, 1.7), PX, 1.5, 1.4))

  // ── condomínio e lojinhas ──────────────────────────────────────────────────
  const pr = seg(pose(condominio(), PX, 0, 0))
  const nomes = T.lojas
  const cores = [COR.rosa, COR.menta, COR.ciano, COR.creme, COR.tomate, COR.ciano, COR.rosa, COR.menta, COR.creme, COR.menta, COR.tomate, COR.rosa, COR.ciano, COR.creme, COR.menta, COR.tomate]
  const lojas = nomes.map((n, i) => { const o = seg(lojinha(n || T.negocio, n ? cores[i] : COR.acafrao, { sua: !n })); o.userData.vao0 = i; return o })
  const eu = lojas[1]
  const nova = seg(lojinha(T.nova, COR.rosa)); nova.visible = false
  // ondas de "regras novas": pares que trocam de vão, coluna + linha*4
  const trocas = [[[1, 10], [4, 15], [0, 7]], [[10, 12], [3, 5], [8, 14]], [[12, 7], [2, 9], [6, 13]]]
  const cenaVao = (v) => { const [x, y, z] = posVao(v % 4, v >> 2); return V(x + PX, y, z) }
  const DUR = 0.58
  const roteiroVao = lojas.map((_, i) => { let v = i; return trocas.map((tr) => { const p = tr.find((q) => q.includes(v)); const de = v; let frente = 0; if (p) { frente = p[0] === v ? 1 : 2; v = p[0] === v ? p[1] : p[0] } return { de, para: v, frente } }) })
  const vaoFinal = cenaVao(roteiroVao[1][2].para)
  const lugar = (i, t) => {
    let p = cenaVao(i)
    roteiroVao[i].forEach((r, k) => {
      const a = M.embaralha + k * 0.6; if (t < a) return
      const q = cenaVao(r.para); if (!r.frente) { p = q; return }
      const o = cenaVao(r.de), u = rampa(t, a, DUR), s = suave(u, 0.18, 0.62), z = Math.min(suave(u, 0, 0.3), 1 - suave(u, 0.7, 0.3)) * (r.frente === 1 ? 2.2 : 4.1)
      p = V(mix(o.x, q.x, s), mix(o.y, q.y, s), o.z + z)
    })
    return p
  }

  // ── corações: o alcance ────────────────────────────────────────────────────
  const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.7, 0.0, -0.55, 0.55, -0.25, 0.5); hs.bezierCurveTo(-0.08, 0.48, 0, 0.3, 0, 0.25); hs.bezierCurveTo(0, 0.3, 0.08, 0.48, 0.25, 0.5); hs.bezierCurveTo(0.55, 0.55, 0.7, 0, 0, -0.5)
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }); hg.center()
  const NH = 90, cor3 = new THREE.InstancedMesh(hg, mat(COR.tomate), NH); cor3.castShadow = true; cor3.frustumCulled = false; seg(cor3)
  const meus = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: COR.tomate, roughness: 0.6 })); m.castShadow = true; return seg(m) })
  const cT = new THREE.Color(COR.tomate), cZ = new THREE.Color('#8b87a3')

  // ── gente ──────────────────────────────────────────────────────────────────
  const viagens = [], coresG = [COR.tomate, COR.acafrao, COR.menta, COR.rosa, COR.ciano, COR.violeta, COR.creme], pele = ['#f2c39b', '#c98a5e', '#8a5a3c', '#e8b088']
  const viagem = (t0, vel, ...pts) => { const p = pts.map((q) => V(q[0], 0, q[1])), c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + p[i].distanceTo(p[i - 1])); viagens.push({ t0, vel, p, c, L: c.at(-1), dur: c.at(-1) / vel, n: viagens.length }) }
  for (let i = 0; i < 105; i++) { // movimento do condomínio
    const a = acaso(i), b = acaso(i + 500), esq = i % 5 < 3, z = 1.3 + 2.4 * b
    viagem(-4 + i * 0.36, 1.35 + a * 0.6, esq ? [-14, z] : [5.4, i * 0.36 > 28 ? 1.15 : z > 2 && z < 3.3 ? 3.6 : z], [PX + (esq ? -1.4 : 1.6) + a, z * 0.7 + 0.4], [PX + (a - 0.5) * 0.9, 0.0])
  }
  for (let i = 0; i < 34; i++) { // gente que sai do condomínio e vai para a casa
    const a = acaso(i + 900), z = 1.55 + acaso(i + 950) * 1.1
    viagem(M.movimento - 1.0 + i * 0.42, 2.5 + a * 0.5, [PX + (a - 0.5) * 0.9, 0.0], [PX + 1 + a, z], [CX - 1.2, z], [CX + (a - 0.5) * 0.3, CZ + 1.9])
  }
  for (let i = 0; i < 8; i++) viagem(M.jogada - 3.2 + i * 0.75, 1.5, [15.2, 1.8 + acaso(i + 70)], [CX + 1.4, 1.6 + acaso(i + 71) * 0.6], [CX + 0.1, CZ + 1.9])
  const NV = viagens.length, inst = (g, m) => { const o = new THREE.InstancedMesh(g, m, NV); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return seg(o) }
  const cg = new THREE.CylinderGeometry(0.075, 0.135, 0.36, 14); cg.translate(0, 0.33, 0)
  const pg = new THREE.CapsuleGeometry(0.042, 0.13, 3, 8); pg.translate(0, -0.075, 0)
  const bg = new THREE.SphereGeometry(0.115, 16, 12); bg.translate(0, 0.6, 0)
  const kg = new THREE.SphereGeometry(0.122, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52); kg.rotateX(-0.45); kg.translate(0, 0.612, 0)
  const branco = () => new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8 })
  const corpo = inst(cg, branco()), cabeca = inst(bg, branco()), cabelo = inst(kg, branco()), per = [inst(pg, mat(COR.noite)), inst(pg, mat(COR.noite))]
  const cc = new THREE.Color()
  for (let i = 0; i < NV; i++) { corpo.setColorAt(i, cc.set(coresG[i * 3 % 7])); cabeca.setColorAt(i, cc.set(pele[(i * 5) % 4])); cabelo.setColorAt(i, cc.set(['#3a2430', '#1f1950', '#6b3a22', '#f3c25b'][(i * 7) % 4])) }

  // caminho aceso do condomínio até a casa
  const NP = 24, trilha = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20), new THREE.MeshStandardMaterial({ color: COR.acafrao, emissive: '#ff9d1f', emissiveIntensity: 0.5 }), NP); trilha.frustumCulled = false; trilha.receiveShadow = true; seg(trilha)
  const seuSite = letras3d(T.site, 0.72, 0.18, mat(COR.creme, { emissive: '#ffd9a0', emissiveIntensity: 0.5 })); seg(pose(seuSite, CX + 0.5, 0.02, 3.5))
  const xs = seuSite.children.map((c) => c.position.x)

  // ── terreno, planta e casa ─────────────────────────────────────────────────
  const terra = seg(pose(caixa(7.6, 0.06, 5.6, COR.terra, 0.03), CX, 0.0, CZ - 0.3))
  const grama = seg(new THREE.Group()); grama.position.set(CX, 0, CZ - 0.3); grama.add(pose(caixa(7.8, 0.22, 5.8, COR.grama, 0.08), 0, 0, 0))
  const estacas = [[-3.7, -2.7], [3.7, -2.7], [-3.7, 2.7], [3.7, 2.7]].map(([x, z]) => { const e = pose(caixa(0.12, 0.55, 0.12, COR.creme, 0.03), x, 0.35, z); grama.add(e); return e })
  const flores = Array.from({ length: 16 }, (_, i) => { const f = bola(0.08, [COR.rosa, COR.acafrao, COR.creme][i % 3], 10); f.position.set((i % 2 ? 1 : -1) * (2.95 + acaso(i) * 0.6), 0.15, -1.6 + acaso(i + 9) * 4.0); grama.add(f); return f })
  const giz = new THREE.MeshStandardMaterial({ color: '#dff6ff', emissive: '#9be4ff', emissiveIntensity: 0.9 }), linhas = []
  const linha = (a, b, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 1), giz); m.userData = { a, b, at, d: a.distanceTo(b) }; m.lookAt; seg(m); linhas.push(m) }
  { const x0 = CX - 2.5, x1 = CX + 2.5, z0 = CZ - 1.7, z1 = CZ + 1.7, y0 = 0.14, y1 = 4.3, q = [V(x0, y0, z1), V(x1, y0, z1), V(x1, y0, z0), V(x0, y0, z0)]
    q.forEach((p, i) => { const n = q[(i + 1) % 4]; linha(p, n, i * 0.07); linha(p, V(p.x, y1, p.z), 0.22 + i * 0.04); linha(V(p.x, 2.4, p.z), V(n.x, 2.4, n.z), 0.38); linha(V(p.x, y1, p.z), V(n.x, y1, n.z), 0.46) })
    for (const z of [z0, z1]) for (const x of [x0, x1]) linha(V(x, y1, z), V(CX, 5.85, z), 0.55); linha(V(CX, 5.85, z0), V(CX, 5.85, z1), 0.65)
    linha(V(CX - 0.55, y0, z1), V(CX - 0.55, 2, z1), 0.42); linha(V(CX + 0.55, y0, z1), V(CX + 0.55, 2, z1), 0.42); linha(V(CX - 0.55, 2, z1), V(CX + 0.55, 2, z1), 0.5); linha(V(CX - 1, y0, z0), V(CX - 1, y0, z1), 0.3) }
  const ca = seg(pose(casa(), CX, 0.1, CZ)), C = ca.userData
  origemOnda.value.set(CX, 0.5, CZ + 1.7)
  const obra = { base: 0.35, terreo: 0.55, porta: 0.95, vitE: 0.9, vitD: 1.0, andar: 0.85, janE: 1.2, janD: 1.28, telhado: 1.15, chamine: 1.42, toldo: 1.5 }

  // placa do domínio, caixa de correio
  const dom = seg(new THREE.Group()); dom.position.set(CX - 3.1, 0.1, CZ + 2.75)
  dom.add(pose(caixa(0.12, 1.5, 0.12, COR.madeira, 0.03), 0, 0.75, 0), pose(caixa(2.3, 0.56, 0.1, COR.creme, 0.07), 0, 1.4, 0.06), pose(placa(T.dominio, 2.16, 0.44, { fundo: COR.creme, cor: COR.noite, familia: 'Figtree', peso: 800, folga: 0.94, brilho: 0.22 }), 0, 1.4, 0.115)); dom.rotation.y = 0.16
  const cor = seg(new THREE.Group()); cor.position.set(CX + 3.0, 0.1, CZ + 2.75); cor.rotation.y = -0.3
  const tubo = cilindro(0.3, 0.3, 0.8, COR.tomate, 24); tubo.rotation.x = Math.PI / 2
  const bandeira = new THREE.Group(); bandeira.add(pose(caixa(0.05, 0.42, 0.05, COR.acafrao, 0.02), 0, 0.21, 0), pose(caixa(0.05, 0.18, 0.24, COR.acafrao, 0.02), 0, 0.36, 0.1)); bandeira.position.set(0.33, 1.1, 0.05)
  const boca = cilindro(0.23, 0.23, 0.05, COR.noite, 24); boca.rotation.x = Math.PI / 2
  cor.add(pose(caixa(0.13, 1, 0.13, COR.madeira, 0.03), 0, 0.5, 0), pose(caixa(0.6, 0.34, 0.8, COR.tomate, 0.03), 0, 0.98, 0), pose(tubo, 0, 1.14, 0), pose(boca, 0, 1.12, 0.39), bandeira)
  const cartas = Array.from({ length: 5 }, (_, i) => { const e = new THREE.Group(); e.add(caixa(0.42, 0.28, 0.03, COR.creme, 0.02)); for (const s of [-1, 1]) { const f = pose(caixa(0.24, 0.018, 0.012, COR.tomate, 0.004), s * 0.095, 0.05, 0.02); f.rotation.z = s * 0.55; e.add(f) } return seg(e) })
  const varal = seg(new THREE.Group()), lv = luz('#ffd27a') // cordão de luzes da festa de inauguração
  for (const [a, b] of [[V(2.4, 2.1, 0.3), V(CX - 2.6, 4.2, CZ + 1.7)], [V(CX + 2.6, 4.2, CZ + 1.7), V(13, 2.1, 0.3)]]) for (let i = 1; i < 10; i++) { const u = i / 10, p = a.clone().lerp(b, u); p.y -= Math.sin(Math.PI * u) * 0.5; varal.add(pose(bola(0.065, lv, 8), p.x, p.y, p.z)) }
  const ga = seg(garra()); ga.scale.setScalar(1.3)
  const NF = 56, po = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 9), mat('#fff3df'), NF); po.castShadow = true; po.frustumCulled = false; seg(po)
  const poeiras = [[M.impacto, 0.9, 2.6, 1.1], [M.terreno, CX, CZ + 0.4, 2.2], [M.planta + 0.7, CX, CZ + 1.5, 2.6], [M.nome + 0.32, CX, CZ + 2.2, 0]]

  // ── luz do dia ─────────────────────────────────────────────────────────────
  const sol = seg(new THREE.DirectionalLight('#fff', 1)), ceu = seg(new THREE.DirectionalLight('#fff', 1)), base = seg(new THREE.HemisphereLight('#fff', '#fff', 0.3)); seg(sol.target); seg(ceu.target)
  for (const [l, n] of [[sol, 2048], [ceu, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.035; l.shadow.camera.near = 1; l.shadow.camera.far = 90 }
  const H = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b] }
  //      instante            azim  elev  sol          int   céu        int  fundo      noite
  const dia = (t, az, el, cs, is, cc, ic, f, n) => [t, [az, el], H(cs), [is], H(cc), [ic], H(f), [n]]
  const clima = trilho([
    dia(0, -0.75, 0.62, '#ffd9a8', 3.0, '#cfe0ff', 1.15, '#f6c9a0', 0),
    dia(M.gente, -0.35, 0.95, '#fff0d8', 3.1, '#d6e8ff', 1.25, '#f3d3ac', 0),
    dia(M.embaralha, -0.1, 1.0, '#fff0dc', 2.9, '#d3e2ff', 1.2, '#ecc7ae', 0),
    dia(M.tranca, 0.1, 0.95, '#cfd4f2', 1.2, '#aeb8ea', 1.3, '#8f8fc0', 0.15),
    dia(M.impacto, 0.2, 0.9, '#d5d8f6', 1.15, '#a3aeea', 1.35, '#6f70ab', 0.3),
    dia(M.pulo0, 0.3, 0.8, '#d6cdec', 1.0, '#a3abe4', 1.25, '#7f7ab4', 0.25),
    dia(M.terreno, 0.55, 0.72, '#ffe0ae', 2.9, '#cfdcff', 1.15, '#f2bd93', 0),
    dia(M.dominio, 0.7, 0.62, '#ffd59a', 3.1, '#d3d9ff', 1.1, '#f5b98a', 0),
    dia(M.escapa, 0.85, 0.5, '#ffc07a', 2.9, '#cbc8ff', 1.0, '#f29f78', 0.1),
    dia(M.traz, 1.05, 0.34, '#ff9a5c', 2.1, '#a99cf0', 0.95, '#c56f86', 0.55),
    dia(M.construa, 1.1, 0.42, '#8f8bff', 0.62, '#5e59c8', 0.8, '#332a78', 1),
    dia(M.cta, 1.0, 0.55, '#8f94ff', 0.6, '#5a55c4', 0.72, '#251e62', 1),
  ])

  // ── câmera ─────────────────────────────────────────────────────────────────
  const k = (t, p, a, f = 26, ab = 0.05) => [t, p, a, [f, ab]]
  const cam = trilho([
    k(0, [-6.75, 2.95, 5.0], [-7.52, 2.9, 0], 26, 0.06), k(M.recuo - 0.2, [-7.05, 2.9, 4.7], [-7.54, 2.88, 0], 26, 0.06),
    k(M.etiquetas - 0.1, [-5.0, 4.2, 10.4], [-6.75, 3.95, 0], 26, 0.07), k(M.letreiro - 0.4, [-4.4, 4.6, 11.6], [-6.6, 4.3, 0], 26, 0.07),
    k(M.letreiro + 1.7, [-0.6, 6.4, 23.5], [-5.4, 5.35, 0], 26, 0.13), k(M.gente - 0.7, [-3.0, 5.0, 20], [-5.8, 4.7, 0], 26, 0.12),
    k(M.gente + 1.3, [-10.8, 1.9, 13.5], [-6.8, 2.7, 0], 28, 0.09), k(M.embaralha - 1.7, [-9.6, 2.6, 14.5], [-6.6, 3.5, 0], 28, 0.09),
    k(M.embaralha, [-5.4, 5.3, 18.5], [-6.3, 5.1, 0], 28, 0.1), k(M.embaralha + 1.5, [-4.0, 5.0, 16.5], [-5.6, 4.7, 0], 28, 0.1),
    k(M.alcance + 0.7, [-0.9, 3.7, 10.6], [-3.4, 3.4, 0.3], 28, 0.07), k(M.tranca - 0.4, [-2.2, 4.3, 6.7], [-3.3, 4.45, 0], 26, 0.06), k(M.garra - 0.1, [-2.6, 4.35, 6.2], [-3.3, 4.45, 0], 26, 0.06),
    k(M.fecha, [1.4, 4.3, 12.2], [-2.4, 4.6, 1.2], 28, 0.07), k(M.solta - 0.1, [2.6, 3.0, 12.6], [-0.2, 3.1, 2.0], 28, 0.07),
    k(M.impacto + 0.1, [3.5, 1.45, 10.4], [0.4, 0.95, 2.4], 28, 0.07), k(M.pulo0 - 0.4, [3.1, 1.3, 9.2], [0.1, 0.95, 2.2], 28, 0.06),
    k(M.pulo0 + 1.6, [5.0, 1.9, 11.6], [4.0, 1.4, 1.6], 28, 0.06), k(M.terreno, [9.8, 3.4, 13.6], [CX, 1.5, 0], 28, 0.07),
    k(M.planta + 0.35, [12.4, 7.0, 12.6], [CX, 1.7, -0.9], 28, 0.07), k(M.cores, [12.6, 5.2, 14.6], [CX, 2.75, -0.8], 27, 0.07),
    k(M.nome, [8.9, 3.4, 15.6], [CX, 3.1, 0], 26, 0.07), k(M.fachada + 1.1, [7.4, 3.1, 15.6], [CX - 0.1, 3.05, 0], 26, 0.07),
    k(M.dominio + 0.5, [5.2, 2.0, 9.6], [6.2, 1.75, 0.9], 27, 0.06), k(M.contatos - 0.5, [5.5, 2.0, 9.3], [6.3, 1.75, 0.9], 27, 0.06),
    k(M.contatos + 0.7, [11.0, 1.95, 9.2], [10.2, 1.6, 0.9], 27, 0.06), k(M.conteudo - 0.4, [10.6, 1.95, 9.0], [9.9, 1.6, 0.8], 27, 0.06),
    k(M.conteudo + 0.6, [8.4, 1.85, 8.2], [CX, 1.75, 0.3], 27, 0.05), k(M.garra2 + 0.1, [8.6, 2.0, 9.0], [CX, 2.1, 0.2], 27, 0.05),
    k(M.agarra2, [11.6, 3.3, 19.5], [CX, 4.35, -0.8], 27, 0.08), k(M.escapa + 0.7, [11.0, 3.3, 19.0], [CX, 4.3, -0.8], 27, 0.08),
    k(M.jogada + 1.4, [3.4, 9.0, 30], [0.9, 4.1, 0], 27, 0.13), k(M.traz + 1.2, [2.6, 8.0, 29.4], [0.9, 4.1, 0], 27, 0.13),
    k(M.fecho + 0.7, [-0.2, 6.4, 25.5], [-1.2, 4.6, 0], 27, 0.12), k(M.construa + 1.2, [7.4, 2.7, 15.4], [CX - 0.1, 3.0, 0], 27, 0.07),
    k(M.cta + 0.3, [4.6, 3.0, 18.6], [4.2, 3.3, 0], 27, 0.07), k(M.total, [4.4, 2.85, 17.6], [4.35, 3.2, 0], 27, 0.07),
  ])

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), zero = new THREE.Matrix4().makeScale(0, 0, 0)
  const some = (o, s) => { o.visible = s > 0.002; o.scale.setScalar(Math.max(0.001, s)) }

  function anima(t) {
    const cl = clima(t), noite = cl[13]
    // ── lojinhas ──
    lojas.forEach((o, i) => {
      const u = o.userData; o.position.copy(lugar(i, t)); o.rotation.set(0, 0, 0); o.scale.setScalar(1)
      const at = M.etiquetas + (i === 1 ? 0 : 0.12 + 0.03 * i); some(u.et, mola(t, at)); u.et.rotation.z = treme(t, at + 0.1, 1.8, 2.2) * 0.6 + 0.03 * Math.sin(t * 1.7 + i)
      const apaga = i === 1 ? 0 : suave(t, M.fecho + 0.1 + acaso(i + 3) * 2.6, 0.12)
      u.vidro.emissiveIntensity = mix(0.55, 1.5, noite) * (1 - apaga); u.porta.emissiveIntensity = mix(0.45, 1.2, noite) * (1 - apaga)
      u.aco.visible = u.cad.visible = false
    })
    // ── você: perde o alcance, é trancado, despejado e pula até o terreno ──
    { const u = eu.userData, F = suave(t, M.pulo0 - 0.55, 0.35), fechada = entra(t, M.tranca, 0.2) * (1 - F)
      const luzEu = (1 - 0.55 * suave(t, M.alcance, 0.4)) * (1 - rampa(t, M.tranca, 0.2)) + F
      u.vidro.emissiveIntensity = 0.75 * luzEu; u.porta.emissiveIntensity = 0.6 * luzEu
      u.aco.visible = fechada > 0.01; u.aco.scale.y = Math.max(0.01, fechada); u.aco.position.y = 1.02 * (1 - fechada)
      const cad = mola(t, M.tranca + 0.5, 3, 8) * (1 - rampa(t, M.pulo0 - 0.7, 0.15)); some(u.cad, cad); u.cad.rotation.z = 0.3 * treme(t, M.tranca + 0.5, 3, 4)
      eu.rotation.z = treme(t, M.tranca + 0.2, 7, 9) * 0.03
      if (t > M.garra) {
        const sz = suave(t, M.garra + 0.1, 0.5) * 2.3, leva = suave(t, M.puxa, M.solta - M.puxa - 0.1), y0 = vaoFinal.y
        eu.position.set(mix(vaoFinal.x, 0.9, leva), mix(y0, 2.9, leva) + 0.5 * Math.sin(Math.PI * leva), mix(vaoFinal.z + sz, 2.6, leva))
        eu.rotation.z = -0.16 * Math.sin(2 * Math.PI * leva) ; eu.rotation.y = 0.35 * leva
      }
      if (t > M.solta) {
        const cai = rampa(t, M.solta, M.impacto - M.solta), y = quica(t, M.solta, 2.9)
        eu.position.y = y; eu.rotation.z = t < M.impacto ? 0.3 * cai : 0.3 * Math.exp(-7 * (t - M.impacto)) * Math.cos(15 * (t - M.impacto)); eu.rotation.y = 0.35
        const am = 1 - 0.22 * Math.max(0, treme(t, M.impacto, 3.2, 7)); eu.scale.set(1 / Math.sqrt(am), am, 1 / Math.sqrt(am))
        u.letreiro.rotation.z = -0.24 * mola(t, M.impacto, 2, 4); u.et.visible = t < M.impacto
      } else u.letreiro.rotation.z = 0
      // acorda: treme, e vai aos pulos
      if (t > M.pulo0 - 0.6) {
        const D = (M.terreno - M.pulo0) / 7, s = lim((t - M.pulo0) / D, 0, 7), i = Math.min(6, Math.floor(s)), f = s - i, ult = i === 6
        const x = mix(0.9, CX, (i + f) / 7), z = mix(2.6, CZ, suave(s, 3.5, 3.5)), h = ult ? 1.5 : 0.62
        eu.position.set(x, 4 * h * f * (1 - f) + 0.08 * suave(s, 5.5, 1), z)
        const chao = t < M.pulo0 ? 0.14 * suave(t, M.pulo0 - 0.35, 0.3) : s >= 7 ? 0.28 * treme(t, M.terreno, 3, 7) : 0.16 * (Math.exp(-f * 9) + Math.exp(-(1 - f) * 9)) - 0.1 * Math.sin(Math.PI * f)
        eu.scale.set(1 / Math.sqrt(1 - chao), 1 - chao, 1 / Math.sqrt(1 - chao))
        eu.rotation.set(0, 0.35 * (1 - suave(s, 0, 2)), s < 7 && s > 0 ? -0.13 * Math.sin(2 * Math.PI * f) : t < M.pulo0 ? 0.06 * Math.sin(t * 46) * rampa(t, M.pulo0 - 0.6, 0.1) * (1 - rampa(t, M.pulo0 - 0.3, 0.1)) : 0)
        u.letreiro.rotation.z = -0.24 * (1 - mola(t, M.pulo0 - 0.35, 2, 5))
        const vira = 1 - suave(t, M.planta + 0.6, 0.5); eu.scale.multiplyScalar(Math.max(0.001, vira)); eu.visible = vira > 0.01
      } else eu.visible = true
    }
    // o vão nem esfria: outra loja entra pelo fundo
    { const s = sai(t, M.outraLoja, 0.4); nova.visible = s > 0; nova.position.set(vaoFinal.x, vaoFinal.y, vaoFinal.z - 0.8 * (1 - s)); nova.scale.setScalar(0.3 + 0.7 * s); const u = nova.userData; u.aco.visible = u.cad.visible = false; u.vidro.emissiveIntensity = u.porta.emissiveIntensity = mix(0.55, 1.5, noite) * (1 - suave(t, M.fimFecho - 1.1, 0.12)) }
    // ── prédio ──
    { const u = pr.userData; u.letras.children.forEach((c, i) => { const s = mola(t, M.letreiro + i * 0.06); c.scale.setScalar(Math.max(0.001, s)); c.visible = s > 0.01 }); u.letras.children[0].material.emissiveIntensity = 0.75 * noite * (1 - 0.88 * suave(t, M.fecho + 1.2, 0.2) * (Math.sin(t * 40) > -0.6 || t > M.fecho + 2 ? 1 : 0))
      u.luzes.forEach((l) => (l.emissiveIntensity = mix(0.5, 1.2, noite) * (1 - 0.75 * suave(t, M.construa, 1)))) }
    // ── corações ──
    let n = 0
    for (let i = 0; i < NH; i++) {
      const nasce = M.letreiro + 1.2 + i * 0.42, vd = 1.9, u = (t - nasce) / vd, lj = [0, 2, 5, 9, 4, 11, 6, 3, 14, 8, 10, 13][i % 12]
      if (u <= 0 || u >= 1 || nasce > M.fecho - 1) { cor3.setMatrixAt(i, zero); continue }
      const p = lojas[lj].position; e3.set(0, 0.5 * Math.sin(t * 2 + i), 0.2 * Math.sin(t * 3 + i)); v1.set(p.x + 0.4 * (acaso(i) - 0.5) + 0.12 * Math.sin(t * 3 + i), p.y + 0.9 + u * 1.5, p.z + 1.6 + u * 0.4)
      const s = 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.5; cor3.setMatrixAt(i, m4.compose(v1, q4.setFromEuler(e3), v2.set(s, s, s)))
    }
    cor3.instanceMatrix.needsUpdate = true
    meus.forEach((h, i) => {
      const a = M.gente + i * 0.12, s = mola(t, a) * (1 - suave(t, M.impacto + 2.6 + i * 0.05, 0.3)); some(h, s * 0.42); const p = t < M.alcance ? eu.position : vaoFinal
      const cai = M.alcance + i * 0.09, ang = (i / 6 - 0.5) * 2.1, dx = Math.sin(ang) * 1.25, dy = 1.15 + Math.cos(ang) * 0.75 + 0.06 * Math.sin(t * 2.4 + i * 2)
      h.position.set(p.x + dx, p.y + dy, p.z + 1.75); h.rotation.set(0, 0.35 * Math.sin(t * 2 + i), -ang * 0.35)
      h.material.color.copy(cT).lerp(cZ, suave(t, cai - 0.12, 0.2))
      if (t > cai) { h.position.y = 0.09 + quica(t, cai, p.y + dy - 0.09); const r = suave(t, cai, 0.8); h.position.z += (0.5 + 1.7 * acaso(i * 3 + 2)) * r; h.position.x += 0.9 * (acaso(i + 21) - 0.5) * r; h.rotation.set(-1.45 * r, 0, (i - 3) * 0.6 * r) }
    })
    // ── gente ──
    viagens.forEach((g, i) => {
      const d = (t - g.t0) * g.vel
      if (d <= 0 || d >= g.L) { for (const o of [corpo, cabeca, cabelo, ...per]) o.setMatrixAt(i, zero); return }
      let j = 1; while (d > g.c[j]) j++
      const u = (d - g.c[j - 1]) / (g.c[j] - g.c[j - 1]), a = g.p[j - 1], b = g.p[j], s = (1.05 + 0.3 * acaso(i + 40)) * lim(d / 0.5) * lim((g.L - d) / 0.35), ph = d * 6.4 + i
      let ry = Math.atan2(b.x - a.x, b.z - a.z); if (j < g.p.length - 1 && u > 0.9) { const c = g.p[j + 1]; let r2 = Math.atan2(c.x - b.x, c.z - b.z) - ry; r2 = Math.atan2(Math.sin(r2), Math.cos(r2)); ry += r2 * (u - 0.9) * 10 * 1 }
      const y = 0.03 + 0.045 * Math.abs(Math.sin(ph)); v1.set(mix(a.x, b.x, u), y, mix(a.z, b.z, u)); e3.set(0, ry, 0.07 * Math.sin(ph)); q4.setFromEuler(e3); m4.compose(v1, q4, v2.set(s, s, s))
      corpo.setMatrixAt(i, m4); cabeca.setMatrixAt(i, m4); cabelo.setMatrixAt(i, m4)
      for (const k of [0, 1]) { const pm = new THREE.Matrix4().makeRotationX((k ? 1 : -1) * 0.65 * Math.sin(ph)); pm.setPosition(k ? 0.055 : -0.055, 0.19, 0); per[k].setMatrixAt(i, pm.premultiply(m4)) }
    })
    for (const o of [corpo, cabeca, cabelo, ...per]) o.instanceMatrix.needsUpdate = true
    for (let i = 0; i < NP; i++) { const s = mola(t, M.movimento - 0.3 + i * 0.055, 2.6, 7), u = i / (NP - 1), x = mix(PX + 1.2, CX, u); v1.set(x, 0.04, 2.1 + 0.18 * Math.sin(i * 0.9) - (i > NP - 3 ? (i - NP + 3) * 0.35 : 0)); q4.identity(); trilha.setMatrixAt(i, m4.compose(v1, q4, v2.set(s, 1, s))) }
    trilha.instanceMatrix.needsUpdate = true; trilha.visible = t > M.movimento - 0.4; trilha.material.emissiveIntensity = mix(0.3, 1.1, noite)
    seuSite.children.forEach((c, i) => { const s = mola(t, M.traz - 0.1 + i * 0.06) * (1 - suave(t, M.construa + 0.1, 0.4)); c.scale.setScalar(Math.max(0.001, s)); c.visible = s > 0.01 })

    // ── terreno, planta, casa ──
    { const s = mola(t, M.terreno, 2.4, 6); grama.visible = s > 0.01; grama.scale.set(Math.max(0.01, s), Math.max(0.01, s), Math.max(0.01, s)); terra.visible = t < M.terreno + 0.3
      estacas.forEach((e, i) => some(e, mola(t, M.terreno + 0.25 + i * 0.07) * (1 - suave(t, M.nome, 0.3)))); flores.forEach((f, i) => some(f, mola(t, M.cores + 0.5 + i * 0.05)))
      linhas.forEach((l) => { const { a, b, at, d } = l.userData, u = sai(t, M.planta - 0.05 + at, 0.35), fim = 1 - suave(t, M.planta + 1.35, 0.3); l.visible = u > 0 && fim > 0.01; if (!l.visible) return; v1.copy(b).sub(a); l.position.copy(a).addScaledVector(v1, u / 2); l.quaternion.setFromUnitVectors(v2.set(0, 0, 1), v1.normalize()); l.scale.set(fim, fim, d * u) })
      for (const [nome, at] of Object.entries(obra)) { const p = C.pt[nome], s = mola(t, M.planta + 0.1 + at, 2.3, 7.5); p.visible = s > 0.01; const l = 0.75 + 0.25 * lim(s, 0, 1.2); p.scale.set(nome === 'terreo' || nome === 'andar' || nome === 'base' ? l : Math.max(0.01, s), Math.max(0.01, s), nome === 'terreo' || nome === 'andar' || nome === 'base' ? l : 1); const cx = { vitE: -1.5, vitD: 1.5, janE: -1.35, janD: 1.35, chamine: 1.45 }[nome] || 0; p.position.x = cx * (1 - p.scale.x) }
      onda.value = t < M.cores - 0.05 ? -1 : -1 + 9.5 * suave(t, M.cores - 0.05, 1.3) ** 0.8
      const pp = C.pt.placa, d = M.nome + 0.32; pp.visible = t > M.nome - 0.1; const u = entra(t, M.nome - 0.1, 0.42); pp.position.y = 2.72 + 5 * (1 - u) + 0.09 * Math.abs(treme(t, d, 3, 6)); pp.rotation.z = 0.14 * (1 - u) + 0.05 * treme(t, d, 3.4, 5)
      const ac = suave(t, M.fachada + 0.1, 0.3), ig = suave(t, M.construa - 0.2, 1)
      C.lamp.emissiveIntensity = ac * (1.0 + 0.5 * noite) * (0.8 + 0.2 * Math.sin(t * 5)); pp.children[0].children[1].material.emissiveIntensity = 0.25 + 0.4 * ac
      C.vit.forEach((v) => (v.emissiveIntensity = 0.12 + suave(t, M.conteudo, 0.35) * mix(0.75, 0.95, noite))); C.jan.forEach((v, i) => (v.emissiveIntensity = 0.1 + suave(t, M.conteudo + 0.12 * i, 0.3) * mix(0.55, 0.95, noite))); C.porta.forEach((v) => (v.emissiveIntensity = mix(0.4, 0.95, noite)))
      C.folha.rotation.y = -1.9 * suave(t, M.conteudo + 0.2, 0.7)
      C.itens.forEach((it, i) => { const a = M.conteudo + i * 0.09, s = mola(t, a); some(it, s); it.position.y = it.userData.y + 0.7 * Math.sin(Math.PI * rampa(t, a, 0.32)); it.rotation.y = 2.5 * (1 - sai(t, a, 0.5)) })
      // a garra puxa a casa: estica, treme, não sai do lugar
      const pux = suave(t, M.agarra2 + 0.2, 1.3) * (1 - rampa(t, M.escapa, 0.05)), volta = treme(t, M.escapa, 2.6, 4.5)
      const sy = 1 + 0.075 * pux - 0.07 * volta; ca.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); ca.rotation.z = 0.012 * pux * Math.sin(t * 38)
      const pul = 0.035 * treme(t, M.nome + 0.32, 3, 6); ca.scale.y -= pul
      varal.children.forEach((b, i) => some(b, mola(t, M.fecho + i * 0.04))); lv.emissiveIntensity = 1.6 * noite; luzCasa.intensity = 7 * noite * mix(0.5, 1, ig) }
    { const s = mola(t, M.dominio - 0.05, 2.4, 6); some(dom, s); dom.rotation.z = 0.12 * treme(t, M.dominio + 0.1, 2.4, 4) }
    { const s = mola(t, M.contatos - 0.05, 2.4, 6); some(cor, s); bandeira.rotation.x = -1.5 * (1 - mola(t, M.contatos + 1.35, 2, 6))
      cartas.forEach((c, i) => { const a = M.contatos + 0.25 + i * 0.2, u = rampa(t, a, 0.75); c.visible = u > 0 && u < 1; if (!c.visible) return; const e = u * u * (3 - 2 * u); v1.set(CX + 5.2 + i * 0.3, 3.2 + i * 0.25, 5.2); v2.set(cor.position.x + 0.11, 1.24, cor.position.z + 0.42); c.position.lerpVectors(v1, v2, e); c.position.y += Math.sin(Math.PI * e) * 0.8; c.rotation.set(0.4 * (1 - e), 3.5 * (1 - e), 1.8 * (1 - e) * (i % 2 ? 1 : -1)); c.scale.setScalar(1.15 - 0.55 * e ** 6) }) }
    // ── garra ──
    { const d = ga.userData.dedos; let ab = 0.55; ga.visible = false; ga.rotation.set(0, 0, 0)
      if (t > M.garra - 0.1 && t < M.solta + 1.2) {
        ga.visible = true; const desce = suave(t, M.garra - 0.1, 0.7), sobe = entra(t, M.solta + 0.15, 0.8)
        const topo = eu.position.y + 1.62, y = t < M.solta ? topo + 7 * (1 - desce) : 2.9 + 1.62 + 9 * sobe; ga.position.set(t < M.solta ? eu.position.x : 0.9, y, t < M.solta ? mix(vaoFinal.z + 2.3, eu.position.z, desce) : 2.6); ga.rotation.y = eu.rotation.y
        ab = mix(0.55, -0.06, suave(t, M.fecha - 0.12, 0.18)) + 0.6 * sai(t, M.solta - 0.04, 0.12)
      } else if (t > M.garra2 - 0.1 && t < M.escapa + 1.5) {
        ga.visible = true; const desce = suave(t, M.garra2, 0.75), pux = suave(t, M.agarra2 + 0.2, 1.3), es = t - M.escapa
        const pega = (5.98 + 0.1) * (1 + 0.075 * pux) + 0.32
        ga.position.set(CX + 0.015 * pux * Math.sin(t * 38), es > 0 ? pega + 1.9 * sai(t, M.escapa, 0.22) - 0.5 * suave(t, M.escapa + 0.2, 0.3) + 8 * entra(t, M.escapa + 0.75, 0.7) : pega + 6 * (1 - desce), CZ + 0.3)
        ga.rotation.z = es > 0 ? 0.55 * Math.exp(-1.6 * es) * Math.sin(9 * es) : 0; ga.rotation.y = es > 0 ? 3 * sai(t, M.escapa, 1.2) : 0
        ab = mix(0.5, -0.12, suave(t, M.agarra2 - 0.1, 0.2)) + 0.7 * sai(t, M.escapa, 0.1)
      }
      d.forEach((x) => (x.rotation.z = ab)) }
    // ── poeira ──
    for (let i = 0; i < NF; i++) { const [a, x, z, r] = poeiras[i % 4], u = rampa(t, a, 0.75); if (u <= 0 || u >= 1 || !r) { po.setMatrixAt(i, zero); continue } const an = i * 2.4, R = r * (0.7 + 1.1 * sai(u, 0, 1)) * (0.8 + 0.4 * acaso(i)), s = (0.35 + 0.65 * acaso(i + 8)) * Math.sin(Math.PI * u ** 0.6); v1.set(x + Math.cos(an) * R, 0.1 + 0.3 * u * acaso(i + 4), z + Math.sin(an) * R * 0.8); q4.identity(); po.setMatrixAt(i, m4.compose(v1, q4, v2.set(s, s, s))) }
    po.instanceMatrix.needsUpdate = true
    postes.forEach((p) => (p.userData.luz.emissiveIntensity = 2.2 * noite)); pl.forEach((l) => (l.intensity = 6 * noite)); luzPort.intensity = 9 * noite * (1 - 0.7 * suave(t, M.construa, 1))
    fundoL.forEach((m) => (m.emissiveIntensity = m.userData.v > 0.55 ? 0.7 * noite : 0))
  }

  // luz e câmera por amostra: sol = disco, céu = um ponto do hemisfério → oclusão real na média
  const solD = V(0, 0, 0), ceuD = V(0, 0, 0)
  function ilumina(t, r1, r2, r3, r4, alvo, raio) {
    const c = clima(t), az = c[0] + (r1 - 0.5) * 0.09, el = c[1] + (r2 - 0.5) * 0.09
    solD.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    sol.color.setRGB(c[2], c[3], c[4]); sol.intensity = c[5]
    const y = 0.05 + 0.95 * r3, ph = r4 * 2 * Math.PI, rr = Math.sqrt(1 - y * y); ceuD.set(Math.cos(ph) * rr, y, Math.sin(ph) * rr)
    ceu.color.setRGB(c[6], c[7], c[8]); ceu.intensity = c[9] * 1.75
    base.color.setRGB(c[6], c[7], c[8]); base.groundColor.setRGB(c[2] * 0.75, c[3] * 0.6, c[4] * 0.55); base.intensity = 0.42 * c[9]
    S.background.setRGB(c[10], c[11], c[12]); S.fog.color.copy(S.background); mesaM.color.copy(S.background)
    for (const [l, d] of [[sol, solD], [ceu, ceuD]]) { l.target.position.copy(alvo); l.position.copy(alvo).addScaledVector(d, 45); const s = l.shadow.camera; if (s.right !== raio) { s.left = s.bottom = -raio; s.right = s.top = raio; s.updateProjectionMatrix() } }
  }
  return { S, anima, cam, ilumina, clima, M }
}
