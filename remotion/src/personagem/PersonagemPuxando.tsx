import { useMemo } from "react";
import * as THREE from "three";

// Personagem 2D desenhado em canvas e colocado num plano dentro da cena 3D.
// Assim ele fica na escala real, pode ficar atrás ou na frente de objetos.
// Pose: três quartos para a direita, puxando uma corda. Expressão neutra.

const LARG = 800;
const ALT = 920;
export const ALTURA_M = 1.75;
const LARG_M = (ALTURA_M * LARG) / ALT;
const TRACO = "#2a1038";

// Converte um ponto do desenho para metros, relativo aos pés do personagem.
export const ponto = (px: number, py: number): [number, number] => [
  (px / LARG - 0.5) * LARG_M,
  ((ALT - py) / ALT) * ALTURA_M,
];

export const MAOS: [number, number] = [655, 520];

const pintar = (c: CanvasRenderingContext2D, d: string, cor: string, traco = 12) => {
  const p = new Path2D(d);
  c.fillStyle = cor;
  c.fill(p);
  c.lineWidth = traco;
  c.strokeStyle = TRACO;
  c.stroke(p);
};

const linha = (c: CanvasRenderingContext2D, d: string, cor = TRACO, w = 12) => {
  c.lineWidth = w;
  c.strokeStyle = cor;
  c.stroke(new Path2D(d));
};

// Manga: traço grosso escuro com o moletom por cima, como um tubo.
const braco = (c: CanvasRenderingContext2D, d: string, cor: string) => {
  linha(c, d, TRACO, 96);
  linha(c, d, cor, 72);
};

const mao = (c: CanvasRenderingContext2D, x: number, y: number) => {
  pintar(c, `M ${x - 38} ${y - 30} q 40 -26 70 0 q 26 30 0 58 q -36 22 -70 0 q -20 -28 0 -58 Z`, "#fbf8ff");
  linha(c, `M ${x - 4} ${y - 8} q 24 -6 40 6 M ${x - 6} ${y + 14} q 24 -4 38 8`, TRACO, 7);
};

const desenhar = (c: CanvasRenderingContext2D, puxada: number) => {
  c.clearRect(0, 0, LARG, ALT);
  c.lineJoin = "round";
  c.lineCap = "round";
  const inclina = puxada * 22; // o tronco vai para trás ao puxar
  const mx = MAOS[0];
  const my = MAOS[1] + puxada * 34;

  // Pernas e tênis (não se movem)
  pintar(c, "M 295 640 L 390 640 L 350 850 L 268 850 Z", "#343a4d");
  pintar(c, "M 372 640 L 470 640 L 512 850 L 430 850 Z", "#424a60");
  pintar(c, "M 258 842 q 50 -22 98 0 q 42 14 46 44 q -2 18 -28 18 L 270 904 q -24 -4 -22 -26 Z", "#ffffff");
  pintar(c, "M 424 842 q 50 -22 96 0 q 44 14 50 44 q -2 18 -28 18 L 438 904 q -24 -4 -22 -26 Z", "#ffffff");

  c.save();
  c.translate(-inclina, 0);
  // Braço de trás
  braco(c, `M 430 450 Q 520 ${575 + puxada * 20} ${mx + inclina - 20} ${my - 55}`, "#d96400");
  mao(c, mx + inclina, my - 62);
  // Capuz e tronco do moletom
  pintar(c, "M 262 420 q -34 -60 40 -70 L 440 350 q 40 30 10 80 Z", "#e56d00");
  pintar(c, "M 292 395 Q 370 360 452 398 Q 498 520 486 668 Q 390 695 280 668 Q 258 520 292 395 Z", "#ff8400");
  linha(c, "M 362 585 L 462 585 L 476 640", TRACO, 9);
  linha(c, "M 280 645 Q 390 670 486 645", TRACO, 9);
  // Cordões
  [[392, 468], [438, 462]].forEach(([x, y]) => {
    linha(c, `M ${x - 6} 402 L ${x} ${y}`, TRACO, 17);
    linha(c, `M ${x - 6} 402 L ${x} ${y}`, "#ffffff", 8);
  });

  // Cabeça
  c.beginPath();
  c.arc(385, 215, 190, 0, Math.PI * 2);
  c.fillStyle = "#fbf8ff";
  c.fill();
  c.save();
  c.clip();
  // Sombra suave do lado de trás da cabeça
  c.beginPath();
  c.arc(385, 215, 190, 0, Math.PI * 2);
  c.arc(425, 195, 190, 0, Math.PI * 2, true);
  c.fillStyle = "#ddd2ee";
  c.fill();
  c.restore();
  c.beginPath();
  c.arc(385, 215, 190, 0, Math.PI * 2);
  c.lineWidth = 13;
  c.strokeStyle = TRACO;
  c.stroke();

  // Rosto neutro, virado para a direita
  c.fillStyle = TRACO;
  [[428, 228], [522, 224]].forEach(([x, y]) => {
    c.beginPath();
    c.ellipse(x, y, 19, 27, 0, 0, Math.PI * 2);
    c.fill();
  });
  linha(c, "M 398 168 Q 428 158 458 168 M 498 164 Q 522 156 546 166", TRACO, 13);
  linha(c, "M 456 310 L 512 308", TRACO, 13);

  // Braço da frente
  braco(c, `M 318 448 Q 350 ${610 + puxada * 24} ${mx + inclina - 70} ${my + 14}`, "#ff8400");
  mao(c, mx + inclina - 14, my + 8);
  c.restore();
};

export const PersonagemPuxando: React.FC<{ x: number; z: number; puxada: number }> = ({ x, z, puxada }) => {
  const mapa = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = LARG;
    canvas.height = ALT;
    desenhar(canvas.getContext("2d")!, puxada);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [puxada]);

  return (
    <>
      <mesh position={[x, ALTURA_M / 2, z]}>
        <planeGeometry args={[LARG_M, ALTURA_M]} />
        <meshBasicMaterial map={mapa} transparent alphaTest={0.5} fog={false} />
      </mesh>
      {/* Sombra de contato no chão */}
      <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.45, 1]}>
        <circleGeometry args={[0.45, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
    </>
  );
};
