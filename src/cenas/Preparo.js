import { CONFIG } from '../config.js';

const { largura, altura } = CONFIG;

// Visão em primeira pessoa. Os ingredientes e o ponto da chapa entram na etapa 4.
export class Preparo extends Phaser.Scene {
  constructor() {
    super('Preparo');
  }

  create({ sabor, aoEntregar }) {
    const texto = (x, y, conteudo, tamanho, cor) =>
      this.add
        .text(x, y, conteudo, { fontFamily: 'monospace', fontSize: tamanho, color: cor })
        .setOrigin(0.5);

    this.add.rectangle(largura / 2, altura / 2, largura, altura, 0xb5835a); // bancada
    texto(largura / 2, 28, `Pedido: crepe de ${sabor}`, '18px', '#ffffff');

    this.add.circle(largura / 2, 128, 76, 0x333333); // chapa
    this.add.circle(largura / 2, 128, 60, 0xf4d58d); // massa

    const entregar = () => {
      aoEntregar();
      this.scene.stop();
    };
    const botao = this.add.rectangle(largura / 2, altura - 32, 200, 40, 0xff6b35).setInteractive();
    texto(largura / 2, altura - 32, 'Entregar crepe', '16px', '#ffffff');
    botao.on('pointerup', entregar);
    this.input.keyboard.once('keydown-ENTER', entregar);
  }
}
