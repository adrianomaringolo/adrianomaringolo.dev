#!/usr/bin/env node
/**
 * roteiro.json + voz/narracao.* → build/tempo.json (cenas, palavras, legendas) e build/audio.m4a
 * (voz recortada e respirada, efeitos sonoros sintetizados, trilha que some no despejo e volta na casa).
 */
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'
import { marcos } from '../src/marcos.mjs'
import { IDIOMAS } from '../src/idiomas.mjs'
import { efeitos } from './efeitos.mjs'
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const ID = process.env.IDIOMA || 'pt', I = IDIOMAS[ID], VOZ = path.join(RAIZ, ID === 'pt' ? 'voz' : `voz/${ID}`)
const B = path.join(RAIZ, 'build' + I.sufixo); fs.mkdirSync(B, { recursive: true }); fs.mkdirSync(path.join(RAIZ, 'output'), { recursive: true })
const r = JSON.parse(fs.readFileSync(path.join(RAIZ, ID === 'pt' ? 'roteiro.json' : `roteiro.${ID}.json`), 'utf8'))
const SR = 44100
const pcm = (args) => { const o = spawnSync('ffmpeg', ['-v', 'error', ...args, '-f', 'f32le', '-ar', SR, '-ac', '1', '-'], { maxBuffer: 1 << 29 }); if (o.status) throw new Error(o.stderr); return new Float32Array(o.stdout.buffer.slice(o.stdout.byteOffset, o.stdout.byteOffset + o.stdout.byteLength)) }
const voz = pcm(['-i', path.join(VOZ, 'narracao.mp3')])

// letras com tempo → palavras, sem as [tags]
const a = JSON.parse(fs.readFileSync(path.join(VOZ, 'narracao.json'), 'utf8'))
const brutas = []; let cur = null, tag = false
a.characters.forEach((c, i) => {
  if (c === '[') tag = true
  if (tag || /\s/.test(c)) { if (cur) brutas.push(cur); cur = null; if (c === ']') tag = false; return }
  cur ??= { w: '', ini: a.character_start_times_seconds[i] }
  cur.w += c; cur.fim = a.character_end_times_seconds[i]
})
if (cur) brutas.push(cur)

// ponto mais silencioso entre duas palavras: é onde se corta
const rms = (s) => { let e = 0; const i0 = Math.max(0, (s - 0.02) * SR | 0), i1 = Math.min(voz.length, (s + 0.02) * SR | 0); for (let i = i0; i < i1; i++) e += voz[i] ** 2; return Math.sqrt(e / Math.max(1, i1 - i0)) }
const calado = (p, q) => { let m = p, v = 9; for (let s = p; s <= q; s += 0.01) { const e = rms(s); if (e < v - 1e-5) { v = e; m = s } } return [m, 20 * Math.log10(v + 1e-9)] }
// borda da fala: do silêncio até onde o som começa ou acaba
const LIM = 0.012
const comeca = (w) => { let s = w.ini - 0.35; while (s < w.ini + 0.3 && rms(s) < LIM) s += 0.01; return Math.max(0, s - 0.06) }
// anda para a frente até o primeiro silêncio firme (120 ms): nunca alcança a frase seguinte
const mudo = (s) => { for (let d = 0; d < 0.12; d += 0.01) if (rms(s + d) >= LIM) return false; return true }
const acaba = (w, teto) => { let s = w.ini + 0.1; while (s < teto && !mudo(s)) s += 0.01; return Math.min(teto, s + 0.14) }

const trechos = [], cenas = []
let k = 0, t = 0.7
for (const c of r.cenas) {
  const n = c.fala.replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).length
  const ws = brutas.slice(k, k + n), prox = brutas[k + n]; k += n
  const palavras = [], visto = {}, iniCena = t
  let de = comeca(ws[0])
  ws.forEach((w, i) => {
    palavras.push({ w: w.w.replace(/\.\.\.$/, ws[i + 1] && /^[a-z]/.test(ws[i + 1].w) ? ',' : '.'), ini: t + w.ini - de, fim: t + w.fim - de })
    visto[w.w] = (visto[w.w] || 0) + 1
    const pausa = c.pausas?.[visto[w.w] > 1 ? `${w.w}#${visto[w.w]}` : w.w]
    const ultima = i === ws.length - 1
    if (!pausa && !ultima) return
    let ate
    if (ultima) ate = acaba(w, prox ? prox.ini - 0.1 : voz.length / SR)
    else { const [m, db] = calado(w.fim - 0.08, ws[i + 1].ini + 0.06); ate = m; if (db > -34) console.warn(`  ⚠️ corte depois de "${w.w}" a ${db.toFixed(0)} dB`) }
    trechos.push({ de, ate, em: t }); t += ate - de + (ultima ? 0 : pausa); de = ate
  })
  const fim = t
  cenas.push({ id: c.id, ini: +iniCena.toFixed(3), fim: +fim.toFixed(3), palavras: palavras.map((p) => ({ w: p.w, ini: +p.ini.toFixed(3), fim: +p.fim.toFixed(3) })) })
  t += c.respiro
}
const total = +t.toFixed(2)

// legendas: orações juntas enquanto couberem numa linha
const legendas = []
for (const c of cenas) {
  let b = []
  const fecha = () => { if (b.length) legendas.push(b); b = [] }
  const len = (x) => x.map((p) => p.w).join(' ').length
  let or = []
  for (const p of c.palavras) { or.push(p); if (/[.,?!]$/.test(p.w)) { if (b.length && (len(b) + len(or) > 44 || /[.?!]$/.test(b.at(-1).w))) fecha(); b.push(...or); or = [] } }
  fecha()
}
const tempo = { total, cenas, legendas: legendas.map((p, i) => ({ ini: p[0].ini - 0.1, fim: Math.min(legendas[i + 1]?.[0].ini - 0.1 || total, p.at(-1).fim + 0.6), palavras: p })) }
fs.writeFileSync(path.join(B, 'tempo.json'), JSON.stringify(tempo, null, 1))
const ts = (s) => new Date(s * 1000).toISOString().slice(11, 23)
fs.writeFileSync(path.join(RAIZ, 'output', `${r.nome}.${I.lang}.vtt`), 'WEBVTT\n\n' + tempo.legendas.map((l) => `${ts(l.ini)} --> ${ts(l.fim)}\n${l.palavras.map((p) => p.w).join(' ')}\n`).join('\n'))
const M = marcos(tempo, I.ancoras)

// ── mixagem ─────────────────────────────────────────────────────────────────
const N = Math.ceil(total * SR), vz = new Float32Array(N)
for (const s of trechos) {
  const i0 = s.de * SR | 0, n = (s.ate - s.de) * SR | 0, o = s.em * SR | 0
  for (let i = 0; i < n; i++) { const g = Math.min(1, i / (0.012 * SR), (n - i) / (0.05 * SR)); vz[o + i] += (voz[i0 + i] || 0) * g }
}
const fx = efeitos(M, N, SR)
const mus = pcm(['-stream_loop', '-1', '-t', String(total + 1), '-i', path.join(RAIZ, r.trilha.arquivo)])
const out = new Float32Array(N)
let duck = 0, lp = 0
const ss = (x, p, q) => { const u = Math.min(1, Math.max(0, (x - p) / (q - p))); return u * u * (3 - 2 * u) }
for (let i = 0; i < N; i++) {
  const s = i / SR
  // a trilha abafa quando as regras mudam, some no impacto e reabre quando a caixa pula
  const tensao = ss(s, M.embaralha, M.tranca) * (1 - ss(s, M.pulo0 - 0.3, M.pulo0 + 1.6))
  const corte = 1 - 0.965 * tensao
  lp += (mus[i] - lp) * corte
  const alvo = Math.abs(vz[i]) > 0.02 ? 1 : 0
  duck += (alvo - duck) * (alvo ? 1 / (0.05 * SR) : 1 / (0.7 * SR))
  const silencio = 1 - 0.8 * ss(s, M.fecha, M.impacto) * (1 - ss(s, M.pulo0 - 0.4, M.pulo0 + 1))
  const g = r.trilha.volume * 1.9 * (1 - 0.5 * duck) * silencio * ss(s, 0, 0.8) * (1 - ss(s, total - 2.2, total - 0.05)) * (1 + 0.6 * ss(s, M.orcamento + 0.6, M.orcamento + 1.6))
  out[i] = vz[i] * 1.0 + lp * g + fx[i] * 0.85
}
fs.writeFileSync(path.join(B, 'mix.f32'), Buffer.from(out.buffer))
const e = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', path.join(B, 'mix.f32'), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', path.join(B, 'audio.m4a')]); if (e.status) throw new Error(e.stderr)
console.log(total + 's'); for (const c of cenas) console.log(c.ini.toFixed(2), c.id, (c.fim - c.ini).toFixed(2)); console.log(Object.entries(M).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' · '))
console.log(tempo.legendas.map((l) => l.palavras.map((p) => p.w).join(' ')).join('\n'))
