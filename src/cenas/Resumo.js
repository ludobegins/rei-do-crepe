import { CONFIG } from '../config.js';
import { estado, novoJogo } from '../estado.js';

const { largura, altura, totalDeDias, metaDeDinheiro, metaDeHonra } = CONFIG;

export class Resumo extends Phaser.Scene {
  constructor() {
    super('Resumo');
  }

  create({ voltouATempo, dinheiro }) {
    this.cameras.main.setBackgroundColor('#12324a');
    const texto = (y, conteudo, tamanho, cor) =>
      this.add
        .text(largura / 2, y, conteudo, { fontFamily: 'monospace', fontSize: tamanho, color: cor, align: 'center' })
        .setOrigin(0.5);
    const botao = (rotulo, aoTocar) => {
      const fundo = this.add.rectangle(largura / 2, altura - 45, 210, 44, 0xff6b35).setInteractive();
      texto(altura - 45, rotulo, '16px', '#ffffff');
      fundo.once('pointerup', aoTocar);
    };

    const acabou = estado.dia >= totalDeDias;
    texto(40, `Fim do dia ${estado.dia} de ${totalDeDias}`, '22px', '#ffd23f');
    texto(78, voltouATempo ? 'Você fez a ida e a volta! 🎉' : 'O sol se pôs no caminho 🌅', '14px', '#ffffff');
    texto(108, `Hoje: R$ ${dinheiro}   Total: R$ ${estado.faturado}   Honra: ${estado.honra}`, '14px', '#8fd3f4');

    if (!acabou) {
      estado.dia++;
      botao('Ir pra lojinha', () => this.scene.start('Loja'));
      return;
    }

    const rico = estado.faturado >= metaDeDinheiro;
    const bom = estado.honra >= metaDeHonra;
    const final = rico
      ? bom ? '👑 Rei do Crepe' : '💰 Magnata Malandro'
      : bom ? '💛 Querido da Praia' : '🐦 Fugiu das Gaivotas';
    texto(152, final, '24px', '#ffd23f');
    texto(184, `Meta: R$ ${metaDeDinheiro} e honra ${metaDeHonra}`, '12px', '#8fd3f4');
    botao('Jogar do começo', () => {
      novoJogo();
      this.scene.start('Praia');
    });
  }
}
