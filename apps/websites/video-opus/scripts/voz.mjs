#!/usr/bin/env node
/**
 * Narração: o roteiro inteiro numa única leitura (a entonação atravessa as cenas),
 * em N takes. Depois `--usar K` escolhe o take que o montar.mjs vai cortar.
 *   node scripts/voz.mjs 3        → voz/take-1..3.mp3 + .json (tempo de cada letra)
 *   node scripts/voz.mjs --usar 2
 * Inglês, em todos os scripts: IDIOMA=en node scripts/…
 */
import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url'
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const EN = process.env.IDIOMA === 'en'
const r = JSON.parse(fs.readFileSync(path.join(RAIZ, EN ? 'roteiro.en.json' : 'roteiro.json'), 'utf8'))
const dir = path.join(RAIZ, EN ? 'voz/en' : 'voz'); fs.mkdirSync(dir, { recursive: true })
if (process.argv[2] === '--usar') {
  for (const e of ['mp3', 'json']) fs.copyFileSync(`${dir}/take-${process.argv[3]}.${e}`, `${dir}/narracao.${e}`)
  process.exit()
}
function chave() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY
  for (const f of [path.join(os.homedir(), '.env_secrets'), path.join(RAIZ, '../../../instagram-reels/.env')]) {
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^\s*(?:export\s+)?ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s]+)/m)
    if (m) return m[1]
  }
  throw new Error('ELEVENLABS_API_KEY não definida')
}
const text = r.cenas.map((c) => c.fala).join(' [long pause]\n\n') + ' [long pause]'
const n = +(process.argv[2] || 3)
await Promise.all(Array.from({ length: n }, async (_, k) => {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${r.voz.id}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': chave(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: r.voz.modelo, language_code: EN ? 'en' : 'pt', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true } }),
  })
  if (!res.ok) { console.error(k + 1, res.status, (await res.text()).slice(0, 300)); process.exitCode = 1; return }
  const d = await res.json()
  fs.writeFileSync(`${dir}/take-${k + 1}.mp3`, Buffer.from(d.audio_base64, 'base64'))
  fs.writeFileSync(`${dir}/take-${k + 1}.json`, JSON.stringify(d.alignment))
  console.log('take', k + 1, d.alignment.character_end_times_seconds.at(-1).toFixed(1) + 's')
}))
