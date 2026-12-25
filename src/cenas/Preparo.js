import { CONFIG } from '../config.js';
import { estado } from '../estado.js';

const { largura, altura, receitas } = CONFIG;

const sortear = ([de, ate]) => Phaser.Math.FloatBetween(de, ate);

const CORES = {
  'camarão': 0xff7f50,
  'requeijão': 0xfffbe6,
  'coentro': 0x2e9e44,
  'chocolate': 0x5a2d0c,
  'banana': 0xffe135,
  'carne de sol': 0x8b2e1f,
  'queijo coalho': 0xffd166,
};

// Visão em primeira pessoa: escolher os ingredientes e tirar o crepe no ponto
export class Preparo extends Phaser.Scene {
  constructor() {
    super('Preparo');
  }

  create({ sabor, tipo, aoEntregar }) {
    this.tipo = tipo;
    this.sabor = sabor;
    this.aoEntregar = aoEntregar;
    this.tempo = 0;
    this.pronto = false;
    this.escolhidos = new Set();

    // a chapa muda a cada pedido: velocidade, lugar e tamanho da faixa verde
    const total = sortear(CONFIG.chapa.total);
    const janela = sortear(CONFIG.chapa.janela) + (estado.compras.has('chapa') ? 0.4 : 0);
    const noPonto = sortear([total * 0.35, total - janela - 0.5]);
    this.chapa = { total, noPonto, queima: noPonto + janela };

    this.add.rectangle(largura / 2, altura / 2, largura, altura, 0xb5835a); // bancada
    this.texto(largura / 2, 18, `Crepe de ${sabor}`, '18px');
    this.texto(largura / 2, 37, `Receita: ${receitas[sabor].join(' + ')}`, '12px', '#ffd23f');
    this.relogio = this.texto(34, 18, '', '12px');

    this.add.circle(largura / 2, 114, 68, 0x333333); // chapa
    this.massa = this.add.circle(largura / 2, 114, 56, 0xfff1c1);
    this.recheio = this.add.container(largura / 2, 114);

    const nomes = Object.keys(CORES);
    if (!estado.compras.has('maos')) Phaser.Utils.Array.Shuffle(nomes);
    nomes.forEach((nome, i) => {
      const x = i < 4 ? 74 : largura - 74;
      const y = 64 + (i % 4) * 44;
      this.criarIngrediente(x, y, nome);
    });

    this.criarBarra();

    const botao = this.add.rectangle(largura / 2, altura - 28, 200, 40, 0xff6b35).setInteractive();
    this.texto(largura / 2, altura - 28, 'Tirar da chapa', '16px');
    botao.on('pointerup', () => this.tirar());
    this.input.keyboard.on('keydown-ENTER', () => this.tirar());
  }

  texto(x, y, conteudo, tamanho, cor = '#ffffff') {
    return this.add
      .text(x, y, conteudo, { fontFamily: 'monospace', fontSize: tamanho, color: cor, align: 'center' })
      .setOrigin(0.5);
  }

  criarIngrediente(x, y, nome) {
    const botao = this.add.rectangle(x, y, 124, 36, 0x12324a).setInteractive();
    this.add.circle(x - 50, y, 7, CORES[nome]);
    this.texto(x + 9, y, nome, '11px');
    botao.on('pointerdown', () => {
      if (this.pronto) return;
      // tocar de novo tira o ingrediente
      if (!this.escolhidos.delete(nome)) this.escolhidos.add(nome);
      botao.setFillStyle(this.escolhidos.has(nome) ? 0x2a9d8f : 0x12324a);
      this.desenharRecheio();
    });
  }

  desenharRecheio() {
    this.recheio.removeAll(true);
    [...this.escolhidos].forEach((nome, i) => {
      for (let j = 0; j < 5; j++) {
        const angulo = i * 0.9 + (j * Math.PI * 2) / 5;
        const raio = 14 + ((i + j) % 3) * 12;
        this.recheio.add(
          this.add.circle(Math.cos(angulo) * raio, Math.sin(angulo) * raio, 6, CORES[nome])
        );
      }
    });
  }

  // barra do ponto: cru | no ponto | queimado
  criarBarra() {
    const { chapa } = this;
    const inicio = largura / 2 - 100;
    const faixa = (de, ate, cor) => {
      const w = ((ate - de) / chapa.total) * 200;
      this.add.rectangle(inicio + (de / chapa.total) * 200, 198, w, 12, cor).setOrigin(0, 0.5);
    };
    faixa(0, chapa.noPonto, 0xfff1c1);
    faixa(chapa.noPonto, chapa.queima, 0x3fb950);
    faixa(chapa.queima, chapa.total, 0x4a2c17);
    this.marcador = this.add.rectangle(inicio, 198, 4, 22, 0xffffff);
    this.ponto = this.texto(largura / 2, 216, 'cru', '11px');
  }

  estadoDaMassa() {
    const { chapa } = this;
    if (this.tempo < chapa.noPonto) return 'cru';
    return this.tempo <= chapa.queima ? 'no ponto' : 'queimado';
  }

  update(_tempo, delta) {
    const { chapa } = this;
    this.relogio.setText(this.scene.get('Praia').relogio.text);
    if (this.pronto) return;

    this.tempo = Math.min(this.tempo + delta / 1000, chapa.total);
    this.marcador.x = largura / 2 - 100 + (this.tempo / chapa.total) * 200;

    const estado = this.estadoDaMassa();
    this.ponto.setText(estado);
    this.massa.setFillStyle({ 'cru': 0xfff1c1, 'no ponto': 0xe0a53f, 'queimado': 0x4a2c17 }[estado]);
  }

  tirar() {
    if (this.pronto) return;
    this.pronto = true;

    const receita = receitas[this.sabor];
    const recheioCerto =
      receita.length === this.escolhidos.size && receita.every((nome) => this.escolhidos.has(nome));
    const estado = this.estadoDaMassa();

    let reacao = 'Perfeito! 😋';
    if (!recheioCerto) reacao = 'Não foi o que pedi 😕';
    else if (estado === 'cru') reacao = 'Tá cru! 🤢';
    else if (estado === 'queimado') reacao = 'Queimou! 😖';

    this.add.rectangle(largura / 2, altura / 2, largura, altura, 0x12324a, 0.93).setInteractive(); // cobre os botões de trás
    this.texto(largura / 2, 114, reacao, '18px', '#ffd23f');

    const fechar = (dinheiro, honra, fala = reacao) => {
      this.aoEntregar({ reacao: fala, dinheiro, honra });
      this.scene.stop();
    };

    // crepe errado, cru ou queimado: o cliente não paga
    if (!recheioCerto || estado !== 'no ponto') {
      this.texto(largura / 2, 150, `Honra -${CONFIG.honraPorErro}`, '14px');
      this.time.delayedCall(1500, () => fechar(0, -CONFIG.honraPorErro));
      return;
    }

    // crepe perfeito: as opções dependem de quem é o cliente
    const preco = CONFIG.precos[this.sabor];
    const { turista, malEducado } = CONFIG;
    const gratis = ['Dar de graça', 0x2a9d8f, () => fechar(0, CONFIG.honraPorCrepeGratis, 'De graça?! Valeu! 🥹')];
    let opcoes = [[`Cobrar R$ ${preco}`, 0xff6b35, () => fechar(preco, 0)], gratis];

    if (this.tipo === 'turista') {
      const normal = Math.round(preco * turista.normal);
      const caro = preco * turista.caro;
      opcoes = [
        [`Cobrar R$ ${normal}`, 0xff6b35, () => fechar(normal, 0, 'Amazing! 🤩')],
        [`Enfiar a faca\nR$ ${caro}`, 0xe63946, () => fechar(caro, -turista.honraPorCobrarCaro, 'Tão caro?! 😳')],
        gratis,
      ];
    } else if (this.tipo === 'malEducado') {
      this.texto(largura / 2, 140, '"Não vou pagar!"', '14px');
      opcoes = [
        ['Ameaçar com\na espátula', 0xe63946, () => fechar(preco, -malEducado.honraPorAmeacar, 'Tá bom, tá bom! 😰')],
        ['Deixar pra lá', 0x2a9d8f, () => fechar(0, malEducado.honraPorDeixar, 'Hmpf. 😒')],
      ];
    }

    opcoes.forEach(([rotulo, cor, aoTocar], i) => {
      const x = largura / 2 + (i - (opcoes.length - 1) / 2) * 156;
      const botao = this.add.rectangle(x, 180, 148, 46, cor).setInteractive();
      this.texto(x, 180, rotulo, '13px');
      botao.once('pointerup', aoTocar);
    });
  }
}
