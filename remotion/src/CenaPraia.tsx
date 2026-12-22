import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Caixa, Cil, Esfera, Sol, V3 } from "./cenarios/comum";
import { instancias, Item, semente, textura } from "./cenarios/util";
import { Boneco, PAI } from "./personagem/Boneco";

// Praia: mar, areia, guarda-sóis, coqueiros e quiosque, vistos de três pontos.

const CORES = ["#e8524a", "#3f8fd8", "#f2a03d", "#4fb59a", "#8a4f9e", "#e6c34a"];

// Céu pintado em volta de toda a cena.
const Ceu: React.FC = () => {
  const mapa = useMemo(
    () =>
      textura(2048, 512, (c, r) => {
        const g = c.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, "#3f93dd");
        g.addColorStop(1, "#d9f1fb");
        c.fillStyle = g;
        c.fillRect(0, 0, 2048, 512);
        for (let n = 0; n < 22; n++) {
          const x = 90 + r() * 1870;
          const y = 130 + r() * 220;
          for (let i = 0; i < 18; i++) {
            c.fillStyle = "rgba(255,255,255,0.5)";
            c.beginPath();
            c.arc(x + (r() - 0.5) * 110, y + (r() - 0.5) * 18, 10 + r() * 20, 0, Math.PI * 2);
            c.fill();
          }
        }
      }),
    [],
  );
  return (
    <mesh position={[0, 12, 0]}>
      <cylinderGeometry args={[55, 55, 34, 64, 1, true]} />
      <meshBasicMaterial map={mapa} side={THREE.BackSide} fog={false} toneMapped={false} />
    </mesh>
  );
};

const GuardaSol: React.FC<{ p: V3; a: string; i: number }> = ({ p, a, i }) => (
  <group position={p}>
    <Cil p={[0, 1.1, 0]} raio={0.035} h={2.2} cor="#f4efe0" />
    {Array.from({ length: 8 }, (_, n) => (
      <mesh key={n} position={[0, 2.25, 0]} castShadow>
        <coneGeometry args={[1.15, 0.5, 4, 1, true, (n * Math.PI) / 4, Math.PI / 4]} />
        <meshLambertMaterial color={n % 2 ? "#fbf6e8" : a} side={THREE.DoubleSide} />
      </mesh>
    ))}
    <Caixa p={[0.7, 0.03, 0.4]} s={[0.75, 0.04, 1.7]} cor={CORES[(i + 2) % 6]} />
    <Caixa p={[0.7, 0.07, -0.25]} s={[0.55, 0.08, 0.3]} cor="#fbf6e8" />
    <Cil p={[-0.55, 0.2, 0.5]} raio={0.17} raio2={0.13} h={0.3} cor={CORES[(i + 4) % 6]} />
    <Esfera p={[-0.7, 0.19, -0.3]} raio={0.19} cor={CORES[(i + 1) % 6]} />
  </group>
);

const Coqueiro: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {Array.from({ length: 7 }, (_, i) => (
      <Cil key={i} p={[i * i * 0.022, 0.3 + i * 0.55, 0]} raio={0.15 - i * 0.008} raio2={0.19 - i * 0.008} h={0.6} cor={i % 2 ? "#a8763f" : "#94662f"} r={[0, 0, -i * 0.04]} />
    ))}
    <group position={[0.85, 4.1, 0]}>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
          <Esfera p={[0.6, 0.02, 0]} raio={0.7} cor={i % 2 ? "#3f9a2c" : "#57b536"} s={[1, 0.09, 0.3]} />
          <group position={[1.15, -0.08, 0]} rotation={[0, 0, -0.5]}>
            <Esfera p={[0.35, 0, 0]} raio={0.55} cor={i % 2 ? "#57b536" : "#3f9a2c"} s={[1, 0.09, 0.24]} />
          </group>
        </group>
      ))}
      {[[0.12, -0.18, 0.12], [-0.12, -0.2, 0], [0.02, -0.2, -0.14]].map((c, i) => (
        <Esfera key={i} p={c as V3} raio={0.14} cor="#7a4f24" />
      ))}
    </group>
  </group>
);

const Praia: React.FC = () => {
  const f = useCurrentFrame();
  const conchas = useMemo(() => {
    const r = semente(19);
    const itens: Item[] = [];
    for (let i = 0; i < 700; i++)
      itens.push({ p: [-14 + r() * 28, 0.015, -4.5 + r() * 13], s: [0.035, 0.02, 0.035], cor: ["#fff6e6", "#e8b98a", "#d99a72", "#ffffff"][Math.floor(r() * 4)] });
    return instancias(new THREE.IcosahedronGeometry(1, 0), itens, false);
  }, []);
  return (
    <>
      <Sol pos={[6, 8, 4]} forca={2.8} cor="#ffe6b4" ceu="#d3ecff" chao="#c9a66b" amb={1.5} area={13} />
      <Ceu />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[56, 64]} />
        <meshLambertMaterial color="#eccd8c" />
      </mesh>
      {/* mar e espuma que vai e volta */}
      <mesh position={[0, 0.02, -31]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[110, 50]} />
        <meshStandardMaterial color="#2fa8cf" roughness={0.25} />
      </mesh>
      {[0, 1.6, 4].map((d, n) => (
        <Caixa key={d} p={[0, 0.035, -6 - d + Math.sin(f / 16 + n * 2) * 0.3]} s={[90, 0.02, 0.22 - n * 0.05]} cor="#f4fdff" />
      ))}
      {/* ilha e barco ao longe */}
      <Esfera p={[-16, 0, -40]} raio={6} cor="#4f9a44" s={[1.6, 0.5, 1]} />
      <group position={[9 - f * 0.006, 0.3, -18]}>
        <Caixa p={[0, 0, 0]} s={[2.4, 0.5, 0.8]} cor="#e8524a" />
        <Cil p={[0, 1.3, 0]} raio={0.05} h={2.4} cor="#6b4a2c" />
        <mesh position={[0.55, 1.45, 0]}>
          <coneGeometry args={[0.75, 2, 3]} />
          <meshLambertMaterial color="#fbf6e8" />
        </mesh>
      </group>
      <GuardaSol p={[-3.6, 0, -2.6]} a="#e8524a" i={0} />
      <GuardaSol p={[2.9, 0, -3.2]} a="#3f8fd8" i={1} />
      <GuardaSol p={[-7.2, 0, 0.6]} a="#f2a03d" i={2} />
      <GuardaSol p={[7.4, 0, -0.6]} a="#4fb59a" i={3} />
      <GuardaSol p={[4.6, 0, 3.6]} a="#8a4f9e" i={4} />
      {([[-1.4, -3.8], [0.8, -1.4], [-2.6, 2.6], [3.4, 1.2], [-9.6, 3.2], [9.8, 1.4], [-5.6, -3.9], [6.2, -4]] as [number, number][]).map(([x, z], i) => (
        <GuardaSol key={i} p={[x, 0, z]} a={CORES[(i + 1) % 6]} i={i + 3} />
      ))}
      {[[-12, -4], [12.5, -1.5], [-11, 1], [7.5, 6], [-3, 8], [3, -4.6]].map(([x, z]) => (
        <Coqueiro key={x} p={[x, 0, z]} />
      ))}
      {([[-8, -3.6], [-6.8, -3.9], [8.6, 2.8], [-8.4, 4.6], [2.2, 3.9]] as [number, number][]).map(([x, z], i) => (
        <Esfera key={i} p={[x, 0.15, z]} raio={0.45} cor={i % 2 ? "#a79c8c" : "#938877"} s={[1.3, 0.6, 1]} />
      ))}
      <Coqueiro p={[-9.5, 0, -2]} />
      <Coqueiro p={[9, 0, -3.5]} />
      <Coqueiro p={[-6, 0, 5]} />
      <Coqueiro p={[11, 0, 3]} />
      {/* quiosque */}
      <group position={[-4.4, 0, 3.4]} rotation={[0, 0.5, 0]}>
        <Caixa p={[0, 0.55, 0]} s={[2.2, 1.1, 1]} cor="#c98a48" />
        <Caixa p={[0, 1.14, 0]} s={[2.4, 0.08, 1.2]} cor="#e8b877" />
        {[-1.05, 1.05].map((x) => (
          <Cil key={x} p={[x, 1.75, -0.4]} raio={0.05} h={1.2} cor="#7a5230" />
        ))}
        <mesh position={[0, 2.65, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.8, 0.8, 4]} />
          <meshLambertMaterial color="#d9a95a" />
        </mesh>
        {[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => (
          <Cil key={x} p={[x, 1.33, 0.2]} raio={0.09} h={0.3} cor={CORES[i]} />
        ))}
      </group>
      {/* castelo de areia e prancha */}
      <group position={[1.6, 0, 2.2]}>
        <Caixa p={[0, 0.16, 0]} s={[0.8, 0.32, 0.6]} cor="#dcb671" />
        {[-0.4, 0.4].map((x) => (
          <group key={x}>
            <Cil p={[x, 0.27, 0.25]} raio={0.15} h={0.54} cor="#d4ac66" />
            <Caixa p={[x, 0.66, 0.25]} s={[0.14, 0.1, 0.02]} cor="#e8524a" />
          </group>
        ))}
      </group>
      <Esfera p={[6, 1.1, 1.6]} raio={1.1} cor="#f2803d" s={[0.3, 1, 0.07]} />
      <primitive object={conchas} />
    </>
  );
};

// [de, até, olhar, abertura]
const ANGULOS: [V3, V3, V3, number][] = [
  [[0, 2.2, 7.4], [0.2, 2, 6.4], [0, 1.1, -3], 48],
  [[-7, 1.7, -0.6], [-6.2, 1.65, -0.8], [3, 1, -2.2], 52],
  [[6.4, 4.4, 5.8], [5.8, 4.1, 5.4], [-1, 0.3, -2.5], 50],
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

const MOCA = { ...PAI, blusa: "#d9486a", blusaSombra: "#b03552", cabelo: "#2b1a14", bigode: false, calca: "#3f8fd8" };

export const CenaPraia: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "saturate(1.14)" }}>
      <ThreeCanvas width={width} height={height} shadows flat camera={{ fov: 48, position: [0, 2.2, 7.4] }}>
        <Camera />
        <Praia />
        <Boneco pos={[-1.8 + f * 0.012, 0, 0.2]} vista="perfil" passo={f / 4} humor="feliz" />
        <Boneco a={MOCA} pos={[2.6, 0, -1.6]} vista="tq" humor="feliz" />
        <Boneco a={PAI} pos={[-4.6, 0, 2.5]} vista="frente" />
        <Boneco a={MOCA} pos={[-1.2, 0, -3.2]} vista="frente" />
        <Boneco a={PAI} pos={[4.4, 0, 0.6]} vista="perfil" vira passo={f / 5} />
        <Boneco a={PAI} pos={[1.4, 0, -4.4]} vista="tq" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
