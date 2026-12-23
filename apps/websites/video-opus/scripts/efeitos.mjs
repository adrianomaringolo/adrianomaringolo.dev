// Efeitos sonoros sintetizados (sem banco de sons): baques, pops, garra, porta, sino.
export function efeitos(M, N, SR) {
  const o = new Float32Array(N)
  let semente = 7
  const ruido = () => ((semente = (semente * 16807) % 2147483647) / 2147483647) * 2 - 1
  const toca = (t, d, f) => { const i0 = t * SR | 0; for (let i = 0; i < d * SR; i++) if (i0 + i >= 0 && i0 + i < N) o[i0 + i] += f(i / SR) }
  const sen = (f, s) => Math.sin(2 * Math.PI * f * s)
  const baque = (t, v = 1, f = 70) => { let l = 0; toca(t, 0.5, (s) => { l += (ruido() - l) * 0.12; return v * (sen(f + 60 * Math.exp(-s * 40), s) * Math.exp(-s * 13) * 0.8 + l * Math.exp(-s * 45)) }) }
  const pop = (t, v = 0.35, f = 420) => { let fase = 0; toca(t, 0.12, (s) => { fase += (f * (1 + 2.2 * Math.min(1, s / 0.05))) / SR; return v * Math.sin(2 * Math.PI * fase) * Math.exp(-s * 38) }) }
  const sopro = (t, d, v = 0.25, alto = 0.16) => { let l = 0, h = 0; toca(t, d, (s) => { const u = s / d, e = Math.sin(Math.PI * u) ** 2; l += (ruido() - l) * (0.02 + alto * e); h += (l - h) * 0.01; return v * (l - h) * e * 2 }) }
  const metal = (t, v = 0.3, fs = [523, 1187, 1893, 2741]) => toca(t, 0.6, (s) => v * fs.reduce((a, f, i) => a + sen(f, s) * Math.exp(-s * (9 + i * 7)) / (i + 1.5), 0))
  const sino = (t, f, v = 0.16) => toca(t, 1.4, (s) => v * (sen(f, s) * Math.exp(-s * 4) + 0.35 * sen(f * 2.76, s) * Math.exp(-s * 9)))
  const motor = (t, d, v = 0.09, f = 92) => { let l = 0; toca(t, d, (s) => { const e = Math.min(1, s / 0.08, (d - s) / 0.1); const q = Math.sign(sen(f + 14 * s, s)); l += (q - l) * 0.08; return v * l * e }) }

  sopro(M.recuo - 0.1, 2.2, 0.2, 0.06)
  for (let i = 0; i < 9; i++) pop(M.etiquetas + i * 0.055, 0.13, 330 + i * 22)
  for (let i = 0; i < 10; i++) pop(M.letreiro + i * 0.06, 0.16, 260 + i * 25)
  for (let i = 0; i < 3; i++) { sopro(M.embaralha + i * 0.6, 0.5, 0.4); baque(M.embaralha + 0.55 + i * 0.6, 0.35, 95) }
  for (let i = 0; i < 6; i++) baque(M.alcance + 0.62 + i * 0.09, 0.14, 180)
  sopro(M.tranca, 0.2, 0.5, 0.3); baque(M.tranca + 0.2, 0.9, 80); metal(M.tranca + 0.21, 0.3); metal(M.tranca + 0.55, 0.22, [900, 2100, 3300])
  motor(M.garra, 0.6); metal(M.fecha, 0.25); motor(M.puxa, 1.2, 0.1, 78); metal(M.solta, 0.16, [700, 1500]); sopro(M.solta, 0.45, 0.3)
  baque(M.impacto, 1.25, 58); baque(M.impacto + 0.42, 0.5, 75); baque(M.impacto + 0.65, 0.22, 90)
  baque(M.outraLoja + 0.35, 0.3, 110)
  for (let i = 1; i <= 7; i++) { const t = M.pulo0 + (M.terreno - M.pulo0) * i / 7; baque(t, i === 7 ? 0.8 : 0.28, i === 7 ? 70 : 130); pop(t - 0.38, 0.14, 300 + i * 40) }
  sopro(M.planta, 0.6, 0.15, 0.3)
  for (let i = 0; i < 7; i++) { pop(M.planta + 0.55 + i * 0.12, 0.2, 240 + i * 45); baque(M.planta + 0.65 + i * 0.12, 0.2, 120) }
  sopro(M.cores, 0.9, 0.45, 0.2)
  baque(M.nome + 0.32, 0.7, 85); [523, 659, 784, 1047].forEach((f, i) => sino(M.fachada + 0.1 + i * 0.09, f))
  pop(M.dominio, 0.35, 350); sino(M.dominio + 0.1, 784, 0.1); pop(M.contatos, 0.35, 400); sino(M.contatos + 0.1, 880, 0.1); pop(M.conteudo, 0.35, 450); sino(M.conteudo + 0.1, 1047, 0.1)
  motor(M.garra2, 0.7); metal(M.agarra2, 0.25); motor(M.agarra2 + 0.15, 1.8, 0.11, 70); toca(M.agarra2 + 0.3, 1.6, (s) => 0.05 * sen(130 + 60 * s + 8 * sen(9, s), s) * Math.min(1, s * 3))
  metal(M.escapa, 0.4, [660, 1320, 2217]); sopro(M.escapa, 0.6, 0.5, 0.25); baque(M.escapa + 0.05, 0.5, 90)
  for (let i = 0; i < 8; i++) pop(M.movimento + i * 0.13, 0.12, 380 + i * 40)
  sino(M.construa + 0.1, 523, 0.13); sino(M.construa + 0.25, 784, 0.13)
  pop(M.fale, 0.3, 380); [659, 784, 1047].forEach((f, i) => sino(M.orcamento + 0.1 + i * 0.1, f, 0.12))
  return o
}
