import { CONFIG } from './config.js';
import { Praia } from './cenas/Praia.js';
import { Preparo } from './cenas/Preparo.js';
import { Loja } from './cenas/Loja.js';
import { Resumo } from './cenas/Resumo.js';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jogo',
  width: CONFIG.largura,
  height: CONFIG.altura,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Praia, Preparo, Resumo, Loja],
});
