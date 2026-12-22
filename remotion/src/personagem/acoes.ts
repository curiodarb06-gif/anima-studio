// Repertório de ações: cada uma é uma função do tempo (em segundos) que devolve a pose.
// Uso: const q = atuar("comemorar", t); <Boneco {...q.pose} pos={[x + q.dx, q.dy, z]} />
import type { Pose, Pt } from "./Boneco";

export type Quadro = { pose: Pose; dx: number; dy: number; vira?: boolean }; // dx/dy em metros

const suave = (x: number) => x * x * (3 - 2 * x);
type Chave = [number, number]; // [instante, valor]
// Interpola entre chaves com aceleração e freio.
const k = (t: number, ...ch: Chave[]) => {
  if (t <= ch[0][0]) return ch[0][1];
  for (let i = 1; i < ch.length; i++)
    if (t <= ch[i][0]) return ch[i - 1][1] + (ch[i][1] - ch[i - 1][1]) * suave((t - ch[i - 1][0]) / (ch[i][0] - ch[i - 1][0]));
  return ch[ch.length - 1][1];
};
const onda = (t: number, hz: number, amp: number) => Math.sin(t * hz * Math.PI * 2) * amp;
// Mão indo de um ponto a outro.
const vai = (p: number, a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
// Posições de descanso, vistas de frente.
const E: Pt = [262, 635];
const D: Pt = [538, 635];

type F = (t: number) => Omit<Partial<Quadro>, "pose"> & { pose: Pose };

export const ACOES = {
  falar: (t) => {
    const g = k(t % 2, [0, 0], [0.4, 1], [1.2, 0.8], [1.6, 0.1], [2, 0]);
    return { pose: { humor: "feliz", fala: Math.abs(Math.sin(t * 13)) * (Math.sin(t * 3.1) > -0.7 ? 1 : 0), maoD: vai(g, D, [640, 470]), maoE: vai(g * 0.5, E, [190, 520]), giraCabeca: onda(t, 0.7, 0.05) } };
  },
  explicar: (t) => {
    const p = k(t, [0, 0], [0.45, 1]);
    const a = onda(t, 1.3, 34);
    return { pose: { fala: Math.abs(Math.sin(t * 12)), maoE: vai(p, E, [170 - a, 455]), maoD: vai(p, D, [630 + a, 455]), giraCabeca: onda(t, 0.65, 0.07), tronco: onda(t, 0.65, 8) } };
  },
  acenar: (t) => {
    const p = k(t, [0, 0], [0.35, 1], [1.7, 1], [2, 0]);
    const m = vai(p, D, [650 + onda(t, 2.2, 48), 205]);
    return { pose: { humor: "feliz", maoD: m, cotD: vai(p, [520, 540], [622, 390]), giraCabeca: 0.06 * p } };
  },
  apontar: (t) => {
    const p = k(t, [0, 0], [0.18, -0.25], [0.5, 1.08], [0.65, 1]);
    return { pose: { vista: "tq", dedo: true, humor: "serio", maoD: vai(p, D, [735, 395]), tronco: 18 * p } };
  },
  darDeOmbros: (t) => {
    const p = k(t, [0, 0], [0.35, 1], [1.3, 1], [1.7, 0]);
    return { pose: { humor: "neutro", maoE: vai(p, E, [160, 500]), maoD: vai(p, D, [640, 500]), cabeca: [0, 18 * p], giraCabeca: -0.12 * p } };
  },
  concordar: (t) => ({ pose: { humor: "feliz", cabeca: [0, Math.max(0, onda(t, 1.8, 26))] } }),
  negar: (t) => ({ pose: { humor: "serio", cabeca: [onda(t, 1.7, 22), 0], giraCabeca: onda(t, 1.7, 0.08), maoD: [610, 430] } }),
  pensar: (t) => {
    const p = k(t, [0, 0], [0.5, 1]);
    return { pose: { humor: "serio", maoD: vai(p, D, [450, 385 + onda(t, 1.5, 8)]), cotD: vai(p, [520, 540], [590, 525]), maoE: vai(p, E, [430, 560]), giraCabeca: 0.14 * p } };
  },
  comemorar: (t) => {
    const abaixa = k(t, [0, 0], [0.3, 80], [0.45, 0], [1.05, 0], [1.2, 65], [1.45, 0]);
    const p = k(t, [0.2, 0], [0.5, 1], [1.6, 1], [2, 0.7]);
    const dy = t > 0.4 && t < 1.1 ? Math.sin(((t - 0.4) / 0.7) * Math.PI) * 0.45 : 0;
    return { dy, pose: { humor: "rindo", agacha: abaixa, maoE: vai(p, E, [140, 190]), maoD: vai(p, D, [660, 190]), cotE: vai(p, [280, 540], [170, 360]), cotD: vai(p, [520, 540], [630, 360]) } };
  },
  pular: (t) => {
    const ciclo = t % 1;
    const dy = ciclo > 0.3 && ciclo < 0.85 ? Math.sin(((ciclo - 0.3) / 0.55) * Math.PI) * 0.4 : 0;
    const p = k(ciclo, [0.2, 0], [0.45, 1], [0.8, 0.3]);
    return { dy, pose: { humor: "feliz", agacha: k(ciclo, [0, 0], [0.25, 75], [0.35, 0], [0.85, 0], [0.92, 55], [1, 0]), maoE: vai(p, E, [170, 360]), maoD: vai(p, D, [630, 360]) } };
  },
  susto: (t) => {
    const p = k(t, [0.35, 0], [0.47, 1.15], [0.6, 1], [1.7, 1], [2, 0.5]);
    const dy = t > 0.4 && t < 0.75 ? Math.sin(((t - 0.4) / 0.35) * Math.PI) * 0.18 : 0;
    return { dy, dx: -0.18 * Math.min(p, 1), pose: { humor: t < 0.4 ? "neutro" : "assustado", maoE: vai(p, E, [210, 400]), maoD: vai(p, D, [590, 400]), tronco: -28 * p, cabeca: [onda(t, 9, t > 0.5 && t < 1.2 ? 7 : 0), -14 * p] } };
  },
  rir: (t) => {
    const p = k(t, [0, 0], [0.3, 1]);
    return { pose: { humor: "rindo", agacha: Math.abs(onda(t, 2.6, 16)) * p, cabeca: [0, -Math.abs(onda(t, 2.6, 18)) * p], giraCabeca: -0.12 * p, maoE: vai(p, E, [360, 590]), maoD: vai(p, D, [440, 575]) } };
  },
  chorar: (t) => {
    const p = k(t, [0, 0], [0.55, 1]);
    const s = Math.abs(onda(t, 1.6, 10));
    return { pose: { humor: "triste", pisca: p > 0.6, maoE: vai(p, E, [335, 290 + s]), maoD: vai(p, D, [465, 290 + s]), cotE: vai(p, [280, 540], [250, 500]), cotD: vai(p, [520, 540], [550, 500]), cabeca: [0, 30 * p + s], agacha: s } };
  },
  bravo: (t) => {
    const p = k(t, [0, 0], [0.25, 1]);
    const bate = Math.abs(onda(t, 2, 1));
    return { dy: bate * 0.03, pose: { humor: "bravo", maoE: vai(p, E, [190, 560 - bate * 60]), maoD: vai(p, D, [610, 560 - bate * 60]), tronco: onda(t, 8, 5), cabeca: [onda(t, 11, 5), 8] } };
  },
  vergonha: (t) => {
    const p = k(t, [0, 0], [0.6, 1]);
    return { pose: { humor: "triste", maoD: vai(p, D, [545 + onda(t, 2.5, 14), 215]), cotD: vai(p, [520, 540], [660, 390]), maoE: vai(p, E, [350, 640]), cabeca: [-14 * p, 22 * p], giraCabeca: -0.16 * p } };
  },
  cansado: (t) => {
    const p = k(t, [0, 0], [0.7, 1], [1.5, 1], [2.1, 0]);
    return { pose: { humor: p > 0.3 ? "dormindo" : "sono", fala: p > 0.4 ? p : 0, maoE: vai(p, E, [130, 250]), maoD: vai(p, D, [670, 250]), tronco: -12 * p, giraCabeca: -0.1 * p } };
  },
  comer: (t) => {
    const p = k(t % 1.4, [0, 0], [0.45, 1], [0.8, 1], [1.2, 0]);
    return { pose: { objeto: "bolo", humor: p > 0.9 ? "rindo" : "feliz", fala: p < 0.4 ? Math.abs(Math.sin(t * 14)) * 0.5 : 0, maoD: vai(p, [580, 590], [455, 390]), cotD: vai(p, [560, 580], [610, 520]) } };
  },
  beber: (t) => {
    const p = k(t % 2, [0, 0], [0.55, 1], [1.3, 1], [1.8, 0]);
    return { pose: { objeto: "xicara", humor: p > 0.9 ? "dormindo" : "neutro", maoD: vai(p, [580, 590], [430, 420]), cotD: vai(p, [560, 580], [610, 530]), giraCabeca: -0.09 * p, cabeca: [0, -8 * p] } };
  },
  celular: (t) => ({ pose: { objeto: "celular", humor: t > 1.4 ? "surpreso" : "neutro", maoD: [505, 545 + onda(t, 3, 5)], cotD: [590, 565], maoE: [440, 560 + onda(t, 4, 9)], cabeca: [0, 16], giraCabeca: 0.05 } }),
  ler: (t) => ({ pose: { objeto: "livro", humor: "neutro", maoD: [455, 545], cotD: [590, 560], maoE: [305, 540], cabeca: [onda(t, 0.5, 10), 18] } }),
  presente: (t) => {
    const p = k(t, [0, 0], [0.55, 1]);
    const fim = t > 1.2;
    return { dy: fim ? Math.abs(onda(t, 2, 0.05)) : 0, pose: { objeto: "presente", humor: fim ? "rindo" : "surpreso", maoD: vai(p, D, [480, 540]), cotD: [580, 560], maoE: vai(p, E, [330, 570]), tronco: fim ? onda(t, 1.5, 12) : 0 } };
  },
  pegarNoChao: (t) => {
    const p = k(t, [0, 0], [0.6, 1], [1.1, 1], [1.8, 0]);
    return { pose: { vista: "tq", agacha: 130 * p, tronco: 55 * p, maoD: vai(p, D, [640, 830]), cabeca: [15 * p, 25 * p], humor: t > 1.3 ? "feliz" : "neutro" } };
  },
  andar: (t) => ({ dx: -0.6 + t * 0.55, pose: { vista: "perfil", passo: t * 7, humor: "feliz" } }),
  correr: (t) => ({ dx: -1.2 + t * 1.2, pose: { vista: "perfil", passo: t * 11, corre: true, humor: "assustado" } }),
  sentar: (t) => {
    const p = k(t, [0.3, 0], [0.9, 1]);
    return { pose: { vista: "tq", sentado: t > 0.6, agacha: t > 0.6 ? 0 : 90 * p, tronco: 30 * k(t, [0.3, 0], [0.6, 1], [1.2, 0]) } };
  },
  // --- segundo lote ---
  ideia: (t) => {
    const p = k(t, [0.5, 0], [0.7, 1]);
    return { dy: t > 0.6 && t < 0.95 ? Math.sin(((t - 0.6) / 0.35) * Math.PI) * 0.1 : 0, pose: { humor: t < 0.6 ? "serio" : "feliz", maoD: vai(p, [450, 385], [630, 190]), cotD: vai(p, [590, 525], [640, 370]), cabeca: [0, -10 * p] } };
  },
  baterPalmas: (t) => {
    const a = Math.abs(onda(t, 1.6, 1));
    return { pose: { humor: "rindo", maoE: [378 - a * 80, 470], maoD: [422 + a * 80, 470], cabeca: [0, a * 8] } };
  },
  dancar: (t) => {
    const s = onda(t, 1.2, 1);
    return { dx: s * 0.12, pose: { humor: "feliz", agacha: Math.abs(onda(t, 2.4, 40)), maoE: [200 + s * 60, 380 - s * 170], maoD: [600 + s * 60, 380 + s * 170], giraCabeca: s * 0.14, tronco: s * 24 } };
  },
  medo: (t) => {
    const p = k(t, [0, 0], [0.4, 1]);
    const tre = onda(t, 6, 5) * p;
    return { dx: -0.1 * p, pose: { humor: "assustado", maoE: vai(p, E, [350 + tre, 430]), maoD: vai(p, D, [450 + tre, 430]), agacha: 55 * p, tronco: -20 * p + tre, cabeca: [tre, 14 * p] } };
  },
  frio: (t) => {
    const tre = onda(t, 7, 6);
    return { pose: { humor: "triste", maoE: [500 + tre, 500], maoD: [300 - tre, 525], cotE: [330, 560], cotD: [470, 585], agacha: 30, cabeca: [tre, 20] } };
  },
  calor: (t) => ({ pose: { humor: "sono", maoD: [540 + onda(t, 2.6, 60), 330], cotD: [650, 440], maoE: [230, 640], giraCabeca: -0.1, fala: 0.25 + onda(t, 1.4, 0.15) } }),
  pedirSilencio: (t) => {
    const p = k(t, [0.1, 0], [0.55, 1]);
    return { pose: { dedo: true, humor: "serio", maoD: vai(p, D, [410, 335]), cotD: vai(p, [520, 540], [580, 500]), tronco: 10 * p, giraCabeca: onda(t, 0.6, 0.06) } };
  },
  facepalm: (t) => {
    const p = k(t, [0.2, 0], [0.55, 1]);
    return { pose: { humor: "triste", pisca: p > 0.5, maoD: vai(p, D, [430, 240]), cotD: vai(p, [520, 540], [620, 430]), cabeca: [onda(t, 0.8, 10) * p, 30 * p], agacha: 18 * p } };
  },
  olharRelogio: (t) => {
    const p = k(t, [0.1, 0], [0.5, 1]);
    return { pose: { humor: t > 1.1 ? "assustado" : "neutro", maoE: vai(p, E, [440, 500]), cotE: vai(p, [280, 540], [240, 540]), maoD: vai(p * k(t, [1.2, 0], [1.5, 1]), D, [640, 440]), cabeca: [0, 24 * p], giraCabeca: -0.12 * p } };
  },
  chamar: (t) => {
    const a = onda(t, 1.8, 1);
    return { pose: { humor: "feliz", maoD: [620 - a * 90, 330 + Math.abs(a) * 50], cotD: [640, 470], fala: Math.abs(Math.sin(t * 8)) * 0.8, tronco: a * 10 } };
  },
  espiar: (t) => {
    const s = onda(t, 0.55, 1);
    return { pose: { humor: "serio", maoD: [455 + s * 45, 150], cotD: [650, 300], tronco: s * 45, cabeca: [s * 20, 6], giraCabeca: s * 0.08 } };
  },
  dorDeCabeca: (t) => {
    const s = onda(t, 1.3, 1);
    return { pose: { humor: "triste", pisca: s > 0.4, maoE: [262, 215 + s * 14], maoD: [538, 215 - s * 14], cotE: [150, 420], cotD: [650, 420], giraCabeca: s * 0.1, cabeca: [s * 8, 18] } };
  },
  suspirar: (t) => {
    const sobe = k(t, [0, 0], [0.8, 1], [1.5, -0.6], [2.2, -0.3]);
    return { pose: { humor: t > 1 ? "triste" : "neutro", pisca: t > 0.9 && t < 1.5, maoE: [262, 635 - sobe * 45], maoD: [538, 635 - sobe * 45], cabeca: [0, -sobe * 26], fala: t > 0.8 && t < 1.5 ? 0.4 : 0 } };
  },
  pedir: (t) => {
    const p = k(t, [0, 0], [0.5, 1]);
    return { pose: { humor: "triste", maoE: vai(p, E, [372, 460 + onda(t, 2, 16)]), maoD: vai(p, D, [428, 460 + onda(t, 2, 16)]), agacha: 70 * p, cabeca: [0, -8], giraCabeca: onda(t, 0.8, 0.07) } };
  },
  forca: (t) => {
    const p = k(t, [0.1, 0], [0.5, 1.15], [0.7, 1]);
    return { pose: { humor: "bravo", maoE: vai(p, E, [190, 300 + onda(t, 8, 5)]), maoD: vai(p, D, [610, 300 - onda(t, 8, 5)]), cotE: vai(p, [280, 540], [130, 440]), cotD: vai(p, [520, 540], [670, 440]), agacha: 30 * p } };
  },
  empurrar: (t) => {
    const p = k(t % 1.6, [0, 0], [0.5, -0.3], [0.8, 1.1], [1.1, 1], [1.6, 0]);
    return { dx: p * 0.12, pose: { vista: "tq", humor: "bravo", maoD: [600 + p * 130, 480], maoE: [520 + p * 130, 510], tronco: 45 * p, agacha: 35 } };
  },
  puxar: (t) => {
    const s = Math.abs(onda(t, 0.9, 1));
    return { dx: -s * 0.15, pose: { vista: "tq", humor: "bravo", maoD: [690 - s * 130, 500], maoE: [630 - s * 130, 530], tronco: -20 - s * 40, agacha: 45, cabeca: [0, 8] } };
  },
  escrever: (t) => ({ pose: { objeto: "livro", humor: "serio", maoD: [455, 545], cotD: [590, 560], maoE: [350 + onda(t, 3, 16), 500 + onda(t, 5, 8)], cabeca: [0, 22] } }),
  cozinhar: (t) => ({ pose: { humor: "feliz", maoD: [520 + Math.cos(t * 7) * 55, 560 + Math.sin(t * 7) * 22], maoE: [300, 580], cabeca: [Math.cos(t * 7) * 6, 16], tronco: Math.sin(t * 7) * 6 } }),
  cumprimentar: (t) => {
    const p = k(t, [0.1, 0], [0.5, 1]);
    return { pose: { vista: "tq", humor: "feliz", maoD: vai(p, [560, 635], [720, 520 + onda(t, 3, t > 0.6 ? 34 : 0)]), tronco: 22 * p, cabeca: [0, onda(t, 1.5, 6)] } };
  },
  reverencia: (t) => {
    const p = k(t, [0.2, 0], [0.8, 1], [1.4, 1], [2, 0]);
    return { pose: { vista: "tq", humor: "feliz", pisca: p > 0.6, tronco: 85 * p, agacha: 30 * p, cabeca: [30 * p, 65 * p], maoD: vai(p, [560, 635], [470, 560]) } };
  },
  procurar: (t) => {
    const s = k(t % 2.2, [0, -1], [0.4, -1], [0.8, 1], [1.5, 1], [2.2, -1]);
    return { pose: { humor: "surpreso", cabeca: [s * 26, 0], giraCabeca: s * 0.1, tronco: s * 30, maoE: [250 + s * 30, 560], maoD: [550 + s * 30, 560] } };
  },
  // --- terceiro lote: movimentos vistos nas referências ---
  virar: (t) => {
    const vista = t < 0.7 ? "costas" : t < 0.8 ? "perfil" : t < 0.9 ? "tq" : "frente";
    const olha = k(t, [0.9, 1], [1.4, 0]);
    return { dy: t > 0.65 && t < 0.95 ? Math.sin(((t - 0.65) / 0.3) * Math.PI) * 0.05 : 0, pose: { vista, humor: t > 1.1 ? "surpreso" : "neutro", agacha: k(t, [0.5, 0], [0.7, 30], [1, 0]), giraCabeca: 0.1 * olha } };
  },
  bracosCruzados: (t) => {
    const p = k(t, [0.2, 0], [0.65, 1]);
    return { pose: { humor: "serio", maoE: vai(p, E, [505, 505]), maoD: vai(p, D, [300, 535]), cotE: vai(p, [280, 540], [300, 570]), cotD: vai(p, [520, 540], [500, 590]), giraCabeca: onda(t, 0.45, 0.05), cabeca: [0, -6 * p] } };
  },
  maosNaCintura: (t) => {
    const p = k(t, [0.1, 0], [0.5, 1]);
    return { pose: { humor: "serio", maoE: vai(p, E, [318, 628]), maoD: vai(p, D, [482, 628]), cotE: vai(p, [280, 540], [165, 535]), cotD: vai(p, [520, 540], [635, 535]), tronco: onda(t, 0.5, 8), giraCabeca: onda(t, 0.5, 0.06) } };
  },
  dedoLevantado: (t) => {
    const p = k(t, [0.1, 0], [0.45, 1]);
    const marca = Math.max(0, onda(t, 1.4, 1));
    return { pose: { dedo: true, humor: "serio", maoD: vai(p, D, [610, 380 + marca * 45]), cotD: vai(p, [520, 540], [640, 530]), maoE: [300, 620], fala: Math.abs(Math.sin(t * 11)) * 0.8, cabeca: [0, marca * 14] } };
  },
  torcerAsMaos: (t) => {
    const a = onda(t, 2.2, 14);
    return { pose: { humor: "triste", maoE: [382 + a, 575 - a / 2], maoD: [418 + a, 575 + a / 2], cotE: [270, 560], cotD: [530, 560], cabeca: [onda(t, 0.6, 10), 16], agacha: 14 } };
  },
  debrucar: (t) => {
    const p = k(t, [0.2, 0], [0.9, 1]);
    return { pose: { vista: "tq", humor: p > 0.8 ? "feliz" : "neutro", tronco: 90 * p, agacha: 45 * p, cabeca: [34 * p, 60 * p], maoD: vai(p, [560, 635], [690, 640 + onda(t, 1.2, 14)]), maoE: vai(p, [470, 635], [600, 665]) } };
  },
  mexerEmAlgo: (t) => ({ pose: { humor: "serio", agacha: 120, maoE: [340 + onda(t, 2.3, 22), 760 + onda(t, 3.1, 14)], maoD: [460 - onda(t, 1.9, 22), 760 - onda(t, 2.7, 14)], cabeca: [onda(t, 0.7, 12), 34] } }),
  embalar: (t) => {
    const s = onda(t, 0.7, 1);
    return { pose: { humor: "feliz", maoE: [455 + s * 28, 545], maoD: [345 + s * 28, 580], cotE: [235, 580], cotD: [565, 590], giraCabeca: 0.1 + s * 0.08, cabeca: [s * 12, 16], tronco: s * 14 } };
  },
  apresentar: (t) => {
    const p = k(t, [0.1, 0], [0.55, 1.1], [0.75, 1]);
    return { pose: { humor: "feliz", fala: Math.abs(Math.sin(t * 10)) * 0.7, maoD: vai(p, D, [705, 440 + onda(t, 0.9, 16)]), cotD: vai(p, [520, 540], [600, 535]), maoE: vai(p, E, [350, 500]), tronco: 16 * p, giraCabeca: 0.09 * p } };
  },
  darUmPassoAtras: (t) => {
    const p = k(t, [0.5, 0], [1, 1]);
    return { dx: -0.28 * p, dy: t > 0.5 && t < 1 ? Math.sin(((t - 0.5) / 0.5) * Math.PI) * 0.06 : 0, pose: { humor: p > 0.3 ? "triste" : "neutro", tronco: -26 * p, maoE: vai(p, E, [330, 520]), maoD: vai(p, D, [470, 520]) } };
  },
} satisfies Record<string, F>;

export type Acao = keyof typeof ACOES;

// ---- suavidade: as mãos, o tronco e a cabeça seguem o alvo como uma mola ----
// Dá aceleração, um leve passar do ponto e a transição entre uma ação e outra.
const bruto = (nome: Acao, t: number): Quadro => {
  const q = (ACOES[nome] as F)(t);
  const pose: Pose = { vista: "frente", ...q.pose };
  if (pose.vista === "frente" && pose.passo === undefined) {
    pose.maoE ??= E;
    pose.maoD ??= D;
    const cot = (lado: -1 | 1, m: Pt): Pt => [(400 + lado * 72 + m[0]) / 2 + lado * 48, (440 + m[1]) / 2 + 48];
    pose.cotE ??= cot(-1, pose.maoE);
    pose.cotD ??= cot(1, pose.maoD);
  }
  return { dx: 0, dy: 0, ...q, pose };
};

const mola = (alvo: (tau: number) => number | undefined, t: number, w: number, z: number) => {
  const inicio = Math.max(0, t - 0.9);
  let x = alvo(inicio);
  if (x === undefined) return undefined;
  let v = 0;
  const dt = 1 / 60;
  for (let tau = inicio + dt; tau <= t + 1e-6; tau += dt) {
    v += (w * w * ((alvo(tau) ?? x) - x) - 2 * z * w * v) * dt;
    x += v * dt;
  }
  return x;
};

const suavizar = (alvo: (tau: number) => Quadro, t: number): Quadro => {
  const memo = new Map<number, Quadro>();
  const em = (tau: number) => {
    const c = Math.round(tau * 600);
    let q = memo.get(c);
    if (!q) memo.set(c, (q = alvo(tau)));
    return q;
  };
  const agora = em(t);
  const pose: Pose = { ...agora.pose };
  const num = (ler: (p: Pose) => number | undefined, w: number, z: number) => mola((tau) => ler(em(tau).pose), t, w, z) ?? ler(agora.pose) ?? 0;
  (["maoE", "maoD", "cotE", "cotD"] as const).forEach((c) => {
    if (!agora.pose[c]) return;
    const w = c.startsWith("mao") ? 24 : 21; // o cotovelo chega um pouco depois da mão
    pose[c] = [num((p) => p[c]?.[0], w, 0.68), num((p) => p[c]?.[1], w, 0.68)];
  });
  pose.tronco = num((p) => p.tronco ?? 0, 16, 0.75);
  pose.agacha = Math.max(0, num((p) => p.agacha ?? 0, 22, 0.8));
  pose.cabeca = [num((p) => p.cabeca?.[0] ?? 0, 15, 0.6), num((p) => p.cabeca?.[1] ?? 0, 15, 0.6)];
  pose.giraCabeca = num((p) => p.giraCabeca ?? 0, 13, 0.6);
  // todo personagem pisca e respira
  pose.pisca = pose.pisca || (t + 0.6) % 2.7 < 0.13;
  if (pose.passo === undefined) pose.respira = Math.round(Math.sin(t * 2.6) * 4);
  return { ...agora, pose };
};

export const atuar = (nome: Acao, t: number): Quadro => suavizar((tau) => bruto(nome, tau), t);

// Várias ações em sequência, com a passagem de uma para a outra suavizada.
export const sequencia = (lista: [Acao, number][], t: number): Quadro & { nome: Acao } => {
  const em = (tau: number) => {
    let ini = 0;
    let i = 0;
    while (i < lista.length - 1 && tau >= ini + lista[i][1]) ini += lista[i++][1];
    return { nome: lista[i][0], q: bruto(lista[i][0], tau - ini) };
  };
  return { ...suavizar((tau) => em(tau).q, t), nome: em(t).nome };
};
