import { CONFIG } from './config.js';

// o que passa de um dia pro outro
export const estado = {};

export function novoJogo() {
  Object.assign(estado, {
    dia: 1,
    saldo: 0, // dinheiro pra gastar na lojinha
    faturado: 0, // tudo que ganhou (decide o final)
    honra: CONFIG.honraInicial,
    compras: new Set(),
  });
}

novoJogo();
