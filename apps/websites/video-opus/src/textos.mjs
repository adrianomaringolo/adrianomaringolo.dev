// O pouco que fica por cima da imagem: legenda karaokê e a chamada final.
import { sai, suave, mola, lim } from './util.mjs'
export function criaTextos(M, tempo, I) {
  document.querySelector('#cta h1').innerHTML = I.chamada.map((l, i) => { const h = l.map(([w, p]) => `<span data-p="${p}">${w}</span>`).join(' '); return i === I.destaque ? `<em>${h}<i class="risco"></i></em>` : h }).join('<br />')
  document.querySelector('.botao').textContent = I.botao
  const leg = document.getElementById('legenda'), cta = document.getElementById('cta'), $ = (s) => cta.querySelector(s)
  const semLeg = new URLSearchParams(location.search).get('legenda') === '0'; let atual = -1
  const pal = [...cta.querySelectorAll('h1 span')], quando = tempo.cenas.find((c) => c.id === 'orcamento').palavras
  return (t) => {
    const i = semLeg || t >= M.cta - 0.1 ? -1 : tempo.legendas.findIndex((l) => t >= l.ini && t < l.fim)
    if (i !== atual) { atual = i; leg.innerHTML = i < 0 ? '' : tempo.legendas[i].palavras.map((p) => `<b>${p.w}</b>`).join(' '); leg.style.display = i < 0 ? 'none' : 'block' }
    if (i >= 0) { const l = tempo.legendas[i], e = sai(t, l.ini, 0.16); leg.style.transform = `translate(-50%, ${(1 - e) * 14}px)`; leg.style.opacity = e; [...leg.children].forEach((b, k) => (b.style.opacity = 0.45 + 0.55 * lim((t - l.palavras[k].ini + 0.06) / 0.1))) }
    cta.style.display = t > M.cta - 0.2 ? 'block' : 'none'; if (t <= M.cta - 0.2) return
    cta.style.opacity = suave(t, M.cta - 0.2, 0.3)
    pal.forEach((s) => { const a = quando[+s.dataset.p].ini - 0.08, e = sai(t, a, 0.32); s.style.opacity = e; s.style.transform = `translateY(${(1 - e) * 46}px)` })
    $('.risco').style.transform = `scaleX(${sai(t, M.sair - 0.25, 0.5)})`
    const b = mola(t, M.fale + 0.35, 1.9, 6); $('.botao').style.transform = `scale(${Math.max(0, b) * (1 + 0.035 * Math.sin(Math.max(0, t - M.orcamento - 0.6) * 4.2) * suave(t, M.orcamento + 0.5, 0.5))})`
    for (const [s, d] of [['.site', 0.75], ['.marca', 0.0]]) { const e = sai(t, M.fale + d, 0.45); $(s).style.opacity = e; $(s).style.transform = `translateY(${(1 - e) * 20}px)` }
  }
}
