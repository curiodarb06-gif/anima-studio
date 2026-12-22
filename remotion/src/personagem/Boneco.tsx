import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Personagem 2D paramétrico: cada ângulo é desenhado de verdade (frente, 3/4,
// perfil e costas), com expressões e poses, num plano dentro da cena 3D.

const W = 800;
const H = 940;
const PES = 900;
const PX_M = 500; // pixels por metro
const TRACO = "#2a1038";

export type Vista = "frente" | "tq" | "perfil" | "costas";
export type Humor = "neutro" | "surpreso" | "assustado" | "feliz" | "sono" | "dormindo" | "serio" | "rindo" | "triste" | "bravo";
export type Pt = [number, number];

export type Aparencia = {
  blusa: string;
  blusaSombra: string;
  calca: string;
  sapato: string;
  pele: string;
  cabelo?: string;
  bigode?: boolean;
  casaco?: boolean; // casaco longo com gola
  capuz?: boolean;
};

export const LUCAS: Aparencia = {
  blusa: "#ff8400", blusaSombra: "#d96400", calca: "#3d4458", sapato: "#ffffff", pele: "#fbf8ff", capuz: true,
};
export const PAI: Aparencia = {
  blusa: "#3f8f6b", blusaSombra: "#2f7153", calca: "#5a4a3c", sapato: "#6b4226", pele: "#f7efe8", cabelo: "#4a3326", bigode: true,
};
export const HOMEM: Aparencia = {
  blusa: "#1d1c24", blusaSombra: "#121118", calca: "#15141b", sapato: "#08080b", pele: "#e9e4ee", cabelo: "#17131c", casaco: true,
};

export type Pose = {
  vista?: Vista;
  humor?: Humor;
  passo?: number; // fase do passo em radianos; indefinido = parado
  corre?: boolean;
  sentado?: boolean;
  maoE?: Pt; // posição das mãos no desenho (o personagem olha para a direita)
  maoD?: Pt;
  respira?: number;
  objeto?: "xicara" | "bolo" | "celular" | "livro" | "presente";
  // atuação: deslocamentos em pixels do desenho
  cotE?: Pt; // cotovelos (quando não vêm, são calculados)
  cotD?: Pt;
  tronco?: number; // inclina o tronco (+ para a frente)
  agacha?: number; // dobra os joelhos
  cabeca?: Pt; // move a cabeça
  giraCabeca?: number; // radianos
  fala?: number; // abertura da boca, 0 a 1
  pisca?: boolean;
  dedo?: boolean; // mão direita com o indicador esticado
};

const tubo = (c: CanvasRenderingContext2D, pts: Pt[], cor: string, w: number) => {
  const p = new Path2D();
  p.moveTo(...pts[0]);
  if (pts.length === 3) p.quadraticCurveTo(...pts[1], ...pts[2]);
  else p.lineTo(...pts[1]);
  c.lineWidth = w + 22;
  c.strokeStyle = TRACO;
  c.stroke(p);
  c.lineWidth = w;
  c.strokeStyle = cor;
  c.stroke(p);
  c.save();
  c.translate(-w * 0.2, w * 0.08);
  c.lineWidth = w * 0.34;
  c.strokeStyle = "rgba(45,10,80,0.2)";
  c.stroke(p);
  c.restore();
};

const forma = (c: CanvasRenderingContext2D, d: string, cor: string) => {
  const p = new Path2D(d);
  c.fillStyle = cor;
  c.fill(p);
  c.lineWidth = 11;
  c.strokeStyle = TRACO;
  c.stroke(p);
};

const bola = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, cor: string, borda = 11) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = cor;
  c.fill();
  if (borda) {
    c.lineWidth = borda;
    c.strokeStyle = TRACO;
    c.stroke();
  }
};

const risco = (c: CanvasRenderingContext2D, d: string, w = 12, cor = TRACO) => {
  c.lineWidth = w;
  c.strokeStyle = cor;
  c.stroke(new Path2D(d));
};

// Mão de desenho: palma, três dedos e polegar, com um contorno só.
// "giro" é a direção do antebraço (0 = dedos para baixo); "lado" diz para onde fica o polegar.
const desenharMao = (c: CanvasRenderingContext2D, x: number, y: number, giro: number, lado: -1 | 1, cor: string, tipo: "aberta" | "fechada" | "dedo") => {
  c.save();
  c.translate(x, y);
  c.rotate(giro);
  const gomo = (x1: number, y1: number, x2: number, y2: number, w: number) => ({ x1, y1, x2, y2, w });
  const longo = tipo === "fechada" ? 26 : 46;
  const gomos = [
    gomo(-lado * 16, 2, -lado * 40, tipo === "fechada" ? 16 : 24, 20), // polegar
    gomo(-18, 14, tipo === "aberta" ? -23 : -18, tipo === "dedo" ? 26 : longo - 2, 19),
    gomo(0, 16, 0, tipo === "dedo" ? 74 : longo + 4, 19),
    gomo(18, 14, tipo === "aberta" ? 23 : 18, tipo === "dedo" ? 26 : longo - 4, 19),
  ];
  const palma = (extra: number) => {
    c.beginPath();
    c.ellipse(0, 6, 29 + extra, 25 + extra, 0, 0, Math.PI * 2);
  };
  const linha = (g: (typeof gomos)[number], w: number, estilo: string) => {
    c.beginPath();
    c.moveTo(g.x1, g.y1);
    c.lineTo(g.x2, g.y2);
    c.lineWidth = w;
    c.strokeStyle = estilo;
    c.stroke();
  };
  gomos.forEach((g) => linha(g, g.w + 18, TRACO));
  palma(9);
  c.fillStyle = TRACO;
  c.fill();
  gomos.forEach((g) => linha(g, g.w, cor));
  palma(0);
  c.fillStyle = cor;
  c.fill();
  // riscos que separam os dedos
  if (tipo !== "dedo") {
    risco(c, `M -9 ${longo - 20} L -10 ${longo + 2}`, 6);
    risco(c, `M 9 ${longo - 20} L 10 ${longo + 2}`, 6);
  }
  c.restore();
};

const rosto = (c: CanvasRenderingContext2D, vista: Vista, humor: Humor, hy: number, fala = 0, pisca = false) => {
  if (vista === "costas") return;
  const olhos: number[] = vista === "frente" ? [345, 455] : vista === "tq" ? [432, 522] : [458, 535];
  const boca = vista === "frente" ? 400 : vista === "tq" ? 482 : 505;
  const largura = (i: number) => (vista === "perfil" && i === 1 ? 0.62 : 1);
  const grande = humor === "surpreso" || humor === "assustado";
  olhos.forEach((x, i) => {
    const y = hy + 12;
    if (humor === "dormindo" || (pisca && humor !== "rindo")) return risco(c, `M ${x - 24} ${y} q 24 20 48 0`, 11);
    if (humor === "rindo") return risco(c, `M ${x - 24} ${y + 8} q 24 -28 48 0`, 12);
    if (grande) {
      bola(c, x, y, 30 * largura(i), 36, "#ffffff", 9);
      bola(c, x + 3, y + 2, 11 * largura(i), 14, TRACO, 0);
    } else {
      bola(c, x, y, 18 * largura(i), humor === "sono" ? 14 : 27, TRACO, 0);
      if (humor === "sono") risco(c, `M ${x - 26} ${y - 14} L ${x + 26} ${y - 12}`, 10);
    }
    const lado = i === 0 ? -1 : 1;
    const incl = humor === "assustado" || humor === "triste" ? -lado * 16 : humor === "serio" ? lado * 16 : humor === "bravo" ? lado * 24 : 0;
    const sobe = grande ? 62 : 46;
    risco(c, `M ${x - 28} ${y - sobe + incl} Q ${x} ${y - sobe - 10} ${x + 28} ${y - sobe - incl}`, 12);
  });
  const by = hy + 92;
  if (fala > 0.12) bola(c, boca, by, 16 + fala * 8, 5 + fala * 21, "#5a1a35", 9);
  else if (humor === "rindo") forma(c, `M ${boca - 46} ${by - 18} q 46 92 92 0 Z`, "#8a2a45");
  else if (humor === "triste" || humor === "bravo") risco(c, `M ${boca - 30} ${by + 14} q 30 -30 60 0`, 12);
  else if (humor === "surpreso") bola(c, boca, by, 18, 24, "#5a1a35", 9);
  else if (humor === "assustado") forma(c, `M ${boca - 34} ${by + 14} q 34 -48 68 0 q -34 12 -68 0 Z`, "#5a1a35");
  else if (humor === "feliz") forma(c, `M ${boca - 38} ${by - 12} q 38 60 76 0 Z`, "#8a2a45");
  else if (humor === "sono") bola(c, boca, by, 12, 10, "#5a1a35", 8);
  else if (humor === "serio") risco(c, `M ${boca - 28} ${by + 8} q 28 -14 56 0`, 12);
  else risco(c, `M ${boca - 28} ${by} L ${boca + 28} ${by - 2}`, 12);
};

const desenhar = (c: CanvasRenderingContext2D, a: Aparencia, pose: Pose) => {
  const { vista = "frente", humor = "neutro", passo, corre, sentado, respira = 0, objeto, tronco = 0, agacha = 0, cabeca = [0, 0], giraCabeca = 0 } = pose;
  c.clearRect(0, 0, W, H);
  c.lineJoin = c.lineCap = "round";
  const lateral = vista === "perfil" || vista === "tq";
  const andando = passo !== undefined;
  const amp = corre ? 1.7 : 1;
  const quica = andando ? Math.abs(Math.sin(passo)) * (corre ? 34 : 12) : respira;
  const baixa = sentado ? 90 : agacha;
  const inclina = (corre && lateral ? 55 : 0) + tronco;
  const ombroY = 440 - quica + baixa;
  const quadrilY = 660 - quica * 0.6 + baixa;
  const meia = vista === "perfil" ? 22 : vista === "tq" ? 52 : 72;

  // Pernas
  const perna = (lado: -1 | 1, cor: string) => {
    const qx = 400 + lado * (lateral ? meia * 0.5 : 48);
    let px = 400 + lado * (lateral ? meia : 62);
    let py = PES - 30;
    let joelho: Pt = [(qx + px) / 2, (quadrilY + py) / 2];
    if (andando) {
      const f = passo + (lado > 0 ? Math.PI : 0);
      if (lateral) {
        px = 400 + Math.sin(f) * 105 * amp;
        py -= Math.max(0, Math.cos(f)) * 55 * amp;
        joelho = [(qx + px) / 2 + 30 + Math.max(0, Math.cos(f)) * 45, (quadrilY + py) / 2];
      } else py -= Math.max(0, Math.sin(f)) * 45 * amp;
    }
    if (!andando && !sentado && agacha > 0) joelho = [joelho[0] + (lateral ? agacha * 0.8 : lado * agacha * 0.6), joelho[1]];
    if (sentado) {
      joelho = [qx + (lateral ? 140 : lado * 22), quadrilY + (lateral ? 0 : 40)];
      px = joelho[0] + (lateral ? 10 : 0);
    }
    tubo(c, [[qx + inclina * 0.3, quadrilY - 10], joelho, [px, py]], cor, 62);
    const dx = lateral ? 26 : lado * 10;
    bola(c, px + dx, py + 24, lateral ? 58 : 46, 30, a.sapato);
  };
  perna(-1, a.calca);
  perna(1, a.calca);

  // Braços
  const balanco = andando ? Math.sin(passo) * 90 * amp : 0;
  const braco = (lado: -1 | 1, mao: Pt | undefined, cor: string) => {
    const ox = 400 + inclina + lado * meia;
    const padrao: Pt = lateral
      ? [ox + lado * 14 - lado * balanco, ombroY + 190 - (corre ? 80 : 0)]
      : [ox + lado * 66, ombroY + 195 - (andando ? Math.max(0, lado * Math.sin(passo)) * 60 : 0)];
    const m = mao ?? padrao;
    const cot: Pt = (lado < 0 ? pose.cotE : pose.cotD) ?? [(ox + m[0]) / 2 + lado * (lateral ? -30 : 48), (ombroY + m[1]) / 2 + 48];
    tubo(c, [[ox, ombroY + 14], cot, m], cor, 56);
    const giro = Math.atan2(m[1] - cot[1], m[0] - cot[0]) - Math.PI / 2;
    const segura = lado > 0 && objeto !== undefined;
    const dir = giro + Math.PI / 2;
    const [ux, uy] = [Math.cos(dir), Math.sin(dir)];
    tubo(c, [[m[0] - ux * 46, m[1] - uy * 46], [m[0] - ux * 24, m[1] - uy * 24]], cor, 62);
    desenharMao(c, m[0], m[1], giro, lado, a.pele, segura ? "fechada" : lado > 0 && pose.dedo ? "dedo" : "aberta");
    return m;
  };
  const atras = lateral ? braco(-1, pose.maoE, a.blusaSombra) : null;

  // Capuz e tronco
  const ox = 400 + inclina;
  const l = meia + 34;
  const barra = a.casaco ? quadrilY + 120 : quadrilY + 22;
  if (a.capuz && lateral)
    forma(c, `M ${ox - l} ${ombroY - 8} q -46 -56 30 -76 L ${ox + 40} ${ombroY - 70} q 30 30 0 70 Z`, a.blusaSombra);
  forma(
    c,
    `M ${ox - l + 12} ${ombroY - 34} Q ${ox} ${ombroY - 62} ${ox + l - 12} ${ombroY - 34} Q ${ox + l + 16} ${ombroY + 80} ${400 + l + (a.casaco ? 30 : 4)} ${barra} Q 400 ${barra + 24} ${400 - l - (a.casaco ? 30 : 4)} ${barra} Q ${ox - l - 16} ${ombroY + 80} ${ox - l + 12} ${ombroY - 34} Z`,
    a.blusa,
  );
  // sombra do lado de trás do corpo, para dar volume
  c.beginPath();
  c.moveTo(ox - l + 14, ombroY - 24);
  c.quadraticCurveTo(ox - l - 8, ombroY + 80, 400 - l + 6, barra - 6);
  c.lineTo(400 - l + 44, barra - 2);
  c.quadraticCurveTo(ox - l + 22, ombroY + 80, ox - l + 52, ombroY - 36);
  c.fillStyle = a.blusaSombra;
  c.fill();
  if (a.casaco) risco(c, `M ${ox + (lateral ? 30 : 0)} ${ombroY - 20} L ${400 + (lateral ? 34 : 0)} ${barra}`, 9, "#4a4858");
  else if (vista !== "costas") {
    const cx = ox + (vista === "frente" ? 0 : 30);
    risco(c, `M ${cx - 62} ${quadrilY - 85} L ${cx + 62} ${quadrilY - 85} L ${cx + 76} ${quadrilY - 26} M ${cx - 62} ${quadrilY - 85} L ${cx - 76} ${quadrilY - 26}`, 9);
    if (a.capuz)
      [-24, 24].forEach((d) => {
        risco(c, `M ${cx + d} ${ombroY - 28} L ${cx + d} ${ombroY + 48}`, 17);
        risco(c, `M ${cx + d} ${ombroY - 28} L ${cx + d} ${ombroY + 48}`, 8, "#ffffff");
      });
  }

  // Cabeça
  const hx = 400 + inclina * 1.5 + cabeca[0];
  const hy = 232 - quica + baixa + cabeca[1];
  c.save();
  c.translate(hx - 400, 0);
  // a cabeça gira em torno do pescoço
  c.translate(400, hy + 150);
  c.rotate(giraCabeca);
  c.translate(-400, -hy - 150);
  if (a.casaco) forma(c, `M 300 ${hy + 130} L 352 ${hy + 205} L 400 ${hy + 160} L 448 ${hy + 205} L 500 ${hy + 130} L 448 ${hy + 165} L 352 ${hy + 165} Z`, "#2c2a36");
  bola(c, 400, hy, 168, 178, a.pele, 13);
  c.save();
  c.beginPath();
  c.ellipse(400, hy, 162, 172, 0, 0, Math.PI * 2);
  c.clip();
  c.beginPath();
  c.ellipse(400, hy, 175, 185, 0, 0, Math.PI * 2);
  c.ellipse(vista === "frente" ? 400 : 436, hy - 24, 175, 185, 0, 0, Math.PI * 2, true);
  c.fillStyle = "rgba(120,95,175,0.2)";
  c.fill();
  c.restore();
  rosto(c, vista, humor, hy, pose.fala, pose.pisca);
  if (a.bigode && vista !== "costas") {
    const bx = vista === "frente" ? 400 : vista === "tq" ? 480 : 498;
    forma(c, `M ${bx - 52} ${hy + 78} q 52 -34 104 0 q -52 14 -104 0 Z`, a.cabelo!);
  }
  if (a.cabelo) {
    if (vista === "costas") bola(c, 400, hy - 16, 170, 165, a.cabelo);
    else
      forma(
        c,
        `M 232 ${hy + 10} C 214 ${hy - 230} 586 ${hy - 230} 568 ${hy - 20} C 540 ${hy - 100} 480 ${hy - 70} 430 ${hy - 104} C 380 ${hy - 72} 300 ${hy - 110} 278 ${hy - 40} Z`,
        a.cabelo,
      );
  }
  c.restore();
  if (vista === "costas" && a.capuz)
    forma(c, `M ${ox - 100} ${ombroY - 40} Q ${ox} ${ombroY + 130} ${ox + 100} ${ombroY - 40} Q ${ox} ${ombroY - 2} ${ox - 100} ${ombroY - 40} Z`, a.blusaSombra);

  // Braços da frente
  const m = lateral ? braco(1, pose.maoD, a.blusa) : (braco(-1, pose.maoE, a.blusa), braco(1, pose.maoD, a.blusa));
  void atras;
  if (objeto === "xicara") {
    risco(c, `M ${m[0] + 40} ${m[1] - 40} q 40 4 4 40`, 15);
    forma(c, `M ${m[0] - 40} ${m[1] - 66} L ${m[0] + 40} ${m[1] - 66} L ${m[0] + 30} ${m[1] + 6} L ${m[0] - 30} ${m[1] + 6} Z`, "#f4f1e8");
    bola(c, m[0], m[1] - 66, 40, 11, "#5c3417", 8);
    bola(c, m[0] - 26, m[1] - 16, 20, 18, a.pele, 8);
  }
  if (objeto === "celular") {
    forma(c, `M ${m[0] - 26} ${m[1] - 92} L ${m[0] + 26} ${m[1] - 92} L ${m[0] + 26} ${m[1] + 6} L ${m[0] - 26} ${m[1] + 6} Z`, "#2b2d3a");
    bola(c, m[0] - 20, m[1] - 10, 19, 18, a.pele, 8);
  }
  if (objeto === "livro") {
    forma(c, `M ${m[0] - 110} ${m[1] - 92} L ${m[0] - 25} ${m[1] - 66} L ${m[0] + 60} ${m[1] - 92} L ${m[0] + 60} ${m[1] + 4} L ${m[0] - 25} ${m[1] + 30} L ${m[0] - 110} ${m[1] + 4} Z`, "#c0392f");
    risco(c, `M ${m[0] - 25} ${m[1] - 66} L ${m[0] - 25} ${m[1] + 30}`, 10);
    bola(c, m[0] + 46, m[1] - 6, 22, 20, a.pele, 8);
  }
  if (objeto === "presente") {
    forma(c, `M ${m[0] - 120} ${m[1] - 80} L ${m[0] + 40} ${m[1] - 80} L ${m[0] + 40} ${m[1] + 40} L ${m[0] - 120} ${m[1] + 40} Z`, "#3f8fd8");
    risco(c, `M ${m[0] - 40} ${m[1] - 76} L ${m[0] - 40} ${m[1] + 36}`, 22, "#ffd23f");
    risco(c, `M ${m[0] - 40} ${m[1] - 84} q -60 -50 -10 -46 q 20 8 10 46 q 0 -60 46 -42 q 20 30 -46 42`, 13, "#ffd23f");
    bola(c, m[0] + 28, m[1] + 6, 24, 22, a.pele, 8);
  }
  if (objeto === "bolo") {
    forma(c, `M ${m[0] - 54} ${m[1] - 16} L ${m[0] + 56} ${m[1] - 44} L ${m[0] + 56} ${m[1] - 2} L ${m[0] - 54} ${m[1] + 18} Z`, "#c9783a");
    forma(c, `M ${m[0] - 54} ${m[1] - 16} L ${m[0] + 56} ${m[1] - 44} L ${m[0] + 20} ${m[1] - 62} Z`, "#ff8fb3");
    bola(c, m[0] + 12, m[1] - 62, 15, 15, "#e0262b", 7);
  }
};

export const Boneco: React.FC<
  Pose & {
    a?: Aparencia;
    pos: [number, number, number];
    vira?: boolean; // olha para a esquerda
    escala?: number;
    sombra?: boolean;
  }
> = ({ a = LUCAS, pos, vira, escala = 1, sombra = true, ...pose }) => {
  const ref = useRef<THREE.CanvasTexture | null>(null);
  if (!ref.current) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    ref.current = new THREE.CanvasTexture(canvas);
    ref.current.colorSpace = THREE.SRGBColorSpace;
    ref.current.anisotropy = 8;
  }
  // O desenho sempre encara a câmera (só gira na vertical), sem virar uma folha fina.
  const camera = useThree((s) => s.camera);
  const grupo = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (grupo.current) grupo.current.rotation.y = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]);
  });
  const chave = JSON.stringify(pose);
  useMemo(() => {
    const t = ref.current!;
    desenhar((t.image as HTMLCanvasElement).getContext("2d")!, a, pose);
    t.needsUpdate = true;
  }, [a, chave]);

  return (
    <group ref={grupo} position={pos} scale={escala}>
      <mesh castShadow position={[0, (PES - H / 2) / PX_M, 0]} scale={[vira ? -1 : 1, 1, 1]}>
        <planeGeometry args={[W / PX_M, H / PX_M]} />
        <meshBasicMaterial map={ref.current} transparent alphaTest={0.5} side={THREE.DoubleSide} fog={false} toneMapped={false} />
      </mesh>
      {sombra && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.45, 1]}>
          <circleGeometry args={[0.38, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.26} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
