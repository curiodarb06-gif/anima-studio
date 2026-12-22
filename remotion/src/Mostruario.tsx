import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Banco, Rua } from "./cenarios/exteriores";
import { Boneco } from "./personagem/Boneco";
import { Acao, ACOES, atuar } from "./personagem/acoes";

// Vídeo de conferência: uma ação a cada 2 segundos, com o nome na tela.
const NOMES = Object.keys(ACOES) as Acao[];
export const SEG = 2.2;
export const TOTAL = NOMES.length * SEG;

// Câmera nunca parada de frente: cada ação usa um ângulo diferente, com movimento lento.
// [de, até, alvo, abertura]; a posição é relativa ao personagem.
type V = [number, number, number];
const ANGULOS: [V, V, V, number][] = [
  [[-2.1, 0.55, 2.5], [-1.6, 0.6, 2.2], [0.1, 1.15, 0], 40], // baixo, pela esquerda
  [[1.9, 2.3, 2.6], [1.4, 2.1, 2.3], [-0.1, 0.9, 0], 40], // alto, pela direita
  [[0.9, 1.45, 2.3], [0.55, 1.45, 1.8], [-0.25, 1.25, 0], 34], // próximo, 3/4
  [[-2.6, 1.6, 3.4], [-1.7, 1.5, 3.5], [0.35, 1, 0], 42], // aberto, andando de lado
  [[2.2, 0.8, 2.1], [2.0, 1.2, 2.3], [-0.2, 1.1, 0], 42], // subindo, pela direita
  [[-1.2, 2.5, 2.4], [-0.6, 2.2, 2.1], [0.1, 0.85, 0], 40], // alto, pela esquerda
  [[1.6, 1.0, 3.6], [0.9, 1.0, 2.9], [-0.3, 1.05, 0], 40], // aproximação baixa
];

const Camera: React.FC<{ n: number; p: number }> = ({ n, p }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [de, ate, olha, fov] = ANGULOS[n % ANGULOS.length];
  useLayoutEffect(() => {
    const e = p * p * (3 - 2 * p);
    camera.position.set(de[0] + (ate[0] - de[0]) * e, de[1] + (ate[1] - de[1]) * e, de[2] + (ate[2] - de[2]) * e + 0.3);
    camera.lookAt(olha[0], olha[1], olha[2] + 0.3);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

export const Mostruario: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const i = Math.min(NOMES.length - 1, Math.floor(t / SEG));
  const q = atuar(NOMES[i], t - i * SEG);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(1.14) sepia(0.08) contrast(1.03)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, position: ANGULOS[0][0] }}>
          <Camera n={NOMES[i] === "correr" || NOMES[i] === "andar" ? 3 : i} p={(t - i * SEG) / SEG} />
          <Rua />
          {NOMES[i] === "sentar" && <Banco x={0} z={0.13} />}
          <Boneco {...q.pose} vira={q.vira} pos={[q.dx, q.dy, 0.3]} />
        </ThreeCanvas>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 50, bottom: 44, padding: "12px 34px", borderRadius: 16, background: "rgba(20,10,35,0.8)", color: "#fff", font: "bold 54px Arial" }}>
        {i + 1}. {NOMES[i].replace(/([A-Z])/g, " $1").toLowerCase()}
      </div>
    </AbsoluteFill>
  );
};
