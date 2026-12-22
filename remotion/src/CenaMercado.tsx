import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Caixa, Cil, Esfera, V3 } from "./cenarios/comum";
import { instancias, Item, semente, textura } from "./cenarios/util";
import { Boneco, PAI } from "./personagem/Boneco";

// Mercado: corredores cheios, vistos de três pontos. Os produtos são desenhados em lote.

const CORES = ["#e8524a", "#3f8fd8", "#f2a03d", "#4fb59a", "#8a4f9e", "#e6c34a", "#f7f1e2"];

const Placa: React.FC<{ p: V3; texto: string; cor: string; giro?: number }> = ({ p, texto, cor, giro = 0 }) => {
  const mapa = useMemo(
    () =>
      textura(512, 128, (c) => {
        c.fillStyle = cor;
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = "#fff8e6";
        c.font = "bold 76px sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(texto, 256, 68, 480);
      }),
    [texto, cor],
  );
  return (
    <mesh position={p} rotation={[0, giro, 0]}>
      <planeGeometry args={[2.2, 0.55]} />
      <meshBasicMaterial map={mapa} toneMapped={false} />
    </mesh>
  );
};

// Gôndola ao longo do eixo z, com produtos dos dois lados.
const gondolas = [-4.2, -1.4, 1.4, 4.2];

const Mercado: React.FC = () => {
  const [caixas, latas, frutas] = useMemo(() => {
    const r = semente(53);
    const cx: Item[] = [];
    const lt: Item[] = [];
    const fr: Item[] = [];
    gondolas.forEach((x) =>
      [-1, 1].forEach((lado) =>
        [0.32, 0.82, 1.32, 1.82].forEach((y) => {
          for (let z = -5.2; z < 0.9; ) {
            const cor = CORES[Math.floor(r() * CORES.length)];
            const alt = 0.24 + r() * 0.14;
            const larg = 0.16 + r() * 0.12;
            const lata = r() < 0.35;
            // fileira de três produtos iguais, como em prateleira de verdade
            for (let n = 0; n < 3; n++, z += larg + 0.03)
              (lata ? lt : cx).push({ p: [x + lado * 0.25, y + alt / 2, z], s: lata ? [larg / 2, alt, larg / 2] : [0.14, alt, larg], cor });
          }
        }),
      ),
    );
    // bancada de frutas na frente
    [["#e0262b", -3], ["#ffb22e", 0], ["#7ccf30", 3]].forEach(([cor, x]) => {
      for (let i = 0; i < 80; i++)
        fr.push({ p: [(x as number) + (r() - 0.5) * 1.5, 0.86 + r() * 0.2, 3.3 + (r() - 0.5) * 0.7], s: [0.1, 0.1, 0.1], cor: cor as string });
    });
    return [
      instancias(new THREE.BoxGeometry(1, 1, 1), cx, false),
      instancias(new THREE.CylinderGeometry(1, 1, 1, 12), lt, false),
      instancias(new THREE.IcosahedronGeometry(1, 1), fr, true),
    ];
  }, []);
  const piso = useMemo(() => {
    const t = textura(256, 256, (c) => {
      c.fillStyle = "#ece6d8";
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = "#d3cab4";
      c.fillRect(0, 0, 128, 128);
      c.fillRect(128, 128, 128, 128);
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(9, 9);
    return t;
  }, []);
  return (
    <>
      <color attach="background" args={["#f2e3bd"]} />
      <hemisphereLight args={["#ffffff", "#a98e66", 1.9]} />
      <directionalLight position={[-4, 7, 5]} intensity={1.7} color="#ffe2ad" castShadow shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-bias={-0.0006} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={piso} roughness={0.6} />
      </mesh>
      {([[[0, 2.2, -7], 0], [[-7, 2.2, 0], Math.PI / 2], [[7, 2.2, 0], -Math.PI / 2], [[0, 2.2, 7.5], Math.PI]] as [V3, number][]).map(([p, giro]) => (
        <group key={giro} position={p} rotation={[0, giro, 0]}>
          <mesh receiveShadow>
            <planeGeometry args={[15, 4.4]} />
            <meshStandardMaterial color="#f6dc9c" />
          </mesh>
          <Caixa p={[0, -1.7, 0.03]} s={[15, 1, 0.05]} cor="#4f9b74" />
          <Caixa p={[0, 1.15, 0.05]} s={[15, 0.3, 0.06]} cor="#d9745c" />
        </group>
      ))}
      <Placa p={[0, 3.1, -6.9]} texto="MERCADINHO" cor="#2f7153" />
      <Placa p={[-4.6, 3.1, -6.9]} texto="PADARIA" cor="#b4552f" />
      <Placa p={[4.6, 3.1, -6.9]} texto="FRUTAS" cor="#8a3f8e" />
      <Placa p={[-6.9, 2.9, 0]} texto="OFERTAS" cor="#c2353b" giro={Math.PI / 2} />
      <Placa p={[6.9, 2.9, 0]} texto="BEBIDAS" cor="#2f70ad" giro={-Math.PI / 2} />
      {/* geladeiras no fundo */}
      {[-5.4, -3.8, -2.2, -0.6, 1, 2.6, 4.2, 5.8].map((x, i) => (
        <group key={x} position={[x, 0, -6.6]}>
          <Caixa p={[0, 1.1, 0]} s={[1.45, 2.2, 0.6]} cor="#dfe6ea" />
          <Caixa p={[0, 1.15, 0.31]} s={[1.2, 1.85, 0.03]} cor="#9fd2ea" />
          {[0.55, 1.1, 1.65].map((y) =>
            [-0.4, -0.13, 0.14, 0.41].map((dx, j) => (
              <Cil key={`${y}${j}`} p={[dx, y, 0.36]} raio={0.085} h={0.34} cor={CORES[(i + j) % 6]} />
            )),
          )}
        </group>
      ))}
      {gondolas.map((x) => (
        <group key={x}>
          <Caixa p={[x, 1.1, -2.15]} s={[0.14, 2.2, 6.4]} cor="#c9ccd4" />
          {[0.3, 0.8, 1.3, 1.8].map((y) => (
            <Caixa key={y} p={[x, y - 0.02, -2.15]} s={[0.75, 0.05, 6.4]} cor="#b9773c" />
          ))}
        </group>
      ))}
      {/* bancadas de frutas */}
      {[-3, 0, 3].map((x) => (
        <group key={x}>
          <Caixa p={[x, 0.4, 3.3]} s={[1.8, 0.8, 0.95]} cor="#a8703f" />
          <Caixa p={[x, 0.82, 3.3]} s={[1.9, 0.06, 1.05]} cor="#c98a48" />
        </group>
      ))}
      {/* caixa registradora e carrinho */}
      <Caixa p={[5.6, 0.5, 2.6]} s={[0.9, 1, 1.8]} cor="#4f9b74" />
      <Caixa p={[5.6, 1.16, 2.2]} s={[0.4, 0.32, 0.4]} cor="#3b4048" />
      <group position={[-5.2, 0, 2.4]}>
        <Caixa p={[0, 0.65, 0]} s={[0.8, 0.45, 1.1]} cor="#8d9299" />
        <Esfera p={[0, 0.95, 0.1]} raio={0.22} cor="#e8524a" />
        <Caixa p={[0.1, 0.98, -0.25]} s={[0.3, 0.35, 0.22]} cor="#e6c34a" />
        {[-0.3, 0.3].map((dx) =>
          [-0.4, 0.4].map((dz) => <Esfera key={`${dx}${dz}`} p={[dx, 0.09, dz]} raio={0.09} cor="#22242a" />),
        )}
      </group>
      {[-2.8, 0, 2.8].map((x) => (
        <group key={x}>
          <Cil p={[x, 4.1, -1]} raio={0.01} h={1} cor="#444" />
          <Cil p={[x, 3.55, -1]} raio={0.1} raio2={0.34} h={0.22} cor="#f2a03d" />
        </group>
      ))}
      <primitive object={caixas} />
      <primitive object={latas} />
      <primitive object={frutas} />
    </>
  );
};

// [de, até, olhar, abertura]
const ANGULOS: [V3, V3, V3, number][] = [
  [[0.2, 2.3, 7], [0, 2.1, 6], [0, 1.1, -1], 50],
  [[2.8, 1.6, 2.6], [2.8, 1.55, 1.4], [2.6, 1.2, -4], 56],
  [[-6, 3.8, 5], [-5.4, 3.6, 4.6], [0.5, 0.6, 0], 52],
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
const ATENDENTE = { ...PAI, bigode: false, cabelo: "#c9822e" };

export const CenaMercado: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "saturate(1.14)" }}>
      <ThreeCanvas width={width} height={height} shadows flat camera={{ fov: 50, position: [0.2, 2.3, 7] }}>
        <Camera />
        <Mercado />
        <Boneco pos={[2.8, 0, -2.6 + f * 0.012]} vista="frente" passo={f / 4} humor="feliz" />
        <Boneco a={MOCA} pos={[-2.8, 0, -0.6]} vista="tq" />
        <Boneco a={PAI} pos={[0, 0, -3.4 + f * 0.008]} vista="frente" passo={f / 4.5} />
        <Boneco a={ATENDENTE} pos={[6.3, 0, 2.4]} vista="tq" vira />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
