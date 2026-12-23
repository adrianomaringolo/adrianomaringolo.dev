// Os instantes que mandam em tudo: cada ação começa numa palavra da narração.
// Usado pela animação (navegador) e pelos efeitos sonoros (montar.mjs).
export function marcos(tempo, ancoras = {}) {
  const cena = (id) => tempo.cenas.find((c) => c.id === id)
  const limpa = (s) => s.toLowerCase().replace(/[.,!?]/g, '')
  const em = (id, chave, n = 0) => {
    const palavra = ancoras[chave] || chave
    const achadas = cena(id).palavras.filter((p) => limpa(p.w) === palavra)
    if (!achadas[n]) throw new Error(`marco: "${palavra}" não está em ${id}`)
    return achadas[n].ini
  }
  const fimRegras = cena('regras').fim
  const garra = fimRegras - 0.15
  const garra2 = em('seguranca', 'ninguém') - 0.55
  const pulo0 = cena('casa').ini - 0.35
  const terreno = em('casa', 'terreno')
  return {
    recuo: em('abertura', 'se'),
    etiquetas: em('abertura', 'aluguel') - 0.05,
    letreiro: em('condominio', 'rede') - 0.15,
    gente: em('condominio', 'passa'),
    embaralha: em('regras', 'muda'),
    alcance: em('regras', 'corta'),
    tranca: em('regras', 'tranca') + 0.12,
    // garra: desce, fecha, puxa, solta, impacto
    garra, fecha: garra + 0.65, puxa: garra + 0.8, solta: garra + 2.05, impacto: garra + 2.05 + 0.47,
    outraLoja: garra + 1.75,
    pulo0, terreno, planta: em('casa', 'planta'), cores: em('casa', 'cores'), nome: em('casa', 'nome'),
    fachada: em('casa', 'fachada'),
    dominio: em('seguranca', 'domínio'), contatos: em('seguranca', 'contatos'), conteudo: em('seguranca', 'conteúdo'),
    garra2, agarra2: garra2 + 0.75, escapa: garra2 + 2.75,
    jogada: cena('jogada').ini, movimento: em('jogada', 'movimento'), traz: em('jogada', 'trazer'),
    fecho: cena('fecho').ini, construa: em('fecho', 'construa'), fimFecho: cena('fecho').fim,
    cta: cena('orcamento').ini, presenca: em('orcamento', 'presença'), sair: em('orcamento', 'sair'),
    fale: em('orcamento', 'fale'), orcamento: em('orcamento', 'orçamento'),
    total: tempo.total,
  }
}
