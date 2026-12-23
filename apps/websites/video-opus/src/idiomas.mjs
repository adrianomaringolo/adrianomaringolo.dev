// Tudo o que muda de um idioma para o outro: placas da maquete, chamada final e as
// palavras da narração em que cada ação começa (chave = nome usado em marcos.mjs).
export const IDIOMAS = {
  pt: {
    lang: 'pt-BR', sufixo: '', voz: 'pt',
    placas: { rede: 'REDE SOCIAL', adm: 'ADMINISTRAÇÃO', alugado: 'ALUGADO', negocio: 'SEU NEGÓCIO', nome: 'SEU NOME', site: 'SEU SITE', nova: 'NOVIDADE', dominio: 'seunegocio.com.br',
      lojas: ['PADARIA', '', 'FLORES', 'PET SHOP', 'CAFÉ', 'MODA', 'LIVROS', 'DOCES', 'PIZZA', 'BARBEIRO', 'ÓTICA', 'YOGA', 'SALÃO', 'FESTAS', 'ARTE', 'BIKES'] },
    ancoras: {},
    // [palavra mostrada, índice da palavra falada]; a linha marcada é o destaque
    chamada: [[['Quer', 0], ['fazer', 1], ['sua', 3]], [['presença', 4], ['digital', 5]], [['sair', 6], ['do', 7]], [['aluguel?', 8]]], destaque: 1,
    botao: 'Peça o seu orçamento',
  },
  en: {
    lang: 'en-US', sufixo: '-en', voz: 'en',
    placas: { rede: 'SOCIAL MEDIA', adm: 'MANAGEMENT', alugado: 'RENTED', negocio: 'YOUR BUSINESS', nome: 'YOUR NAME', site: 'YOUR SITE', nova: 'BRAND NEW', dominio: 'yourbusiness.com',
      lojas: ['BAKERY', '', 'FLOWERS', 'PET SHOP', 'CAFÉ', 'FASHION', 'BOOKS', 'SWEETS', 'PIZZA', 'BARBER', 'OPTICS', 'YOGA', 'SALON', 'PARTY', 'ART', 'BIKES'] },
    ancoras: { se: 'if', aluguel: 'renting', rede: 'social', passa: 'walk', muda: 'change', corta: 'cut', tranca: 'lock', terreno: 'land', planta: 'blueprint', cores: 'colors', nome: 'name', fachada: 'front',
      domínio: 'domain', contatos: 'contacts', conteúdo: 'content', ninguém: 'nobody', movimento: 'traffic', trazer: 'bring', construa: 'build', presença: 'digital', sair: 'move', fale: 'talk', orçamento: 'quote' },
    chamada: [[['Want', 0], ['your', 1]], [['digital', 2], ['presence', 3]], [['to', 4], ['move', 5], ['out', 6], ['of', 7]], [['the', 8], ['rental?', 9]]], destaque: 1,
    botao: 'Get your quote',
  },
}
