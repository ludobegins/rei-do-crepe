// Números fáceis de mexer
export const CONFIG = {
  largura: 480,
  altura: 270,
  tamanhoDaPraia: 4800,
  duracaoDoDia: 200, // segundos até o sol se pôr
  receitas: {
    'camarão': ['camarão', 'requeijão', 'coentro'],
    'chocolate': ['chocolate', 'banana'],
    'carne com queijo': ['carne de sol', 'queijo coalho'],
  },
  precos: { 'camarão': 15, 'chocolate': 10, 'carne com queijo': 10 }, // em reais
  honraInicial: 50, // vai de 0 a 100
  honraPorCrepeGratis: 10,
  // cada pedido sorteia a chapa dentro destes limites (segundos)
  chapa: {
    total: [4, 6.5], // tempo da barra inteira: menor = mais rápida
    janela: [0.7, 1.3], // quanto tempo fica no ponto: menor = mais difícil
  },
  intervaloDoGrito: 8, // segundos entre um "Olha o crepe!" e outro
  honraPorErro: 10,
  velocidadeDoCarlos: 40,
  totalDeDias: 7,
  metaDeDinheiro: 600, // faturado nos 7 dias pra ser "rico"
  metaDeHonra: 50,
  gorjetaPorHonra: { apartirDe: 70, valor: 2 },
  loja: [
    { id: 'chapa', nome: 'Chapa melhor', efeito: 'faixa verde maior', preco: 40 },
    { id: 'massa', nome: 'Massa melhor', efeito: '+R$ 3 por venda', preco: 50 },
    { id: 'maos', nome: 'Mãos rápidas', efeito: 'ingredientes não mudam de lugar', preco: 30 },
    { id: 'rodas', nome: 'Rodas novas', efeito: 'carrinho mais rápido', preco: 40 },
    { id: 'fantasia', nome: 'Fantasia de carnaval', efeito: 'só estilo', preco: 25 },
    { id: 'enfeites', nome: 'Enfeites', efeito: 'bandeirinhas no carrinho', preco: 20 },
  ],
  vingancaDoCarlos: 1.8, // depois de sabotado, ele volta mais rápido
  honraPorSabotagem: 15,
  chanceDeTurista: 0.2,
  chanceDeMalEducado: 0.2,
  turista: { normal: 1.5, caro: 3, honraPorCobrarCaro: 10 }, // multiplica o preço
  malEducado: { honraPorAmeacar: 10, honraPorDeixar: 5 },
  distanciaParaAtender: 120,
  velocidadeDoCarrinho: 110, // pixels por segundo
};
