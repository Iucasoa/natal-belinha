"use strict";

/* O Natal Mágico da Belinha — tudo é desenhado em canvas, então funciona offline. */

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");
const painel = document.getElementById("painel");
const titulo = document.getElementById("titulo");
const texto = document.getElementById("texto");
const botao = document.getElementById("botao");
const botaoSom = document.getElementById("som");

const L = 360;          // largura virtual
let A = 640;            // altura virtual (acompanha o formato do aparelho)
let escala = 1;
const TAU = Math.PI * 2;
const sorteia = (a, b) => a + Math.random() * (b - a);
const limita = (v, a, b) => Math.max(a, Math.min(b, v));

function ajustaTela() {
  const w = window.innerWidth, h = window.innerHeight;
  A = limita(L * h / w, 600, 820);
  escala = Math.min(w / L, h / A);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  tela.style.width = L * escala + "px";
  tela.style.height = A * escala + "px";
  tela.width = Math.round(L * escala * dpr);
  tela.height = Math.round(A * escala * dpr);
  ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
  painel.style.width = L * escala + "px";
  painel.style.height = A * escala + "px";
}
window.addEventListener("resize", ajustaTela);

/* ---------- Som e voz ---------- */

let audio = null;
let somLigado = true;
let relogioMusica = null;

function nota(freq, dur = 0.25, vol = 0.14, quando = 0, tipo = "triangle") {
  if (!audio || !somLigado) return;
  const t = audio.currentTime + quando;
  const osc = audio.createOscillator(), ganho = audio.createGain();
  osc.type = tipo;
  osc.frequency.value = freq;
  ganho.gain.setValueAtTime(0.0001, t);
  ganho.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(ganho).connect(audio.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const sons = {
  pegou() { nota(784, 0.12); nota(1175, 0.2, 0.14, 0.08); },
  ops() { nota(220, 0.2, 0.12, 0, "sine"); nota(175, 0.3, 0.12, 0.15, "sine"); },
  solta() { nota(520, 0.15, 0.1, 0, "sine"); },
  vitoria() { [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.3, 0.16, i * 0.13)); },
};

// Jingle Bells (domínio público): [frequência, tempos]
const E = 659, D = 587, F = 698, G = 784, C = 523;
const MELODIA = [
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1],[D,1],[E,4],
  [F,1],[F,1],[F,1],[F,1],[F,1],[E,1],[E,1],[E,1],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2],
];

function tocaMusica() {
  paraMusica();
  let i = 0;
  const proxima = () => {
    const [f, t] = MELODIA[i++ % MELODIA.length];
    // na fase das luzes a música fica quieta para não confundir as notas
    if (cena !== cenaLuzes) nota(f, t * 0.22, 0.035);
    relogioMusica = setTimeout(proxima, t * 230);
  };
  proxima();
}
function paraMusica() { clearTimeout(relogioMusica); }

function fala(frase) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  if (!somLigado) return;
  const u = new SpeechSynthesisUtterance(frase.replace(/[^\p{L}\p{N}\s.,!?]/gu, ""));
  u.lang = "pt-BR";
  u.rate = 0.95;
  u.pitch = 1.15;
  speechSynthesis.speak(u);
}

function iniciaAudio() {
  if (!audio) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    audio = new Contexto();
    tocaMusica();
  }
  if (audio.state === "suspended") audio.resume();
}

botaoSom.addEventListener("click", () => {
  somLigado = !somLigado;
  botaoSom.textContent = somLigado ? "🔊" : "🔇";
  iniciaAudio();
  if (!somLigado && "speechSynthesis" in window) speechSynthesis.cancel();
});

document.addEventListener("visibilitychange", () => {
  if (!audio) return;
  if (document.hidden) { audio.suspend(); paraMusica(); }
  else { audio.resume(); tocaMusica(); }
});

/* ---------- Desenhos básicos ---------- */

function circulo(x, y, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function elipse(x, y, rx, ry, cor, giro = 0) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, giro, 0, TAU);
  ctx.fill();
}

function caixa(x, y, w, h, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  ctx.fill();
}

function poligono(pontos, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function estrela(x, y, r, cor, giro = 0) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = giro - Math.PI / 2 + (i * Math.PI) / 5;
    const raio = i % 2 ? r * 0.45 : r;
    p.push([x + Math.cos(a) * raio, y + Math.sin(a) * raio]);
  }
  poligono(p, cor);
}

function presente(x, y, t, cor = "#d62839", fita = "#ffd60a") {
  caixa(x - t / 2, y - t / 2, t, t, t * 0.12, cor);
  caixa(x - t * 0.56, y - t / 2, t * 1.12, t * 0.24, t * 0.08, cor);
  caixa(x - t * 0.1, y - t / 2, t * 0.2, t, 0, fita);
  elipse(x - t * 0.18, y - t * 0.62, t * 0.2, t * 0.12, fita, 0.5);
  elipse(x + t * 0.18, y - t * 0.62, t * 0.2, t * 0.12, fita, -0.5);
}

/* Belinha: pele morena, cabelo cacheado, gorro de Natal. (x, y) = centro do rosto. */
function belinha(x, y, s, t = 0) {
  const pele = "#9c6137", peleEscura = "#80492a", cabelo = "#241610", brilho = "#3d271c";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // cabelo de trás
  [[-38,-8,22],[38,-8,22],[-45,16,19],[45,16,19],[-37,36,16],[37,36,16],[-22,-34,22],[22,-34,22],[0,-38,24]]
    .forEach(([cx, cy, r]) => circulo(cx, cy, r, cabelo));

  // pernas e sapatos
  caixa(-20, 86, 13, 28, 6, pele);
  caixa(7, 86, 13, 28, 6, pele);
  elipse(-16, 115, 13, 8, "#6a040f");
  elipse(16, 115, 13, 8, "#6a040f");

  // braços
  ctx.lineCap = "round";
  ctx.strokeStyle = pele;
  ctx.lineWidth = 12;
  const aceno = Math.sin(t * 5) * 6;
  ctx.beginPath(); ctx.moveTo(-20, 50); ctx.lineTo(-45, 70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 50); ctx.lineTo(47, 36 + aceno); ctx.stroke();

  // vestido
  caixa(-8, 30, 16, 14, 4, peleEscura);
  poligono([[-22,40],[22,40],[40,92],[-40,92]], "#d62839");
  caixa(-42, 86, 84, 12, 6, "#fffaf0");
  caixa(-24, 38, 48, 10, 5, "#fffaf0");
  circulo(0, 58, 4, "#ffd60a");
  circulo(0, 72, 4, "#ffd60a");

  // rosto
  circulo(-35, 4, 8, pele);
  circulo(35, 4, 8, pele);
  circulo(-35, 11, 3, "#ffd60a");
  circulo(35, 11, 3, "#ffd60a");
  elipse(0, 0, 36, 37, pele);

  // franja cacheada
  [[-27,-24,11],[-12,-30,12],[4,-31,12],[19,-28,11],[30,-19,9]]
    .forEach(([cx, cy, r]) => { circulo(cx, cy, r, cabelo); circulo(cx - 3, cy - 3, r * 0.3, brilho); });

  // olhos (piscam de vez em quando)
  const piscando = (t % 3.4) < 0.12;
  for (const lado of [-1, 1]) {
    if (piscando) {
      caixa(lado * 14 - 7, -1, 14, 3, 1.5, cabelo);
    } else {
      elipse(lado * 14, 0, 7, 8.5, "#fff");
      circulo(lado * 14, 1, 5.5, "#3b1f12");
      circulo(lado * 14 + 2, -2, 2.2, "#fff");
    }
    caixa(lado * 14 - 7, -14, 14, 2.5, 1.2, cabelo);
    elipse(lado * 23, 13, 7, 4.5, "rgba(230, 80, 90, 0.45)");
  }
  elipse(0, 9, 3.5, 2.5, peleEscura);

  // sorriso
  ctx.fillStyle = "#7a1f2b";
  ctx.beginPath();
  ctx.arc(0, 15, 12, 0.1, Math.PI - 0.1);
  ctx.closePath();
  ctx.fill();
  caixa(-8, 16, 16, 4, 2, "#fff");

  // gorro
  ctx.fillStyle = "#d62839";
  ctx.beginPath();
  ctx.moveTo(-34, -36);
  ctx.quadraticCurveTo(-4, -92, 34, -68);
  ctx.quadraticCurveTo(52, -56, 50, -38);
  ctx.quadraticCurveTo(38, -52, 34, -36);
  ctx.closePath();
  ctx.fill();
  caixa(-38, -43, 76, 14, 7, "#fffaf0");
  circulo(50, -36, 9, "#fffaf0");
  ctx.restore();
}

function noel(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  caixa(-24, 86, 20, 26, 6, "#1b1b1b");
  caixa(4, 86, 20, 26, 6, "#1b1b1b");
  elipse(0, 62, 44, 40, "#c1121f");
  caixa(-44, 62, 88, 12, 4, "#1b1b1b");
  caixa(-10, 60, 20, 16, 3, "#ffd60a");
  circulo(0, 0, 32, "#f1c9a5");
  [[-26,18,14],[26,18,14],[-14,30,17],[14,30,17],[0,36,18]].forEach(([a, b, r]) => circulo(a, b, r, "#fff"));
  circulo(-11, -4, 4, "#222");
  circulo(11, -4, 4, "#222");
  circulo(0, 7, 7, "#e5767a");
  elipse(-10, 16, 12, 6, "#fff", 0.2);
  elipse(10, 16, 12, 6, "#fff", -0.2);
  poligono([[-32,-22],[0,-68],[34,-22]], "#c1121f");
  caixa(-35, -28, 70, 13, 6, "#fff");
  circulo(0, -68, 9, "#fff");
  ctx.restore();
}

function rena(x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const passo = Math.sin(t * 12) * 5;
  ctx.strokeStyle = "#6f4518";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  [[-18, passo], [-8, -passo], [12, passo], [22, -passo]].forEach(([px, d]) => {
    ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px + d, 32); ctx.stroke();
  });
  elipse(0, 4, 30, 17, "#a5692a");
  circulo(30, -14, 14, "#a5692a");
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, -26); ctx.lineTo(20, -44); ctx.moveTo(23, -37); ctx.lineTo(13, -40);
  ctx.moveTo(34, -26); ctx.lineTo(42, -44); ctx.moveTo(39, -37); ctx.lineTo(49, -39);
  ctx.stroke();
  circulo(34, -17, 2.5, "#222");
  circulo(44, -11, 5, "#ff2d2d");
  ctx.restore();
}

/* ---------- Cenário, neve e festa ---------- */

const flocos = Array.from({ length: 70 }, () => ({
  x: sorteia(0, L), y: sorteia(0, 820), r: sorteia(1, 3), v: sorteia(18, 55), f: sorteia(0, TAU),
}));
const brilhos = [];

function ceu(t) {
  const g = ctx.createLinearGradient(0, 0, 0, A);
  g.addColorStop(0, "#0b1230");
  g.addColorStop(0.65, "#27408b");
  g.addColorStop(1, "#5c7cc9");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, L, A);
  for (let i = 0; i < 30; i++) {
    ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i));
    circulo((i * 97) % L, (i * 53) % (A * 0.55), 1.4, "#fff");
  }
  ctx.globalAlpha = 1;
  circulo(52, 92, 24, "#fdf6c9");
  circulo(62, 85, 21, "#101a40");
}

function chao() {
  elipse(70, A + 20, 230, 95, "#dbe9ff");
  elipse(310, A + 35, 230, 105, "#f4f8ff");
}

function neve(t, dt) {
  for (const f of flocos) {
    f.y += f.v * dt;
    f.x += Math.sin(t + f.f) * 10 * dt;
    if (f.y > A) { f.y = -4; f.x = sorteia(0, L); }
    circulo(f.x, f.y, f.r, "rgba(255,255,255,0.75)");
  }
}

function explode(x, y, n = 18) {
  const cores = ["#ffd60a", "#ff4d6d", "#4cc9f0", "#80ed99", "#fff"];
  for (let i = 0; i < n; i++) {
    const a = sorteia(0, TAU), v = sorteia(40, 170);
    brilhos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, r: sorteia(3, 7), cor: cores[i % cores.length] });
  }
}

function desenhaBrilhos(dt) {
  for (let i = brilhos.length - 1; i >= 0; i--) {
    const b = brilhos[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 120 * dt;
    b.vida -= dt * 1.1;
    if (b.vida <= 0) { brilhos.splice(i, 1); continue; }
    ctx.globalAlpha = b.vida;
    estrela(b.x, b.y, b.r, b.cor);
    ctx.globalAlpha = 1;
  }
}

function placar(rotulo, feito, total) {
  caixa(10, 10, 270, 48, 24, "rgba(255,250,240,0.95)");
  ctx.fillStyle = "#1d3557";
  ctx.font = "bold 16px 'Comic Sans MS', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(rotulo, 24, 27);
  const passo = Math.min(22, 240 / total);
  for (let i = 0; i < total; i++) estrela(30 + i * passo, 45, 8, i < feito ? "#f4a100" : "#c9ccd6");
}

function aviso(frase, y) {
  ctx.font = "bold 21px 'Comic Sans MS', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#14204a";
  ctx.strokeText(frase, L / 2, y, L - 24);
  ctx.fillStyle = "#fff";
  ctx.fillText(frase, L / 2, y, L - 24);
}

/* ---------- Painel ---------- */

let aoClicar = null;

function mostraPainel(tit, msg, rotulo, acao, voz = true) {
  titulo.textContent = tit;
  texto.textContent = msg;
  botao.textContent = rotulo;
  aoClicar = acao;
  painel.hidden = false;
  if (voz) fala(tit + ". " + msg);
}

botao.addEventListener("click", () => {
  iniciaAudio();
  painel.hidden = true;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (aoClicar) aoClicar();
});

let cena = null;

function trocaCena(nova) {
  brilhos.length = 0;
  cena = nova;
  nova.inicia();
}

/* ---------- Tela inicial ---------- */

const cenaInicio = {
  inicia() {
    mostraPainel("O Natal Mágico da Belinha",
      "O vento bagunçou o Natal! Só você pode salvar a festa.",
      "▶ Jogar", () => apresenta(cenaPegar), false);
  },
  desenha(t) {
    ceu(t);
    chao();
    presente(52, A - 128, 46);
    presente(312, A - 122, 38, "#2a9d8f", "#fff");
    belinha(L / 2, A - 252 + Math.sin(t * 2) * 4, 1.35, t);
  },
};

const INTRO = new Map();

function apresenta(fase) {
  const [tit, msg] = INTRO.get(fase);
  fase.prepara();
  cena = fase;
  brilhos.length = 0;
  mostraPainel(tit, msg, "Vamos lá!", () => { fase.ativa = true; });
}

function venceu(msg, proxima) {
  cena.ativa = false;
  sons.vitoria();
  explode(L / 2, A / 2, 60);
  const atual = cena;
  setTimeout(() => {
    if (cena !== atual) return;
    mostraPainel("Muito bem, Belinha! 🌟", msg, "Continuar", () => {
      if (proxima === cenaFim) trocaCena(cenaFim);
      else apresenta(proxima);
    });
  }, 900);
}

/* ---------- Fase 1: pegar os presentes ---------- */

const cenaPegar = {
  meta: 10,
  prepara() {
    Object.assign(this, { ativa: false, pontos: 0, itens: [], proximo: 0.3, x: L / 2, alvo: L / 2, susto: 0 });
  },
  toque(x) { this.alvo = limita(x, 45, L - 45); },
  arrasta(x) { this.toque(x); },
  tecla(k) {
    if (k === "ArrowLeft") this.toque(this.x - 60);
    if (k === "ArrowRight") this.toque(this.x + 60);
  },
  desenha(t, dt) {
    ceu(t);
    chao();
    const boca = A - 222;
    this.x += (this.alvo - this.x) * Math.min(1, dt * 12);
    this.susto = Math.max(0, this.susto - dt);

    if (this.ativa) {
      this.proximo -= dt;
      if (this.proximo <= 0) {
        const sorte = Math.random();
        this.itens.push({
          x: sorteia(35, L - 35), y: 60,
          tipo: sorte < 0.17 ? "carvao" : sorte < 0.32 ? "estrela" : "presente",
          v: sorteia(115, 165),
          cor: ["#d62839", "#2a9d8f", "#9b5de5", "#f77f00"][Math.floor(sorteia(0, 4))],
        });
        this.proximo = 0.75;
      }
    }

    const sx = this.x + Math.sin(this.susto * 40) * this.susto * 12;
    belinha(sx, A - 112, 0.92, t);
    // saco de presentes, erguido acima da cabeça
    elipse(sx, boca + 10, 42, 20, "#8a5a2b");
    elipse(sx, boca, 42, 9, "#4e3016");
    caixa(sx - 44, boca - 5, 88, 8, 4, "#ffd60a");

    for (let i = this.itens.length - 1; i >= 0; i--) {
      const it = this.itens[i];
      if (this.ativa) it.y += it.v * dt;
      if (it.tipo === "presente") presente(it.x, it.y, 36, it.cor);
      else if (it.tipo === "estrela") estrela(it.x, it.y, 22, "#ffd60a", t * 2);
      else {
        circulo(it.x, it.y, 17, "#2b2b2b");
        circulo(it.x - 6, it.y - 5, 8, "#444");
        circulo(it.x - 5, it.y, 2.5, "#fff");
        circulo(it.x + 6, it.y, 2.5, "#fff");
      }
      if (this.ativa && Math.abs(it.y - boca) < 22 && Math.abs(it.x - this.x) < 55) {
        this.itens.splice(i, 1);
        if (it.tipo === "carvao") {
          sons.ops();
          this.susto = 0.5;
        } else {
          sons.pegou();
          explode(it.x, boca, 10);
          if (++this.pontos >= this.meta) venceu("Você juntou todos os presentes!", cenaLuzes);
        }
      } else if (it.y > A + 30) {
        this.itens.splice(i, 1);
      }
    }

    placar("Presentes", this.pontos, this.meta);
    if (this.ativa) aviso("Arraste o dedo. Fuja do carvão!", 80);
  },
};

/* ---------- Fase 2: a árvore musical ---------- */

const cenaLuzes = {
  tamanhos: [2, 3, 4],
  prepara() {
    Object.assign(this, { ativa: false, rodada: 0, seq: [], pos: 0, aceso: -1, brilho: 0, vez: "esperando", relogio: 0.6, indice: 0 });
    this.novaSequencia();
  },
  bolas() {
    const base = A - 95;
    return [
      { x: 132, y: base - 205, cor: "#e63946", claro: "#ff8f98", nota: 523 },
      { x: 228, y: base - 205, cor: "#f4a100", claro: "#ffe27a", nota: 659 },
      { x: 98,  y: base - 90,  cor: "#2176ff", claro: "#8fc1ff", nota: 784 },
      { x: 262, y: base - 90,  cor: "#9b30d9", claro: "#e0a3ff", nota: 988 },
    ];
  },
  novaSequencia() {
    const n = this.tamanhos[this.rodada];
    this.seq = [];
    while (this.seq.length < n) {
      const b = Math.floor(sorteia(0, 4));
      if (b !== this.seq[this.seq.length - 1]) this.seq.push(b);
    }
    this.mostra(0.8);
  },
  mostra(espera) {
    Object.assign(this, { vez: "mostrando", indice: 0, pos: 0, relogio: espera });
  },
  acende(i) {
    this.aceso = i;
    this.brilho = 0.45;
    nota(this.bolas()[i].nota, 0.45, 0.2);
  },
  toque(x, y) {
    if (!this.ativa || this.vez !== "jogando") return;
    const i = this.bolas().findIndex((b) => Math.hypot(b.x - x, b.y - y) < 45);
    if (i < 0) return;
    this.acende(i);
    if (i !== this.seq[this.pos]) {
      sons.ops();
      this.mostra(1.2);
      return;
    }
    explode(x, y, 8);
    if (++this.pos < this.seq.length) return;
    this.rodada++;
    if (this.rodada >= this.tamanhos.length) {
      this.vez = "esperando";
      venceu("A árvore está brilhando!", cenaTreno);
    } else {
      sons.vitoria();
      this.novaSequencia();
      this.relogio = 1.4;
    }
  },
  tecla(k) {
    const i = Number(k) - 1;
    if (i >= 0 && i < 4) { const b = this.bolas()[i]; this.toque(b.x, b.y); }
  },
  desenha(t, dt) {
    ceu(t);
    chao();
    const base = A - 95, cx = L / 2;
    this.brilho -= dt;
    if (this.brilho <= 0) this.aceso = -1;

    if (this.ativa && this.vez === "mostrando") {
      this.relogio -= dt;
      if (this.relogio <= 0) {
        if (this.indice < this.seq.length) {
          this.acende(this.seq[this.indice++]);
          this.relogio = 0.75;
        } else {
          this.vez = "jogando";
        }
      }
    }

    // árvore
    caixa(cx - 22, base - 10, 44, 45, 6, "#6f4518");
    poligono([[cx - 175, base], [cx + 175, base], [cx, base - 190]], "#14653a");
    poligono([[cx - 140, base - 105], [cx + 140, base - 105], [cx, base - 285]], "#1a7a46");
    poligono([[cx - 100, base - 200], [cx + 100, base - 200], [cx, base - 345]], "#209152");

    // luzinhas conquistadas a cada rodada
    const fios = [[base - 28, 135], [base - 140, 92], [base - 252, 48]];
    for (let r = 0; r < this.rodada; r++) {
      const [y, meia] = fios[r];
      for (let k = 0; k <= 8; k++) {
        const lx = cx - meia + (meia * 2 * k) / 8;
        const ly = y + Math.sin((k / 8) * Math.PI) * 14;
        circulo(lx, ly, 5, ["#ffd60a", "#ff4d6d", "#4cc9f0"][(k + Math.floor(t * 3)) % 3]);
      }
    }
    estrela(cx, base - 350, 28, this.rodada >= 3 ? "#ffd60a" : "#7d8597", this.rodada >= 3 ? Math.sin(t * 3) * 0.2 : 0);

    this.bolas().forEach((b, i) => {
      const on = this.aceso === i;
      if (on) { ctx.globalAlpha = 0.4; circulo(b.x, b.y, 52, b.claro); ctx.globalAlpha = 1; }
      caixa(b.x - 8, b.y - 40, 16, 10, 3, "#e9d8a6");
      circulo(b.x, b.y, on ? 39 : 34, on ? b.claro : b.cor);
      circulo(b.x - 11, b.y - 12, 7, "rgba(255,255,255,0.65)");
      ctx.fillStyle = on ? "#14204a" : "#fff";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(["♥", "★", "♪", "❄"][i], b.x, b.y + 3);
    });

    belinha(48, A - 78, 0.55, t);
    placar("Árvore musical", this.rodada, 3);
    if (this.ativa && this.vez !== "esperando") {
      aviso(this.vez === "mostrando" ? "Olhe e escute… 👀" : "Sua vez! Toque igual 👆", 82);
    }
  },
};

/* ---------- Fase 3: o trenó voador ---------- */

const cenaTreno = {
  meta: 5,
  VEL: 85,
  GRAVIDADE: 700,
  prepara() {
    Object.assign(this, { ativa: false, pontos: 0, casas: [], pacotes: [], espera: 0 });
    for (let i = 0; i < 3; i++) this.casas.push(this.novaCasa(250 + i * 190));
  },
  novaCasa(x) {
    return { x, h: sorteia(80, 130), cor: ["#e07a5f", "#81b29a", "#f2cc8f", "#a8a4ce"][Math.floor(sorteia(0, 4))], cheia: false };
  },
  alturaTreno(t) { return 170 + Math.sin(t * 2) * 8; },
  boca(c) { return { x: c.x + 24, y: A - 60 - c.h - 52 }; },
  // onde a chaminé estará quando um pacote solto agora chegar nela
  mira(c, t) {
    const b = this.boca(c);
    const queda = Math.sqrt((2 * Math.max(0, b.y - this.alturaTreno(t) - 20)) / this.GRAVIDADE);
    return b.x - this.VEL * queda - 100;
  },
  toque() {
    if (!this.ativa || this.espera > 0) return;
    this.espera = 0.45;
    this.pacotes.push({ x: 100, y: this.alturaTreno(this.t) + 20, v: 0 });
    sons.solta();
  },
  tecla(k) { if (k === " " || k === "Enter") this.toque(); },
  desenha(t, dt) {
    this.t = t;
    ceu(t);
    this.espera -= dt;
    const andar = this.ativa ? this.VEL * dt : 0;

    let pronto = false;
    for (const c of this.casas) {
      c.x -= andar;
      const topo = A - 60 - c.h, b = this.boca(c);
      caixa(b.x - 17, b.y, 34, 60, 3, "#9d3c2e");
      caixa(b.x - 22, b.y - 6, 44, 12, 4, "#fff");
      caixa(c.x - 50, topo, 100, c.h + 20, 4, c.cor);
      poligono([[c.x - 64, topo + 4], [c.x + 64, topo + 4], [c.x, topo - 50]], "#7a2e3a");
      poligono([[c.x - 22, topo - 33], [c.x + 22, topo - 33], [c.x, topo - 50]], "#fff");
      caixa(c.x - 36, topo + 22, 28, 28, 4, c.cheia ? "#ffe66d" : "#35507a");
      caixa(c.x + 8, topo + 22, 28, 28, 4, c.cheia ? "#ffe66d" : "#35507a");
      caixa(c.x - 13, A - 90, 26, 40, 5, "#5c3d2e");
      if (c.cheia) estrela(b.x, b.y - 24, 13, "#ffd60a", t * 3);
      else if (Math.abs(this.mira(c, t)) < 32) {
        pronto = true;
        estrela(b.x, b.y - 26, 17, "#80ed99", t * 4);
      }
    }
    if (this.casas[0].x < -80) {
      this.casas.shift();
      this.casas.push(this.novaCasa(this.casas[this.casas.length - 1].x + 190));
    }
    caixa(0, A - 55, L, 60, 0, "#eaf2ff");

    for (let i = this.pacotes.length - 1; i >= 0; i--) {
      const p = this.pacotes[i];
      const antes = p.y;
      p.v += this.GRAVIDADE * dt;
      p.y += p.v * dt;
      presente(p.x, p.y, 28);
      // ajuda generosa: basta passar perto da chaminé
      const casa = this.casas.find((c) => {
        const b = this.boca(c);
        return !c.cheia && antes <= b.y && p.y >= b.y && Math.abs(p.x - b.x) < 42;
      });
      if (casa) {
        casa.cheia = true;
        this.pacotes.splice(i, 1);
        sons.pegou();
        explode(this.boca(casa).x, this.boca(casa).y, 24);
        if (this.ativa && ++this.pontos >= this.meta) venceu("Todas as crianças ganharam presentes!", cenaFim);
      } else if (p.y > A - 60) {
        explode(p.x, A - 60, 6);
        this.pacotes.splice(i, 1);
      }
    }

    // trenó com a Belinha e a rena
    const y = this.alturaTreno(t);
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, y + 18); ctx.lineTo(205, y + 6); ctx.stroke();
    rena(220, y + 6, 0.95, t);
    belinha(78, y - 20, 0.5, t);
    ctx.fillStyle = "#b5101f";
    ctx.beginPath();
    ctx.moveTo(30, y - 2);
    ctx.quadraticCurveTo(40, y + 40, 85, y + 38);
    ctx.lineTo(128, y + 36);
    ctx.quadraticCurveTo(140, y + 14, 118, y + 6);
    ctx.lineTo(60, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(34, y + 48); ctx.lineTo(132, y + 48);
    ctx.quadraticCurveTo(148, y + 44, 142, y + 30); ctx.stroke();

    placar("Entregas", this.pontos, this.meta);
    if (this.ativa) aviso(pronto ? "AGORA! Toque! ✨" : "Toque quando a estrela verde brilhar", 90);
  },
};

/* ---------- Final ---------- */

const cenaFim = {
  inicia() {
    this.relogio = 0;
    mostraPainel("Feliz Natal, Belinha! 🎄",
      "Você salvou o Natal! O Papai Noel disse que você é uma menina linda, corajosa e muito esperta.",
      "↻ Jogar de novo", () => apresenta(cenaPegar));
  },
  toque(x, y) { explode(x, y, 28); nota(sorteia(500, 1200), 0.2); },
  desenha(t, dt) {
    ceu(t);
    chao();
    this.relogio -= dt;
    if (this.relogio <= 0) {
      explode(sorteia(40, L - 40), sorteia(A * 0.35, A * 0.55), 26);
      this.relogio = 0.7;
    }
    noel(258, A - 252, 1.15);
    belinha(108, A - 222 + Math.sin(t * 4) * 6, 1.1, t);
    presente(190, A - 100, 40, "#9b5de5");
  },
};

INTRO.set(cenaPegar, ["Fase 1: Chuva de presentes 🎁", "Arraste o dedo para a Belinha pegar 10 presentes e estrelas."]);
INTRO.set(cenaLuzes, ["Fase 2: A árvore musical 🎄", "Veja quais bolas acendem e toque nelas na mesma ordem."]);
INTRO.set(cenaTreno, ["Fase 3: O trenó voador 🛷", "Toque na tela para soltar presentes nas chaminés."]);

/* ---------- Controles e laço principal ---------- */

function posicao(e) {
  const r = tela.getBoundingClientRect();
  return [(e.clientX - r.left) / escala, (e.clientY - r.top) / escala];
}
let apertado = false;
tela.addEventListener("pointerdown", (e) => {
  apertado = true;
  iniciaAudio();
  if (painel.hidden && cena.toque) cena.toque(...posicao(e));
  else if (cena === cenaFim) cena.toque(...posicao(e));
});
tela.addEventListener("pointermove", (e) => {
  if (apertado && cena.arrasta) cena.arrasta(...posicao(e));
});
window.addEventListener("pointerup", () => { apertado = false; });
window.addEventListener("pointercancel", () => { apertado = false; });
window.addEventListener("keydown", (e) => { if (painel.hidden && cena.tecla) cena.tecla(e.key); });

// o painel cobre a tela: deixa os toques passarem para o canvas fora do cartão e do botão
painel.style.pointerEvents = "none";
botao.style.pointerEvents = "auto";

let anterior = performance.now();
let tempo = 0;
function laco(agora) {
  const dt = Math.min((agora - anterior) / 1000, 0.05);
  anterior = agora;
  tempo += dt;
  cena.desenha(tempo, dt);
  neve(tempo, dt);
  desenhaBrilhos(dt);
  requestAnimationFrame(laco);
}

ajustaTela();
trocaCena(cenaInicio);
requestAnimationFrame(laco);
