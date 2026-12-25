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
  chapa: { noPonto: 4, queima: 7, total: 10 }, // segundos
  intervaloDoGrito: 8, // segundos entre um "Olha o crepe!" e outro
  honraPorErro: 10,
  velocidadeDoCarlos: 40,
  distanciaParaAtender: 120,
  velocidadeDoCarrinho: 110, // pixels por segundo
};
