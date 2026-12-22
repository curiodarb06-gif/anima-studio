import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Caixa, Cil, Esfera, Folhagem, Sol, V3 } from "./cenarios/comum";
import { Banca, Bicicleta, Canteiro, Vaso } from "./cenarios/detalhes";
import { FundoRedondo } from "./cenarios/FundoPintado";
import { instancias, Item, semente } from "./cenarios/util";
import { Boneco, PAI } from "./personagem/Boneco";

// Parque: um único cenário (lago, caminho, fonte, bancos), visto de três pontos.

const Banco: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => (
  <group position={p} rotation={[0, giro, 0]}>
    {[-0.12, 0.02, 0.16].map((z) => (
      <Caixa key={z} p={[0, 0.46, z]} s={[1.6, 0.06, 0.12]} cor="#c47a35" />
    ))}
    {[0.68, 0.86].map((y) => (
      <Caixa key={y} p={[0, y, -0.22]} s={[1.6, 0.13, 0.06]} cor="#c47a35" />
    ))}
    {[-0.7, 0.7].map((x) => (
      <Caixa key={x} p={[x, 0.32, -0.08]} s={[0.08, 0.66, 0.46]} cor="#3b4048" />
    ))}
  </group>
);

const Parque: React.FC = () => {
  const [grama, flores] = useMemo(() => {
    const r = semente(77);
    const g: Item[] = [];
    const f: Item[] = [];
    for (let i = 0; i < 2200; i++) {
      const x = -13 + r() * 26;
      const z = -11 + r() * 19;
      // caminho e lago ficam limpos
      if (Math.abs(z - 0.6) < 1.5 || Math.hypot((x - 3.5) / 3.6, (z + 4.5) / 2.4) < 1.1) continue;
      g.push({ p: [x, 0.07, z], s: [0.04, 0.1 + r() * 0.1, 0.04], cor: ["#4f9a2c", "#66b337", "#82c844"][Math.floor(r() * 3)] });
      if (i % 5 === 0) f.push({ p: [x + 0.1, 0.13, z], s: [0.05, 0.05, 0.05], cor: ["#ffffff", "#ffd84a", "#e8526b", "#b98cf0"][Math.floor(r() * 4)] });
    }
    return [instancias(new THREE.ConeGeometry(1, 1, 5), g, false), instancias(new THREE.IcosahedronGeometry(1, 0), f, false)];
  }, []);
  return (
    <>
      <Sol pos={[7, 8, 5]} forca={3} cor="#ffe2b0" ceu="#d3e8ff" chao="#7a8a4a" amb={1.5} area={13} />
      <FundoRedondo />
      <fog attach="fog" args={["#e6dcc4", 12, 50]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[44, 64]} />
        <meshLambertMaterial color="#6fae3c" />
      </mesh>
      {/* caminho de terra */}
      <mesh position={[0, 0.012, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 2.6]} />
        <meshLambertMaterial color="#d9b47c" />
      </mesh>
      {/* lago com pedras na margem e patos */}
      <mesh position={[3.5, 0.02, -4.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.4, 2.2, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#4fb2e0" roughness={0.15} />
      </mesh>
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2;
        return <Esfera key={i} p={[3.5 + Math.cos(a) * 3.45, 0.04, -4.5 + Math.sin(a) * 2.25]} raio={0.2 + (i % 3) * 0.05} cor={i % 2 ? "#b9b2a4" : "#a39c90"} s={[1, 0.6, 1]} />;
      })}
      {[[2.4, -4], [3.6, -5], [4.9, -4.2]].map(([x, z]) => (
        <group key={x} position={[x, 0.1, z]}>
          <Esfera p={[0, 0.05, 0]} raio={0.19} cor="#ffffff" s={[1.4, 0.8, 1]} />
          <Esfera p={[0.22, 0.27, 0]} raio={0.11} cor="#ffffff" />
          <Esfera p={[0.34, 0.26, 0]} raio={0.05} cor="#f2902d" s={[1.6, 0.7, 1]} />
        </group>
      ))}
      {/* fonte */}
      <Cil p={[-4.6, 0.25, -3.8]} raio={1.4} h={0.5} cor="#cfc7b8" />
      <Cil p={[-4.6, 0.52, -3.8]} raio={1.2} h={0.06} cor="#6cc4ea" />
      <Cil p={[-4.6, 1, -3.8]} raio={0.16} h={1} cor="#cfc7b8" />
      <Cil p={[-4.6, 1.5, -3.8]} raio={0.6} raio2={0.3} h={0.18} cor="#cfc7b8" />
      <Esfera p={[-4.6, 1.78, -3.8]} raio={0.22} cor="#bfe8fb" s={[1, 1.5, 1]} />
      <Banco p={[-1.4, 0, -1.15]} />
      <Banco p={[5.6, 0, -1.15]} />
      <Banco p={[1.8, 0, 2.5]} giro={Math.PI} />
      <Vaso p={[0.3, 0, -1.1]} />
      <Vaso p={[7.2, 0, -1.1]} flor="#ffd84a" />
      <Canteiro p={[-3.6, 0, -1.2]} />
      <Canteiro p={[3.4, 0, -1.2]} />
      <Canteiro p={[-1.8, 0, 2.6]} />
      <Bicicleta p={[-6.4, 0, -0.9]} />
      <Banca p={[-8, 0, -1.6]} />
      <Folhagem
        copas={[
          [-10, 3, -4, 1.7], [-7.5, 3.4, -8, 2], [-2, 3, -8.5, 1.8], [1.5, 3.6, -10, 2.1], [8.5, 3.2, -7.5, 2], [10, 2.8, -2.5, 1.5],
          [-10.5, 3, 3.5, 1.7], [9.5, 3.2, 4.5, 1.8], [-4.5, 3.2, 7.5, 1.8], [3.5, 3.4, 8.5, 2],
        ]}
      />
      <Folhagem
        troncos={false}
        copas={[[-8.5, 0.4, -5.5, 0.6], [-6, 0.4, -6.5, 0.7], [0.3, 0.35, -6.8, 0.55], [7.6, 0.4, -3.4, 0.6], [-7, 0.4, 3, 0.6], [6.6, 0.4, 3.2, 0.6]]}
      />
      <primitive object={grama} />
      <primitive object={flores} />
    </>
  );
};

// [de, até, olhar, abertura]
const ANGULOS: [V3, V3, V3, number][] = [
  [[0, 2.1, 7.4], [0.2, 1.9, 6.4], [0, 1, -2], 46],
  [[-7.6, 1.7, 1.9], [-6.6, 1.65, 1.6], [2, 0.9, -1.4], 48],
  [[6.8, 4.2, 4.6], [6.2, 3.9, 4.2], [-0.8, 0.3, -2], 48],
];

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const i = Math.min(2, Math.floor(frame / 80));
  const [de, ate, olha, fov] = ANGULOS[i];
  const t = Math.min(1, (frame - i * 80) / 80);
  useLayoutEffect(() => {
    camera.position.set(de[0] + (ate[0] - de[0]) * t, de[1] + (ate[1] - de[1]) * t, de[2] + (ate[2] - de[2]) * t);
    camera.lookAt(...olha);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

const MOCA = { ...PAI, blusa: "#d9486a", blusaSombra: "#b03552", cabelo: "#2b1a14", bigode: false, calca: "#3d4458" };
const RAPAZ = { ...PAI, blusa: "#3f8fd8", blusaSombra: "#2f70ad", cabelo: "#c9822e", bigode: false, calca: "#3d4458" };

export const CenaParque: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "saturate(1.14) sepia(0.06)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 46, position: [0, 2.1, 7.4] }}>
        <Camera />
        <Parque />
        <Boneco pos={[-2.6 + f * 0.016, 0, 0.6]} vista="perfil" passo={f / 4} humor="feliz" />
        <Boneco a={MOCA} pos={[-1.4, 0, -1]} vista="tq" sentado sombra={false} passo={1.1} />
        <Boneco a={RAPAZ} pos={[5 - f * 0.012, 0, 0.1]} vista="perfil" vira passo={f / 4.5} />
        <Boneco a={PAI} pos={[-7.6, 0, -0.9]} vista="tq" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
