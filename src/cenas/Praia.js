import { CONFIG } from '../config.js';
import { estado } from '../estado.js';

const { largura, altura, tamanhoDaPraia } = CONFIG;

// até onde o carrinho vai (no fim ele para encostado nas pedras)
const INICIO = 60;
const FIM = tamanhoDaPraia - 92;

export class Praia extends Phaser.Scene {
  constructor() {
    super('Praia');
  }

  create() {
    this.direcaoToque = 0;
    this.voltando = false;
    this.tempo = 0;
    this.dinheiro = 0;
    this.honra = estado.honra;
    this.ocupado = false; // true enquanto prepara um crepe
    this.input.enabled = true;

    this.desenharCenario();
    this.clientes = [];
    this.carlos = null;
    this.sabotagens = 0;
    this.chamados = 0; // quantos clientes já apareceram
    this.proximoGrito = 2; // segundos até o primeiro grito
    this.carrinho = this.criarCarrinho(INICIO, 188).setDepth(6); // na frente dos clientes

    this.cameras.main.setBounds(0, 0, tamanhoDaPraia, altura);
    this.cameras.main.startFollow(this.carrinho, true);

    this.teclas = this.input.keyboard.createCursorKeys();
    this.input.keyboard.on('keydown-SPACE', () => {
      const perto = this.clientes.find((cliente) => this.estaPerto(cliente));
      if (perto) this.atender(perto);
    });
    this.criarBotao(45, '◀', -1);
    this.criarBotao(largura - 45, '▶', 1);

    this.relogio = this.add
      .text(8, 40, '', {
        fontFamily: 'monospace', fontSize: '16px', color: '#ffffff',
        backgroundColor: '#12324a', padding: { x: 6, y: 3 },
      })
      .setScrollFactor(0);

    this.placar = this.add
      .text(8, 66, '', {
        fontFamily: 'monospace', fontSize: '14px', color: '#ffd23f',
        backgroundColor: '#12324a', padding: { x: 6, y: 3 },
      })
      .setScrollFactor(0);
    this.atualizarPlacar();

    this.botaoGaivotas = this.add
      .text(largura / 2, altura - 28, '🐦 Soltar gaivotas no Carlos', {
        fontFamily: 'monospace', fontSize: '13px', color: '#ffffff',
        backgroundColor: '#e63946', padding: { x: 10, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20)
      .setVisible(false)
      .setInteractive();
    this.botaoGaivotas.on('pointerup', () => this.sabotar());

    this.aviso = this.add
      .text(largura / 2, 16, 'Ida: vá até o fim da praia ▶', {
        fontFamily: 'monospace', fontSize: '14px', color: '#12324a',
        backgroundColor: '#fff6d5', padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0);
  }

  desenharCenario() {
    const meio = tamanhoDaPraia / 2;
    this.ceu = this.add.rectangle(meio, 60, tamanhoDaPraia, 120, 0x8fd3f4);
    this.sol = this.add.circle(400, 35, 22, 0xffd23f).setScrollFactor(0);

    // Morro do Careca, lá no fundo
    this.add.triangle(330, 92, 0, 70, 100, 0, 220, 70, 0x3f8f4f).setScrollFactor(0.05);
    this.add.triangle(326, 97, 0, 60, 18, 0, 34, 60, 0xe9c98a).setScrollFactor(0.05);

    this.add.rectangle(meio, 145, tamanhoDaPraia, 50, 0x1e88b8); // mar
    this.add.rectangle(meio, 172, tamanhoDaPraia, 4, 0xffffff); // espuma
    this.add.rectangle(meio, 222, tamanhoDaPraia, 96, 0xf2d49b); // areia

    // Guarda-sóis
    const cores = [0xe63946, 0xffb703, 0x8338ec, 0x2a9d8f];
    for (let x = 220, i = 0; x < tamanhoDaPraia - 100; x += 210, i++) {
      this.add.rectangle(x, 188, 3, 30, 0x6b4f3a);
      this.add.triangle(x, 170, 0, 16, 24, 0, 48, 16, cores[i % cores.length]);
    }

    this.desenharPedras(tamanhoDaPraia, -1);
  }

  // monte de pedras; lado = -1 faz o monte crescer pra esquerda da borda
  desenharPedras(borda, lado) {
    // [distância da borda, altura, largura, tamanho, cor]
    const pedras = [
      [10, 170, 60, 44, 0x5c5f66],
      [38, 188, 34, 26, 0x7a7e85],
      [8, 202, 56, 42, 0x6d7178],
      [34, 220, 40, 28, 0x8b8f96],
      [12, 240, 66, 44, 0x5c5f66],
      [42, 252, 30, 20, 0x7a7e85],
    ];
    for (const [dist, y, w, h, cor] of pedras) {
      this.add.ellipse(borda + dist * lado, y, w, h, cor).setStrokeStyle(2, 0x3d4046);
    }
  }

  // o vendedor grita sozinho, e um cliente aparece logo à frente
  gritar() {
    this.proximoGrito = this.tempo + CONFIG.intervaloDoGrito;
    const frase = Phaser.Utils.Array.GetRandom(['Olha o crepe!', 'Quem quer crepe?']);
    const grito = this.add
      .text(this.carrinho.x, 118, frase, {
        fontFamily: 'monospace', fontSize: '13px', color: '#ffffff',
        backgroundColor: '#ff6b35', padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.time.delayedCall(1800, () => grito.destroy());

    const x = Phaser.Math.Clamp(this.carrinho.x + (this.voltando ? -190 : 190), INICIO, FIM);
    const ocupadoAli = this.clientes.some((outro) => !outro.atendido && Math.abs(outro.x - x) < 130);
    if (ocupadoAli) return;

    const cliente = this.criarCliente(x);
    this.clientes.push(cliente);
    // um a cada três clientes atrai o Carlos
    if (++this.chamados % 3 === 0 && !this.carlos) this.chamarCarlos(cliente);
  }

  // o rival vem lá da frente e rouba o cliente se chegar antes de você
  chamarCarlos(alvo) {
    const x = alvo.x + (this.voltando ? -200 : 200);
    const corpo = this.add.container(x, 194, [
      this.add.rectangle(0, 2, 14, 22, 0x1d3557),
      this.add.circle(0, -15, 7, 0x8d5524),
      this.add.rectangle(0, -22, 18, 4, 0xe63946),
      this.add.rectangle(0, 19, 9, 12, 0x222222),
      this.add.rectangle(14, 4, 18, 14, 0x8ecae6), // isopor de camarão, peixe e ostra
      this.add.text(0, -34, 'Carlos', { fontFamily: 'monospace', fontSize: '11px', color: '#ffffff', backgroundColor: '#e63946' }).setOrigin(0.5),
    ]).setDepth(7);
    this.carlos = { corpo, alvo };
    this.botaoGaivotas.setVisible(true);
  }

  // jeito do mal: gaivotas no isopor do Carlos
  sabotar() {
    if (this.ocupado || !this.carlos) return;
    const { corpo } = this.carlos;
    this.carlos = null;
    this.botaoGaivotas.setVisible(false);
    this.sabotagens++;
    this.honra = Math.max(0, this.honra - CONFIG.honraPorSabotagem);
    this.atualizarPlacar();
    for (let i = 0; i < 4; i++) {
      const gaivota = this.add.text(corpo.x - 120 + i * 30, 90, '🐦', { fontSize: '18px' }).setDepth(12);
      this.tweens.add({ targets: gaivota, x: corpo.x - 20 + i * 12, y: 180, duration: 500 + i * 80, yoyo: true, onComplete: () => gaivota.destroy() });
    }
    corpo.add(this.add.text(0, -50, 'Sai, bicho!', { fontFamily: 'monospace', fontSize: '11px', color: '#12324a', backgroundColor: '#ffffff' }).setOrigin(0.5));
    this.time.delayedCall(1400, () => corpo.destroy());
  }

  moverCarlos(delta) {
    if (!this.carlos) return;
    const { corpo, alvo } = this.carlos;
    const ir = () => {
      this.carlos = null;
      this.botaoGaivotas.setVisible(false);
      this.time.delayedCall(1500, () => corpo.destroy());
    };
    if (alvo.atendido) return ir(); // você chegou primeiro

    const falta = alvo.x - corpo.x;
    if (Math.abs(falta) > 18) {
      corpo.x += (Math.sign(falta) * CONFIG.velocidadeDoCarlos * (this.sabotagens ? CONFIG.vingancaDoCarlos : 1) * delta) / 1000;
      return;
    }
    alvo.atendido = true;
    alvo.balao.setText('Comprei do Carlos!');
    this.time.delayedCall(1500, () => {
      alvo.corpo.setVisible(false);
      alvo.balao.setVisible(false);
    });
    ir();
  }

  criarCliente(x) {
    const sabor = Phaser.Utils.Array.GetRandom(Object.keys(CONFIG.receitas));
    const camisa = Phaser.Utils.Array.GetRandom([0x2a9d8f, 0x8338ec, 0xe63946, 0x3a86ff]);
    const sorte = Math.random();
    const tipo = sorte < CONFIG.chanceDeTurista ? 'turista'
      : sorte < CONFIG.chanceDeTurista + CONFIG.chanceDeMalEducado ? 'malEducado' : 'comum';
    const fala = {
      comum: `Quero crepe\nde ${sabor}!`,
      turista: `Turista: um crepe\nde ${sabor}, please!`,
      malEducado: `Anda! Crepe\nde ${sabor}!`,
    }[tipo];
    const balao = this.add
      .text(x, 140, fala, {
        fontFamily: 'monospace', fontSize: '11px', color: '#12324a', align: 'center',
        backgroundColor: '#ffffff', padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(10); // balão sempre na frente do carrinho
    const corpo = this.add.container(x, 194, [
      this.add.rectangle(0, 2, 12, 22, camisa),
      this.add.circle(0, -15, 7, 0x9c6b43),
      this.add.rectangle(0, 19, 8, 12, 0x264653),
    ]);
    if (tipo === 'turista') corpo.add([this.add.rectangle(0, -22, 22, 4, 0xfff1c1), this.add.rectangle(9, 2, 8, 6, 0x222222)]); // chapéu e câmera
    if (tipo === 'malEducado') corpo.add(this.add.text(0, -26, '💢', { fontSize: '11px' }).setOrigin(0.5));
    const cliente = { tipo, x, sabor, balao, corpo, atendido: false };

    // área de toque maior que o desenho, pra acertar fácil com o dedo
    const area = this.add.zone(x, 172, 90, 80).setInteractive();
    area.on('pointerup', () => this.atender(cliente));
    return cliente;
  }

  atualizarPlacar() {
    this.placar.setText(`Dia ${estado.dia}  R$ ${this.dinheiro}  Honra ${this.honra}`);
  }

  estaPerto(cliente) {
    return !cliente.atendido && Math.abs(this.carrinho.x - cliente.x) <= CONFIG.distanciaParaAtender;
  }

  atender(cliente) {
    if (this.ocupado || !this.estaPerto(cliente)) return;
    this.ocupado = true;
    this.direcaoToque = 0;
    this.input.enabled = false;
    this.scene.launch('Preparo', {
      sabor: cliente.sabor,
      tipo: cliente.tipo,
      aoEntregar: (resultado) => {
        cliente.atendido = true;
        cliente.balao.setText(resultado.reacao);
        let ganho = resultado.dinheiro;
        if (ganho > 0) {
          if (estado.compras.has('massa')) ganho += 3;
          if (this.honra >= CONFIG.gorjetaPorHonra.apartirDe) ganho += CONFIG.gorjetaPorHonra.valor;
        }
        this.dinheiro += ganho;
        this.honra = Phaser.Math.Clamp(this.honra + resultado.honra, 0, 100);
        this.atualizarPlacar();
        this.time.delayedCall(2000, () => {
          cliente.corpo.setVisible(false);
          cliente.balao.setVisible(false);
        });
        this.ocupado = false;
        this.input.enabled = true;
      },
    });
  }

  criarCarrinho(x, y) {
    const vendedor = [
      this.add.rectangle(-30, 2, 12, 22, 0xff6b35), // camisa
      this.add.circle(-30, -15, 7, 0xc68642), // cabeça
      this.add.rectangle(-30, -21, 16, 4, 0xffffff), // boné
      this.add.rectangle(-30, 19, 8, 12, 0x264653), // pernas
    ];
    const carrinho = [
      this.add.rectangle(4, 6, 44, 24, 0xffffff),
      this.add.rectangle(4, 6, 44, 6, 0xe63946),
      this.add.rectangle(4, -8, 48, 4, 0x555555), // chapa
      this.add.rectangle(4, -22, 2, 26, 0x6b4f3a),
      this.add.triangle(4, -38, 0, 14, 28, 0, 56, 14, 0xffb703),
      this.add.circle(-10, 22, 6, 0x222222),
      this.add.circle(18, 22, 6, 0x222222),
    ];
    if (estado.compras.has('fantasia')) {
      vendedor[0].setFillStyle(0x8338ec);
      vendedor.push(
        this.add.triangle(-30, -30, 0, 16, 8, 0, 16, 16, 0xffd23f),
        this.add.circle(-30, -40, 4, 0xe63946)
      );
    }
    if (estado.compras.has('enfeites')) {
      [0xe63946, 0x3fb950, 0x3a86ff, 0x8338ec].forEach((cor, i) =>
        carrinho.push(this.add.triangle(-11 + i * 10, -26, 0, 0, 8, 0, 4, 9, cor))
      );
    }
    return this.add.container(x, y, [...vendedor, ...carrinho]);
  }

  criarBotao(x, simbolo, direcao) {
    const botao = this.add
      .circle(x, altura - 28, 24, 0x12324a, 0.65)
      .setScrollFactor(0)
      .setInteractive();
    this.add
      .text(x, altura - 28, simbolo, { fontSize: '22px', color: '#ffffff' })
      .setOrigin(0.5)
      .setScrollFactor(0);

    const soltar = () => {
      if (this.direcaoToque === direcao) this.direcaoToque = 0;
    };
    botao.on('pointerdown', () => (this.direcaoToque = direcao));
    botao.on('pointerup', soltar);
    botao.on('pointerout', soltar);
  }

  update(_tempo, delta) {
    this.tempo += delta / 1000;
    const dia = Math.min(this.tempo / CONFIG.duracaoDoDia, 1);
    this.atualizarCeu(dia);
    const resta = Math.ceil(CONFIG.duracaoDoDia * (1 - dia));
    this.relogio.setText(`☀ ${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, '0')}`);
    if (dia >= 1) return this.encerrarDia(false);

    if (this.ocupado) return; // o relógio continua, o carrinho não anda
    if (this.tempo >= this.proximoGrito) this.gritar();
    this.moverCarlos(delta);

    let direcao = this.direcaoToque;
    if (this.teclas.left.isDown) direcao = -1;
    if (this.teclas.right.isDown) direcao = 1;
    if (!direcao) return;

    const passo = (direcao * CONFIG.velocidadeDoCarrinho * (estado.compras.has('rodas') ? 1.3 : 1) * delta) / 1000;
    this.carrinho.x = Phaser.Math.Clamp(this.carrinho.x + passo, INICIO, FIM);
    this.carrinho.scaleX = direcao; // vira o carrinho pro lado que anda

    if (!this.voltando && this.carrinho.x >= FIM) {
      this.voltando = true;
      this.aviso.setText('◀ Volta: agora volte pro começo');
    } else if (this.voltando && this.carrinho.x <= INICIO) {
      this.encerrarDia(true);
    }
  }

  // dia vai de 0 (manhã) a 1 (sol se pôs)
  atualizarCeu(dia) {
    this.sol.y = 35 + dia * 110; // desce até sumir atrás do mar

    const tarde = dia; // o céu vai mudando desde o começo
    const cor = (de, para) => Math.round(de + (para - de) * tarde);
    this.ceu.setFillStyle(Phaser.Display.Color.GetColor(cor(0x8f, 0xf4), cor(0xd3, 0x84), cor(0xf4, 0x5f)));
  }

  encerrarDia(voltouATempo) {
    this.scene.stop('Preparo');
    estado.saldo += this.dinheiro;
    estado.faturado += this.dinheiro;
    estado.honra = this.honra;
    this.scene.start('Resumo', { voltouATempo, tempo: this.tempo, dinheiro: this.dinheiro, honra: this.honra });
  }
}
