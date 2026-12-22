import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Rua } from "./cenarios/exteriores";
import { Boneco } from "./personagem/Boneco";

// Rua à noite: mesmo cenário do dia, com janelas acesas, postes e lua.
const Camera: React.FC<{ x: number }> = ({ x }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(x + 1.6, 1.7, 5.2);
    camera.lookAt(x - 0.4, 1.4, -2);
  });
  return null;
};

export const CenaNoite: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const x = -3 + f * 0.028;
  return (
    <AbsoluteFill style={{ filter: "saturate(1.12)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 44, position: [0, 1.7, 5.2] }}>
        <Camera x={x} />
        <Rua noite />
        <Boneco pos={[x, 0, 0.3]} vista="perfil" passo={f / 4} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};