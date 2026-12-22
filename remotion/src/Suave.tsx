import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Rua } from "./cenarios/exteriores";
import { Boneco } from "./personagem/Boneco";
import { Acao, sequencia } from "./personagem/acoes";

// Ações novas emendadas, para conferir a suavidade das passagens.
const LISTA: [Acao, number][] = (
  ["virar", "bracosCruzados", "maosNaCintura", "dedoLevantado", "torcerAsMaos", "debrucar", "mexerEmAlgo", "embalar", "apresentar", "darUmPassoAtras"] as Acao[]
).map((a) => [a, 2.2]);
export const TOTAL_SUAVE = LISTA.length * 2.2;

type V = [number, number, number];
// [de, até, alvo, abertura]
const ANGULOS: [V, V, V, number][] = [
  [[-1.5, 0.8, 2.9], [-0.9, 0.85, 2.7], [0, 1.1, 0.3], 40],
  [[1.5, 1.9, 3.1], [1.0, 1.75, 2.8], [0, 0.95, 0.3], 40],
  [[0.6, 1.4, 2.9], [0.3, 1.4, 2.5], [-0.05, 1.15, 0.3], 36],
  [[-1.8, 1.7, 3.3], [-1.3, 1.5, 3.3], [0.1, 1, 0.3], 40],
];

const Camera: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  // um ângulo a cada duas ações
  const n = Math.floor(t / 4.4);
  const p = (t % 4.4) / 4.4;
  const [de, ate, olha, fov] = ANGULOS[n % ANGULOS.length];
  useLayoutEffect(() => {
    camera.position.set(de[0] + (ate[0] - de[0]) * p, de[1] + (ate[1] - de[1]) * p, de[2] + (ate[2] - de[2]) * p);
    camera.lookAt(...olha);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

export const Suave: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const q = sequencia(LISTA, t);
  const n = LISTA.findIndex(([a]) => a === q.nome);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(1.14) sepia(0.08) contrast(1.03)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, position: ANGULOS[0][0] }}>
          <Camera t={t} />
          <Rua />
          <Boneco {...q.pose} pos={[q.dx, q.dy, 0.3]} />
        </ThreeCanvas>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40, bottom: 34, padding: "10px 26px", borderRadius: 14, background: "rgba(20,10,35,0.8)", color: "#fff", font: "bold 40px Arial" }}>
        {n + 48}. {q.nome.replace(/([A-Z])/g, " $1").toLowerCase()}
      </div>
    </AbsoluteFill>
  );
};
