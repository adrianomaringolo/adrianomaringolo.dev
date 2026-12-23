export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, u) => a + (b - a) * u
export const rampa = (t, a, d) => lim((t - a) / d)
export const suave = (t, a, d) => { const u = rampa(t, a, d); return u * u * u * (u * (u * 6 - 15) + 10) }
export const sai = (t, a, d) => 1 - (1 - rampa(t, a, d)) ** 3
export const entra = (t, a, d) => rampa(t, a, d) ** 2.4
/** Chega com sobra e assenta, como peça de papel encaixando. */
export const mola = (t, a, f = 2.6, k = 6.5) => { const s = t - a; return s <= 0 ? 0 : 1 - Math.exp(-k * s) * Math.cos(2 * Math.PI * f * s) }
/** Balanço que morre: 1 no instante a, oscila até 0. */
export const treme = (t, a, f = 4, k = 4) => { const s = t - a; return s < 0 ? 0 : Math.exp(-k * s) * Math.sin(2 * Math.PI * f * s) }
/** Altura de algo que cai de h em t=a e quica. */
export function quica(t, a, h, g = 26, e = 0.36, n = 4) {
  let s = t - a; if (s <= 0) return h
  const tq = Math.sqrt((2 * h) / g); if (s < tq) return h - (g * s * s) / 2
  s -= tq; let v = Math.sqrt(2 * g * h) * e
  for (let i = 0; i < n; i++) { const d = (2 * v) / g; if (s < d) return v * s - (g * s * s) / 2; s -= d; v *= e }
  return 0
}
export const acaso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** Interpolação PCHIP: passa pelos quadros-chave sem estourar e para onde o valor se repete. */
export function trilho(chaves) {
  const T = chaves.map((c) => c[0]), D = chaves[0].slice(1).flat().length
  const V = chaves.map((c) => c.slice(1).flat()), n = T.length, m = V.map(() => new Array(D).fill(0))
  for (let i = 1; i < n - 1; i++) for (let d = 0; d < D; d++) {
    const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], s0 = (V[i][d] - V[i - 1][d]) / h0, s1 = (V[i + 1][d] - V[i][d]) / h1
    if (s0 * s1 > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i][d] = (w1 + w2) / (w1 / s0 + w2 / s1) }
  }
  return (t) => {
    if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]
    let i = 0; while (t > T[i + 1]) i++
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u
    return V[i].map((v, d) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m[i][d] + (3 * u2 - 2 * u3) * V[i + 1][d] + (u3 - u2) * h * m[i + 1][d])
  }
}
