import { CONFIG } from '../config.js';

const { largura, altura } = CONFIG;

export class Resumo extends Phaser.Scene {
  constructor() {
    super('Resumo');
  }

  create({ voltouATempo, tempo, dinheiro, honra }) {
    const segundos = Math.round(tempo);
    const relogio = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
    const texto = (y, conteudo, tamanho, cor) =>
      this.add
        .text(largura / 2, y, conteudo, { fontFamily: 'monospace', fontSize: tamanho, color: cor })
        .setOrigin(0.5);

    this.cameras.main.setBackgroundColor('#12324a');
    texto(60, 'Fim do dia', '28px', '#ffd23f');
    texto(110, voltouATempo ? 'Você fez a ida e a volta! 🎉' : 'O sol se pôs no caminho 🌅', '16px', '#ffffff');
    texto(135, `Tempo na praia: ${relogio}`, '14px', '#8fd3f4');
    texto(165, `Dinheiro: R$ ${dinheiro}   Honra: ${honra}`, '16px', '#ffd23f');

    const botao = this.add.rectangle(largura / 2, altura - 60, 190, 44, 0xff6b35).setInteractive();
    texto(altura - 60, 'Jogar de novo', '16px', '#ffffff');
    botao.on('pointerup', () => this.scene.start('Praia'));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Praia'));
  }
}
