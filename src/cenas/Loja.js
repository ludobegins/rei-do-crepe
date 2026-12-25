import { CONFIG } from '../config.js';
import { estado } from '../estado.js';

const { largura, altura, loja } = CONFIG;

export class Loja extends Phaser.Scene {
  constructor() {
    super('Loja');
  }

  create() {
    this.cameras.main.setBackgroundColor('#12324a');
    this.texto(largura / 2, 18, `Lojinha   Saldo: R$ ${estado.saldo}`, '16px', '#ffd23f');

    loja.forEach((item, i) => {
      const x = largura / 2 + (i % 2 ? 118 : -118);
      const y = 64 + Math.floor(i / 2) * 54;
      const comprado = estado.compras.has(item.id);
      const pode = !comprado && estado.saldo >= item.preco;
      const cor = comprado ? 0x2a9d8f : pode ? 0xff6b35 : 0x555f6b;
      const botao = this.add.rectangle(x, y, 224, 46, cor);
      this.texto(x, y, `${item.nome}  ${comprado ? '✔' : `R$ ${item.preco}`}\n${item.efeito}`, '11px');
      if (pode) {
        botao.setInteractive().once('pointerup', () => {
          estado.saldo -= item.preco;
          estado.compras.add(item.id);
          this.scene.restart();
        });
      }
    });

    const seguir = this.add.rectangle(largura / 2, altura - 28, 200, 40, 0x3a86ff).setInteractive();
    this.texto(largura / 2, altura - 28, `Ir pro dia ${estado.dia} ▶`, '15px');
    seguir.once('pointerup', () => this.scene.start('Praia'));
  }

  texto(x, y, conteudo, tamanho, cor = '#ffffff') {
    return this.add
      .text(x, y, conteudo, { fontFamily: 'monospace', fontSize: tamanho, color: cor, align: 'center' })
      .setOrigin(0.5);
  }
}
