import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Caixa, Cil, Esfera, V3 } from "./cenarios/comum";
import { Vaso } from "./cenarios/detalhes";
import { textura } from "./cenarios/util";
import { Aparencia, Boneco, PAI } from "./personagem/Boneco";

// Sala de aula: um único cenário, visto de três pontos.

const LIVROS = ["#e8626b", "#3f8fd8", "#f2a03d", "#4fb59a", "#8a4f9e", "#e6c34a"];

// Desenho em uma placa plana: detalhe sem peso de geometria.
const Placa: React.FC<{ p: V3; w: number; h: number; giro?: number; desenho: (c: CanvasRenderingContext2D, r: () => number) => void; lw?: number; lh?: number }> = ({
  p, w, h, giro = 0, desenho, lw = 512, lh = 384,
}) => {
  const mapa = useMemo(() => textura(lw, lh, desenho), []);
  return (
    <mesh position={p} rotation={[0, giro, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={mapa} toneMapped={false} />
    </mesh>
  );
};

const quadroNegro = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#2f6b4f";
  c.fillRect(0, 0, 1024, 384);
  c.fillStyle = "#f2f5ee";
  c.font = "bold 68px sans-serif";
  c.fillText("Terça-feira", 60, 90);
  c.font = "52px sans-serif";
  ["2 + 3 = 5", "7 x 4 = 28", "36 : 6 = 6"].forEach((t, i) => c.fillText(t, 70, 180 + i * 72));
  c.strokeStyle = "#f2f5ee";
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(560, 320);
  c.lineTo(760, 90);
  c.lineTo(950, 320);
  c.closePath();
  c.stroke();
};

const mapaMundi = (c: CanvasRenderingContext2D, r: () => number) => {
  c.fillStyle = "#8fcbea";
  c.fillRect(0, 0, 512, 384);
  c.fillStyle = "#86bf5a";
  [[110, 120], [160, 270], [290, 130], [300, 240], [410, 120], [430, 290]].forEach(([x, y]) => {
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(x + (r() - 0.5) * 80, y + (r() - 0.5) * 70, 14 + r() * 24, 0, 7);
      c.fill();
    }
  });
};

const janela = (c: CanvasRenderingContext2D, r: () => number) => {
  const g = c.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, "#6fb6ee");
  g.addColorStop(1, "#dff1ff");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = ["#3f9a2a", "#57b536", "#7ccf44"][i % 3];
    c.beginPath();
    c.arc(r() * 512, 300 + r() * 90, 26 + r() * 34, 0, 7);
    c.fill();
  }
  c.fillStyle = "#fbf6e8";
  [0, 250, 500].forEach((x) => c.fillRect(x, 0, 14, 384));
  [0, 190, 370].forEach((y) => c.fillRect(0, y, 512, 14));
};

const desenhoInfantil = (fundo: string) => (c: CanvasRenderingContext2D, r: () => number) => {
  c.fillStyle = fundo;
  c.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 14; i++) {
    c.fillStyle = LIVROS[i % 6];
    c.beginPath();
    c.arc(60 + r() * 390, 60 + r() * 260, 20 + r() * 40, 0, 7);
    c.fill();
  }
};

const Carteira: React.FC<{ x: number; z: number; i: number }> = ({ x, z, i }) => (
  <group position={[x, 0, z]}>
    <Caixa p={[0, 0.76, 0]} s={[1, 0.07, 0.62]} cor="#e2a662" />
    <Caixa p={[0, 0.66, 0]} s={[0.9, 0.12, 0.54]} cor="#b9773c" />
    {[[-0.43, -0.25], [0.43, -0.25], [-0.43, 0.25], [0.43, 0.25]].map(([a, b]) => (
      <Cil key={`${a}${b}`} p={[a, 0.36, b]} raio={0.025} h={0.72} cor="#5b6472" />
    ))}
    <Caixa p={[-0.18, 0.81, 0]} s={[0.3, 0.035, 0.22]} cor={LIVROS[i % 6]} r={[0, 0.25, 0]} />
    <Cil p={[0.22, 0.81, 0.05]} raio={0.012} h={0.2} cor="#f2c230" r={[Math.PI / 2, 0, 0.6]} />
    {/* cadeira e mochila */}
    <Caixa p={[0, 0.45, 0.55]} s={[0.46, 0.06, 0.42]} cor="#3f8fd8" />
    <Caixa p={[0, 0.78, 0.75]} s={[0.46, 0.42, 0.05]} cor="#3f8fd8" />
    {[-0.2, 0.2].map((a) => (
      <Cil key={a} p={[a, 0.22, 0.55]} raio={0.022} h={0.44} cor="#5b6472" />
    ))}
    {i % 2 === 0 && <Esfera p={[0.62, 0.22, 0.3]} raio={0.19} cor={LIVROS[(i + 2) % 6]} s={[0.8, 1.15, 0.65]} />}
  </group>
);

const Estante: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
    <Caixa p={[0, 0.9, 0]} s={[1.8, 1.8, 0.35]} cor="#a8703f" />
    {[0.3, 0.85, 1.4].map((y, n) =>
      Array.from({ length: 13 }, (_, i) => (
        <Caixa key={`${n}-${i}`} p={[-0.74 + i * 0.12, y + 0.12 - (i % 3) * 0.02, 0.2]} s={[0.08, 0.34 - (i % 3) * 0.04, 0.08]} cor={LIVROS[(i + n * 2) % 6]} />
      )),
    )}
    <Vaso p={[0.6, 1.8, 0]} t={0.55} flor="#ffffff" />
    <Esfera p={[-0.45, 2.05, 0]} raio={0.24} cor="#3f8fd8" />
  </group>
);

const Sala: React.FC = () => {
  const piso = useMemo(() => {
    const t = textura(512, 512, (c, r) => {
      for (let i = 0; i < 12; i++) {
        c.fillStyle = ["#c98d52", "#bd8148", "#d49a5e"][Math.floor(r() * 3)];
        c.fillRect(i * 43, 0, 42, 512);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    return t;
  }, []);
  return (
    <>
      <color attach="background" args={["#f3dca8"]} />
      <hemisphereLight args={["#fff6e6", "#a9794e", 1.7]} />
      {/* sol forte entrando pelas janelas: sombras marcadas */}
      <directionalLight position={[-6, 5, 2.5]} intensity={2.3} color="#ffd596" castShadow shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0006} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={piso} roughness={0.8} />
      </mesh>
      {/* paredes: fundo, esquerda, direita e a de trás */}
      {([[[0, 2, -4], 0], [[-5, 2, 1], Math.PI / 2], [[5, 2, 1], -Math.PI / 2], [[0, 2, 6], Math.PI]] as [V3, number][]).map(([p, giro]) => (
        <group key={giro} position={p} rotation={[0, giro, 0]}>
          <mesh receiveShadow>
            <planeGeometry args={[10, 4]} />
            <meshStandardMaterial color="#f7dfa6" />
          </mesh>
          <Caixa p={[0, -1.5, 0.02]} s={[10, 1, 0.04]} cor="#6fb3a6" />
          <Caixa p={[0, -0.97, 0.05]} s={[10, 0.08, 0.06]} cor="#fbf6e8" />
        </group>
      ))}
      {/* parede do fundo */}
      <Caixa p={[0, 1.95, -3.96]} s={[4.4, 1.75, 0.06]} cor="#a8703f" />
      <Placa p={[0, 1.95, -3.92]} w={4.2} h={1.55} lw={1024} desenho={quadroNegro} />
      <Placa p={[-3.5, 2.1, -3.95]} w={1.7} h={1.25} desenho={mapaMundi} />
      <Placa p={[3.1, 2.3, -3.95]} w={0.8} h={0.62} desenho={desenhoInfantil("#fbf6e8")} />
      <Placa p={[4.05, 2.15, -3.95]} w={0.8} h={0.62} desenho={desenhoInfantil("#d6ecff")} />
      <Placa p={[3.55, 1.45, -3.95]} w={0.8} h={0.62} desenho={desenhoInfantil("#ffe3e3")} />
      <Cil p={[0, 3.35, -3.92]} raio={0.27} h={0.06} cor="#e8524a" r={[Math.PI / 2, 0, 0]} />
      <Cil p={[0, 3.35, -3.89]} raio={0.21} h={0.04} cor="#fbf8f0" r={[Math.PI / 2, 0, 0]} />
      {/* janelas à esquerda, mural à direita */}
      {[-2, 0.6, 3.2].map((z) => (
        <Placa key={z} p={[-4.96, 2.2, z]} w={1.9} h={1.55} giro={Math.PI / 2} desenho={janela} />
      ))}
      {[-1.8, -0.7, 0.4].map((z, i) => (
        <Placa key={z} p={[4.96, 2.2 + (i % 2) * 0.15, z]} w={0.85} h={0.65} giro={-Math.PI / 2} desenho={desenhoInfantil(["#fbf6e8", "#e4f6d8", "#fff0c2"][i])} />
      ))}
      <Placa p={[-2, 2.2, 5.96]} w={2.4} h={1.3} giro={Math.PI} desenho={desenhoInfantil("#e9d3ff")} />
      <Placa p={[2, 2.2, 5.96]} w={1.7} h={1.25} giro={Math.PI} desenho={mapaMundi} />
      <Estante x={4.75} z={2.6} />
      <Estante x={-4.75} z={4.6} />
      <Vaso p={[-4.4, 0, -3.3]} t={1.8} flor="#ffffff" />
      <Vaso p={[4.4, 0, -3.3]} t={1.8} flor="#ffd84a" />
      {/* mesa da professora */}
      <Caixa p={[2.9, 0.82, -2.6]} s={[1.5, 0.08, 0.75]} cor="#8a5a32" />
      <Caixa p={[2.9, 0.4, -2.5]} s={[1.4, 0.76, 0.5]} cor="#a8703f" />
      <Esfera p={[2.5, 0.96, -2.55]} raio={0.1} cor="#e0262b" />
      {[0, 1, 2].map((i) => (
        <Caixa key={i} p={[3.3, 0.9 + i * 0.07, -2.6]} s={[0.4, 0.06, 0.3]} cor={LIVROS[i * 2]} r={[0, i * 0.2, 0]} />
      ))}
      {[-2.6, -0.85, 0.9, 2.65].map((x, c) =>
        [-1.1, 0.55, 2.2].map((z, l) => <Carteira key={`${x}${z}`} x={x} z={z} i={c + l * 4} />),
      )}
    </>
  );
};

const aluno = (blusa: string, sombra: string, cabelo: string): Aparencia => ({ ...PAI, blusa, blusaSombra: sombra, cabelo, bigode: false, calca: "#3d4458" });
const ALUNOS: [number, number, Aparencia][] = [
  [-2.6, -0.55, aluno("#d9486a", "#b03552", "#2b1a14")],
  [0.9, -0.55, aluno("#3f8fd8", "#2f70ad", "#c9822e")],
  [2.65, 1.1, aluno("#8a4f9e", "#6c3b7d", "#17131c")],
  [-0.85, 1.1, aluno("#e6c34a", "#bf9f34", "#6e3b20")],
  [-2.6, 2.75, aluno("#4fb59a", "#3a8f79", "#4a2a18")],
  [0.9, 2.75, aluno("#f2803d", "#c4632a", "#201410")],
];

// Três pontos de vista: [de, até, olhar, abertura].
const ANGULOS: [V3, V3, V3, number][] = [
  [[0.3, 2.3, 5.6], [0.1, 2.1, 4.8], [0, 1.2, -1.5], 48],
  [[-4.5, 2.15, 0.45], [-4.2, 2.05, 0.1], [1.6, 0.8, 0.5], 52],
  [[3.8, 3.3, -3.2], [3.3, 3.1, -3.1], [-0.6, 0.6, 1], 52],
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

export const CenaSala: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ filter: "saturate(1.14)" }}>
      <ThreeCanvas width={width} height={height} shadows flat camera={{ fov: 48, position: [0.3, 2.3, 5.6] }}>
        <Camera />
        <Sala />
        {ALUNOS.map(([x, z, a], i) => (
          <Boneco key={i} a={a} pos={[x, 0, z]} vista="tq" sentado passo={1.1} humor={i % 3 ? undefined : "feliz"} sombra={false} />
        ))}
        {/* Lucas levanta a mão no meio da turma */}
        <Boneco pos={[0.9, 0, 1.1]} vista="tq" sentado humor="feliz" sombra={false} maoD={frame > 30 ? [640, 300] : [600, 560]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
