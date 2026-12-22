import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Corda, Poco, ROLDANA } from "./cenarios/Poco";
import { FundoPintado } from "./cenarios/FundoPintado";
import { Quintal } from "./cenarios/Quintal";
import { MAOS, PersonagemPuxando, ponto } from "./personagem/PersonagemPuxando";

const PERSONAGEM_X = -1.25;
const PERSONAGEM_Z = 0.15;

// Três pontos de vista do mesmo quintal: [de, até, olhar].
type V = [number, number, number];
const ANGULOS: [V, V, V][] = [
  [[0, 1.75, 7.6], [-0.2, 1.65, 6.7], [-0.1, 1.55, 0]],
  [[2.5, 1.65, 4.3], [2.1, 1.6, 3.8], [-1.1, 1.45, -0.4]],
  [[-3, 3.3, 5.6], [-2.6, 3.0, 5.0], [0.2, 1.1, -0.2]],
];

const CameraAngulos: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const i = Math.min(2, Math.floor(frame / 80));
  const [de, ate, olha] = ANGULOS[i];
  const t = Math.min(1, (frame - i * 80) / 80);
  useLayoutEffect(() => {
    camera.position.set(de[0] + (ate[0] - de[0]) * t, de[1] + (ate[1] - de[1]) * t, de[2] + (ate[2] - de[2]) * t);
    camera.lookAt(...olha);
  });
  return null;
};

// Plano aberto com aproximação lenta.
const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const t = interpolate(frame, [0, durationInFrames - 1], [0, 1], { easing: Easing.inOut(Easing.ease) });
  useLayoutEffect(() => {
    camera.position.set(-0.2 * t, 1.75 - 0.1 * t, 7.6 - 0.9 * t);
    camera.lookAt(-0.15 * t, 1.62 - 0.1 * t, 0);
  }, [camera, t]);
  return null;
};

export const CenaPoco: React.FC<{ angulos?: boolean }> = ({ angulos }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  // Ciclo de puxada: o personagem puxa e o balde sobe um pouco a cada vez.
  const fase = (frame / fps) * Math.PI * 1.5;
  const puxada = (1 - Math.cos(fase)) / 2;
  const subida = interpolate(frame, [0, 200], [0, 0.75], { extrapolateRight: "clamp" });
  const baldeY = 1.05 + subida + puxada * 0.1;

  const [dx, dy] = ponto(MAOS[0] - 14, MAOS[1] + puxada * 34);
  const maos: [number, number, number] = [PERSONAGEM_X + dx, dy, PERSONAGEM_Z + 0.02];

  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows flat camera={{ fov: 38, position: [0, 1.75, 7.6] }}>
        {angulos ? <CameraAngulos /> : <Camera />}
        <Quintal />
        {/* céu e lados pintados, para nenhum ângulo mostrar vazio */}
        <color attach="background" args={["#8cc4ee"]} />
        {angulos && (
          <>
            <FundoPintado x={-22} z={-4} giro={Math.PI / 2} />
            <FundoPintado x={22} z={-4} giro={-Math.PI / 2} />
          </>
        )}
        <Poco baldeY={baldeY} giro={-(subida + puxada * 0.1) * 5} />
        <Corda de={maos} ate={[ROLDANA[0] - 0.19, ROLDANA[1], 0]} />
        <Corda de={maos} ate={[maos[0] - 0.22, 0.03, PERSONAGEM_Z + 0.05]} />
        {/* Rolo de corda no chão */}
        {[0.2, 0.15, 0.1].map((raio, i) => (
          <mesh key={raio} position={[maos[0] - 0.22 - raio, 0.035 + i * 0.022, PERSONAGEM_Z + 0.12]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[raio, 0.022, 8, 32]} />
            <meshLambertMaterial color="#e6c87e" />
          </mesh>
        ))}
        <PersonagemPuxando x={PERSONAGEM_X} z={PERSONAGEM_Z} puxada={puxada} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
