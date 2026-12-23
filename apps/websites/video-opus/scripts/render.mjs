#!/usr/bin/env node
/**
 *   node scripts/render.mjs --fotos 2,9.5,23 [--n 16]   PNGs + grade em build/fotos (revisão)
 *   node scripts/render.mjs [--n 48] [--partes 3]       filme completo → output/ (HD, web e pôster)
 *   --limpo                                            sem legenda queimada
 */
import fs from 'fs'; import http from 'http'; import path from 'path'; import { spawn, spawnSync } from 'child_process'; import { fileURLToPath } from 'url'
import { chromium } from 'playwright'
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), APP = path.join(RAIZ, '..'), ID = process.env.IDIOMA || 'pt', B = path.join(RAIZ, ID === 'pt' ? 'build' : `build-${ID}`), OUT = path.join(RAIZ, 'output')
const opt = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1] }, limpo = process.argv.includes('--limpo')
const { nome } = JSON.parse(fs.readFileSync(path.join(RAIZ, ID === 'pt' ? 'roteiro.json' : `roteiro.${ID}.json`), 'utf8'))
const tipos = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', ttf: 'font/ttf' }
const srv = http.createServer((q, r) => { const f = path.join(APP, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipos[f.split('.').pop()] || 'application/octet-stream' }); r.end(d) }) }).listen(0, '127.0.0.1')
await new Promise((ok) => srv.once('listening', ok))
const nav = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] })
const n = +opt('--n', opt('--fotos') ? 16 : 48)
async function abre(semLegenda = limpo) {
  const p = await nav.newPage({ viewport: { width: 1920, height: 1080 } })
  p.on('pageerror', (e) => { console.error('página:', e.stack || e.message); process.exit(1) }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/favicon|ReadPixels/.test(m.text() + m.location().url) && console.error(m.text().slice(0, 600)))
  await p.goto(`http://127.0.0.1:${srv.address().port}/video-opus/index.html?idioma=${ID}&n=${n}${semLegenda ? '&legenda=0' : ''}`); await p.waitForFunction('window.pronto', null, { timeout: 60000 }); return p
}
const fim = async () => { await nav.close(); srv.close() }
if (opt('--fotos')) {
  const p = await abre(), dir = path.join(B, 'fotos'); fs.mkdirSync(dir, { recursive: true })
  const ts = opt('--fotos').split(',').map(Number), t0 = Date.now(), fs_ = []
  for (const t of ts) { await p.evaluate(([f, n]) => quadro(f, n), [Math.round(t * 30), n]); const f = path.join(dir, `t${t.toFixed(2)}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); fs_.push(f) }
  console.log(((Date.now() - t0) / ts.length).toFixed(0) + ' ms/quadro', await p.evaluate(() => { const g = document.getElementById('tela').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937) }))
  await fim(); const c = Math.min(3, fs_.length)
  spawnSync('ffmpeg', ['-v', 'error', '-y', ...fs_.flatMap((f) => ['-i', f]), '-filter_complex', fs_.map((_, i) => `[${i}]scale=660:-1,pad=664:376[v${i}]`).join(';') + (fs_.length > 1 ? ';' + fs_.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${fs_.length}:layout=${fs_.map((_, i) => `${(i % c) * 664}_${Math.floor(i / c) * 376}`).join('|')}:fill=black` : ';[v0]null'), '-frames:v', '1', path.join(B, 'grade.png')], { stdio: 'inherit' })
  process.exit()
}
// filme: partes em paralelo, emendadas num mestre; HD e web saem dele
const total = JSON.parse(fs.readFileSync(path.join(B, 'tempo.json'), 'utf8')).total, F = Math.round(total * 30), P = +opt('--partes', 3), t0 = Date.now(); let feitos = 0
const partes = await Promise.all(Array.from({ length: P }, async (_, k) => {
  const p = await abre(), out = path.join(B, `parte-${k}.mp4`), de = Math.round((F * k) / P), ate = Math.round((F * (k + 1)) / P)
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let f = de; f < ate; f++) { await p.evaluate((f) => quadro(f), f); const b = await p.screenshot({ type: 'jpeg', quality: 96 }); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); if (++feitos % 150 === 0) console.log(`${feitos}/${F} ${((Date.now() - t0) / 1000).toFixed(0)}s`) }
  ff.stdin.end(); if (await new Promise((r) => ff.on('close', r))) throw new Error('ffmpeg'); return out
}))
const poster = await abre(true); await poster.evaluate(([f]) => quadro(f, 64), [Math.round((await poster.evaluate('M.construa + 1.3')) * 30)]); await poster.screenshot({ path: path.join(B, 'poster.png') }); await fim()
fs.writeFileSync(path.join(B, 'partes.txt'), partes.map((p) => `file '${p}'`).join('\n'))
const base = path.join(OUT, nome + (limpo ? '-limpo' : '')), ff = (...a) => { if (spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }).status) throw new Error('ffmpeg') }
const mestre = path.join(B, 'mestre.mp4')
ff('-f', 'concat', '-safe', '0', '-i', path.join(B, 'partes.txt'), '-i', path.join(B, 'audio.m4a'), '-map', '0:v', '-map', '1:a', '-c', 'copy', mestre)
ff('-i', mestre, '-vf', 'hqdn3d=2:2:4:4', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', base + '-hd.mp4')
ff('-i', mestre, '-vf', 'hqdn3d=2:2:4:4,scale=-2:720', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', base + '-web.mp4')
if (spawnSync('cwebp', ['-quiet', '-q', '84', path.join(B, 'poster.png'), '-o', base + '-poster.webp']).status !== 0) console.warn('cwebp não encontrado: pôster fica em build/poster.png')
console.log(`pronto: ${base}-hd.mp4 em ${((Date.now() - t0) / 1000).toFixed(0)}s`)
