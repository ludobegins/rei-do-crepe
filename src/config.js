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
  distanciaParaAtender: 120,
  velocidadeDoCarrinho: 110, // pixels por segundo
};
