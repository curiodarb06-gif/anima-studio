import { textura } from "./cenarios/util";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useRef, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Caixa, Cil, Esfera, V3 } from "./cenarios/comum";
import { Cafeteria, Cozinha, Quarto } from "./cenarios/interiores";
import { Banco, Parque, Rua } from "./cenarios/exteriores";
import { instancias, Item, semente } from "./cenarios/util";
import { Modelo } from "./cenarios/modelos";
import { Aparencia, Boneco, HOMEM, LUCAS, PAI, Pose } from "./personagem/Boneco";
import { atuar } from "./personagem/acoes";

const FPS = 30;

const lerp = (f: number, a: number, b: number, de: number, ate: number) =>
  interpolate(f, [a, b], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.ease) });
const reto = (f: number, a: number, b: number, de: number, ate: number) =>
  interpolate(f, [a, b], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Cam = { de: V3; ate?: V3; olha: V3; olhaAte?: V3; fov?: number; fovAte?: number; ini?: number; treme?: number };

const Camera: React.FC<Cam & { dur: number }> = ({ de, ate = de, olha, olhaAte = olha, fov = 38, fovAte = fov, ini = 0, treme = 0, dur }) => {
  const f = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = lerp(f, ini, dur, 0, 1);
  useLayoutEffect(() => {
    const m = (a: V3, b: V3) => a.map((v, i) => v + (b[i] - v) * t) as V3;
    camera.position.set(...m(de, ate));
    camera.lookAt(...m(olha, olhaAte));
    camera.position.x += Math.sin(f * 1.3) * treme;
    camera.position.y += Math.abs(Math.sin(f * 0.9)) * treme;
    camera.fov = fov + (fovAte - fov) * t;
    camera.updateProjectionMatrix();
  });
  return null;
};

// Riscos de vento para as corridas.
const Vento: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        {Array.from({ length: 34 }, (_, i) => {
          const y = (i * 397) % 1080;
          // o meio do quadro fica livre para o personagem
          const meio = y > 260 && y < 820;
          const x = 1920 - ((f * (70 + (i % 5) * 14) + i * 463) % 2900);
          return <rect key={i} x={x} y={y} width={180 + (i % 4) * 90} height={3 + (i % 3) * 2} rx={3} fill="#fff" opacity={meio ? 0.18 : 0.55} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Plano: React.FC<{ cam: Cam; dur: number; children: React.ReactNode; real?: boolean; vento?: boolean }> = ({ cam, dur, children, real, vento }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {/* nas externas, cores um pouco mais quentes e vivas */}
      <AbsoluteFill style={{ filter: real ? "saturate(1.14) sepia(0.08) contrast(1.03)" : "brightness(1.1) saturate(1.2)" }}>
        <ThreeCanvas width={width} height={height} shadows flat={!real} camera={{ fov: cam.fov ?? 38, position: cam.de }}>
          <Camera {...cam} dur={dur} />
          {children}
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(25,8,45,0.32) 100%)" }} />
      {vento && <Vento />}
    </AbsoluteFill>
  );
};

type P = { dur: number };

// Pessoas e coisas paradas no tempo.
const Pessoa: React.FC<{ pos: V3; a: Aparencia; vira?: boolean } & Pose> = (p) => <Boneco vista="tq" passo={1.1} {...p} />;
const roupa = (blusa: string, sombra: string, cabelo: string): Aparencia => ({
  ...PAI, blusa, blusaSombra: sombra, cabelo, bigode: false, calca: "#3d4458",
});
const P1 = roupa("#d9486a", "#b03552", "#2b1a14");
const P2 = roupa("#3f8fd8", "#2f70ad", "#c9822e");
const P3 = roupa("#8a4f9e", "#6c3b7d", "#17131c");
const P4 = roupa("#e6c34a", "#bf9f34", "#6e3b20");

// Cachorro desenhado no mesmo traço dos personagens; sempre de frente para a câmera.
let desenhoCao: THREE.CanvasTexture | null = null;
const pintarCao = () =>
  (desenhoCao ??= textura(512, 384, (c) => {
    c.lineJoin = c.lineCap = "round";
    const forma = (cor: string, caminho: () => void) => {
      c.beginPath();
      caminho();
      c.fillStyle = cor;
      c.strokeStyle = "#2a1038";
      c.lineWidth = 10;
      c.fill();
      c.stroke();
    };
    const oval = (x: number, y: number, rx: number, ry: number, cor: string, giro = 0) => forma(cor, () => c.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2));
    oval(78, 150, 62, 18, "#c98a48", 0.7); // rabo
    [[120, 290, 0.8], [330, 296, -0.8]].forEach(([x, y, a]) => oval(x, y, 62, 22, "#a96f36", a));
    oval(220, 225, 135, 78, "#d79a55");
    [[165, 300, 0.95], [378, 276, -0.55]].forEach(([x, y, a]) => oval(x, y, 62, 23, "#d79a55", a));
    forma("#e0262b", () => c.ellipse(310, 205, 26, 68, 0.45, 0, Math.PI * 2)); // coleira
    oval(352, 135, 86, 80, "#d79a55");
    oval(292, 112, 30, 62, "#8a5524", 0.5);
    oval(423, 165, 56, 40, "#f6e0bd");
    oval(465, 148, 17, 14, "#2a1038");
    [[345, 118], [397, 110]].forEach(([x, y]) => {
      oval(x, y, 17, 22, "#ffffff");
      oval(x + 5, y + 3, 7, 10, "#2a1038");
    });
    forma("#ff6f8a", () => c.ellipse(420, 208, 19, 30, -0.2, 0, Math.PI * 2)); // língua
  }));

const Cachorro: React.FC<{ pos: V3 }> = ({ pos }) => {
  const camera = useThree((s) => s.camera);
  const grupo = useRef<THREE.Group>(null);
  const mapa = useMemo(pintarCao, []);
  useLayoutEffect(() => {
    if (grupo.current) grupo.current.rotation.y = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]);
  });
  return (
    <group ref={grupo} position={pos}>
      <mesh rotation={[0, 0, 0.22]} castShadow>
        <planeGeometry args={[1.6, 1.2]} />
        <meshBasicMaterial map={mapa} alphaTest={0.5} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Gotas suspensas: paradas no ar, a paralaxe vem só da câmera.
const Gotas: React.FC<{ n?: number; area?: [number, number, number]; centro?: V3; tam?: number }> = ({
  n = 1100, area = [16, 6, 12], centro = [0, 3, -2], tam = 1,
}) => {
  const mesh = useMemo(() => {
    const r = semente(9);
    const itens: Item[] = [];
    for (let i = 0; i < n; i++) {
      const s = (0.008 + r() * 0.009) * tam;
      itens.push({
        p: [centro[0] + (r() - 0.5) * area[0], centro[1] + (r() - 0.5) * area[1], centro[2] + (r() - 0.5) * area[2]],
        s: [s, s * 2.3, s],
        cor: ["#ffffff", "#cfeaff", "#a9d4f5"][i % 3],
      });
    }
    return instancias(new THREE.SphereGeometry(1, 10, 8), itens, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85 }));
  }, []);
  return <primitive object={mesh} />;
};

// 1. Acorda e se senta na cama. Três planos curtos, com a câmera sempre em movimento
// (ritmo medido nas referências: cortes a cada ~2,4 s, poses seguradas e um detalhe).
const Cobertor: React.FC = () => (
  <>
    <Caixa p={[-0.48, 0.66, -1.5]} s={[1.22, 0.24, 1.34]} cor="#4f6fd0" />
    <Caixa p={[-1.04, 0.73, -1.42]} s={[0.16, 0.2, 1.3]} cor="#f6f1e6" />
  </>
);

const Despertador: React.FC<{ toca: boolean }> = ({ toca }) => {
  const f = useCurrentFrame();
  const treme = toca ? Math.sin(f * 2.6) * 0.09 : 0;
  return (
    <group rotation={[0, -0.25, treme]}>
      <ambientLight intensity={1.3} />
      <directionalLight position={[-2, 3, 4]} intensity={1.8} />
      {[-0.55, 0.55].map((x) => (
        <group key={x}>
          <Esfera p={[x, 0.82, 0]} raio={0.3} cor="#e0442b" s={[1, 0.75, 0.8]} />
          <Cil p={[x * 0.8, -0.92, 0]} raio={0.09} h={0.34} cor="#7a2417" r={[0, 0, x * 0.9]} />
        </group>
      ))}
      <mesh position={[0, 0, -0.2]}>
        <circleGeometry args={[1.01, 96]} />
        <meshBasicMaterial color="#2a1038" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.34, 96]} />
        <meshStandardMaterial color="#e0442b" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.175]}>
        <circleGeometry args={[0.81, 96]} />
        <meshBasicMaterial color="#2a1038" />
      </mesh>
      <mesh position={[0, 0, 0.19]}>
        <circleGeometry args={[0.77, 96]} />
        <meshBasicMaterial color="#fff6e2" />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <Caixa key={i} p={[Math.sin((i * Math.PI) / 6) * 0.64, Math.cos((i * Math.PI) / 6) * 0.64, 0.22]} s={[0.05, 0.05, 0.02]} cor="#2a1038" />
      ))}
      <group position={[0, 0, 0.24]} rotation={[0, 0, -3.66]}>
        <Caixa p={[0, 0.2, 0]} s={[0.09, 0.42, 0.03]} cor="#2a1038" />
      </group>
      <Caixa p={[0, 0.28, 0.25]} s={[0.055, 0.6, 0.03]} cor="#2a1038" />
      <Esfera p={[0, 0, 0.28]} raio={0.08} cor="#2a1038" />
    </group>
  );
};

const Acorda: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const corte1 = 72; // 2,4 s
  const corte2 = 146; // 4,85 s
  if (f < corte1)
    return (
      <Plano dur={corte1} cam={{ de: [0.3, 2.15, 1.3], ate: [-0.55, 1.75, 0.45], olha: [-1.3, 1.05, -1.6], olhaAte: [-1.45, 1.15, -1.6], fov: 36 }}>
        <Quarto />
        <Boneco pos={[-1.45, 0.02, -1.55]} vista="frente" sentado sombra={false} humor={f < 40 ? "dormindo" : "sono"} cabeca={[0, f < 40 ? 30 : lerp(f, 40, 52, 30, 0)]} giraCabeca={f < 40 ? -0.16 : lerp(f, 40, 52, -0.16, 0)} respira={Math.round(Math.sin(f / 9) * 5)} />
        <Cobertor />
      </Plano>
    );
  if (f < corte2) {
    const q = atuar("cansado", (f - corte1) / FPS);
    return (
      <Plano dur={corte2} cam={{ ini: corte1, de: [-2.7, 1.35, 0.55], ate: [-2.1, 1.45, 0.7], olha: [-1.35, 1.3, -1.6], fov: 40 }}>
        <Quarto />
        <Boneco {...q.pose} pos={[-1.45, 0.3, -1.55]} sentado sombra={false} />
        <Cobertor />
      </Plano>
    );
  }
  const k = lerp(f, corte2, dur, 0, 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(11px)" }}>
        <Plano dur={dur} cam={{ de: [-0.4, 1.5, 0.6], olha: [-1.6, 1.1, -2], fov: 34 }}>
          <Quarto />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill>
        <Plano dur={dur} cam={{ de: [0, 0, 5], olha: [0, 0, 0], fov: 30 }}>
          <group scale={1 + k * 0.12} position={[0, -0.05, 0]}>
            <Despertador toca={f > corte2 + 6} />
          </group>
        </Plano>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 2. Close: "isso aconteceu com Lucas".
const Lucas: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Plano dur={dur} cam={{ de: [0.2, 1.5, 2.6], ate: [0.05, 1.45, 1.9], olha: [0, 1.32, -0.6], fov: 34 }}>
      <Quarto />
      <Boneco pos={[0, 0, -0.6]} vista="frente" humor={f % 46 < 4 ? "dormindo" : "neutro"} respira={Math.round(Math.sin(f / 8) * 5)} />
    </Plano>
  );
};

// 3. Esfrega os olhos e caminha até a cozinha.
const Caminha: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const anda = f > 52;
  const x = -0.6 + reto(f, 52, dur, 0, 2.9);
  const esf = Math.sin(f / 2.2) * 14;
  if (f > 78)
    return (
      <Plano dur={dur} cam={{ ini: 78, de: [x - 2.1, 1.85, 0.55], ate: [x - 1.1, 1.8, 0.5], olha: [3, 0.9, -0.9], fov: 46 }}>
        <Quarto />
        <Boneco pos={[x, 0, -0.2]} vista="costas" passo={(f - 52) / 4.2} />
      </Plano>
    );
  return (
    <Plano dur={dur} cam={{ de: [-0.3, 1.45, 3.6], ate: [1.5, 1.45, 3.8], olha: [-0.5, 1, -0.5], olhaAte: [1.7, 1, -0.5] }}>
      <Quarto />
      {anda ? (
        <Boneco pos={[x, 0, -0.2]} vista="perfil" passo={(f - 52) / 4.2} />
      ) : (
        <Boneco pos={[x, 0, -0.2]} vista="tq" humor="sono" maoE={[440 + esf, 250]} maoD={[540 - esf, 245]} />
      )}
    </Plano>
  );
};

const Vapor: React.FC<{ pos: V3 }> = ({ pos: [x, y, z] }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[x + Math.sin(i * 1.9) * 0.05, y + i * 0.09, z]}>
        <sphereGeometry args={[0.035 + i * 0.008, 12, 10]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55 - i * 0.1} depthWrite={false} />
      </mesh>
    ))}
  </>
);

const PaiParado: React.FC = () => (
  <>
    <Boneco a={PAI} pos={[0.45, 0, -0.5]} escala={1.1} vista="tq" vira maoD={[560, 500]} objeto="xicara" />
    <Vapor pos={[0.04, 1.3, -0.45]} />
  </>
);

// 4. O pai parado com a xícara; Lucas entra.
const PaiCena: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = lerp(f, 30, dur - 4, -3, -1.1);
  if (f > 58)
    return (
      <Plano dur={dur} cam={{ ini: 58, de: [-1.9, 1.75, 1.35], ate: [-1.35, 1.7, 0.95], olha: [0.45, 1.2, -0.6], fov: 40 }}>
        <Cozinha />
        <PaiParado />
        <Boneco pos={[-0.95, 0, 0.1]} vista="costas" sombra={false} />
      </Plano>
    );
  return (
    <Plano dur={dur} cam={{ de: [1.2, 1.7, 3.6], ate: [-0.2, 1.55, 4.1], olha: [0.45, 1.15, -0.8], olhaAte: [-0.3, 1.1, -0.8] }}>
      <Cozinha />
      <PaiParado />
      {f > 30 && <Boneco pos={[x, 0, -0.3]} vista="perfil" passo={f < dur - 4 ? f / 4.5 : undefined} />}
    </Plano>
  );
};

// 5. Detalhe: a mão agarra e puxa a camisa do pai; o tecido estica.
const Puxa: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const chega = lerp(f, 0, 20, 0, 1);
  const puxa = lerp(f, 22, 36, 0, 1) - lerp(f, 56, 66, 0, 0.6) + lerp(f, 66, 72, 0, 0.55);
  const mapa = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1920;
    c.height = 1080;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useMemo(() => {
    const c = (mapa.image as HTMLCanvasElement).getContext("2d")!;
    c.clearRect(0, 0, 1920, 1080);
    c.lineCap = c.lineJoin = "round";
    const forma = (d: string, cor: string) => {
      const p = new Path2D(d);
      c.fillStyle = cor;
      c.fill(p);
      c.lineWidth = 16;
      c.strokeStyle = "#2a1038";
      c.stroke(p);
    };
    const px = 1070 - puxa * 250;
    const py = 620 + puxa * 40;
    // camisa do pai, com a ponta esticada até a mão
    forma(`M 1250 -20 L 1960 -20 L 1960 1100 L 1180 1100 Q 1200 880 1140 ${py + 150} Q 1100 ${py + 40} ${px} ${py + 34} L ${px} ${py - 34} Q 1100 ${py - 50} 1180 ${py - 190} Q 1270 260 1250 -20 Z`, "#3f8f6b");
    c.strokeStyle = "#2f7153";
    c.lineWidth = 14;
    [-150, -60, 70, 165].forEach((d) => {
      c.beginPath();
      c.moveTo(px + 30, py + d * 0.1);
      c.quadraticCurveTo(px + 140, py + d * 0.35, 1180 + puxa * 80, py + d * (0.7 + puxa * 0.5));
      c.stroke();
    });
    [140, 420, 860].forEach((y) => forma(`M 1560 ${y} a 26 26 0 1 0 1 0 Z`, "#e8ded0"));
    // braço e mão do Lucas
    const mx = px - 40 - (1 - chega) * 700;
    const my = py + (1 - chega) * 130;
    forma(`M -60 ${my + 40} L ${mx - 150} ${my - 70} L ${mx - 120} ${my + 120} L -60 ${my + 360} Z`, "#ff8400");
    forma(`M ${mx - 190} ${my - 90} L ${mx - 120} ${my - 100} L ${mx - 84} ${my + 130} L ${mx - 156} ${my + 146} Z`, "#d96400");
    forma(`M ${mx - 120} ${my - 80} Q ${mx - 10} ${my - 130} ${mx + 70} ${my - 56} Q ${mx + 108} ${my - 10} ${mx + 56} ${my + 4} L ${mx + 10} ${my + 6} Q ${mx + 110} ${my + 30} ${mx + 66} ${my + 74} Q ${mx - 10} ${my + 140} ${mx - 100} ${my + 110} Z`, "#fbf8ff");
    c.strokeStyle = "#2a1038";
    c.lineWidth = 12;
    c.stroke(new Path2D(`M ${mx - 40} ${my - 40} q 60 -14 100 18 M ${mx - 46} ${my + 56} q 50 -6 92 16`));
    mapa.needsUpdate = true;
  }, [mapa, chega, puxa]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(9px)" }}>
        <Plano dur={dur} cam={{ de: [-0.6, 1.4, 2], ate: [-0.5, 1.4, 1.8], olha: [-0.2, 1.3, -3] }}>
          <Cozinha />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill>
        <Plano dur={dur} cam={{ de: [0, 0, 5], olha: [0, 0, 0], fov: 30 }}>
          <mesh scale={1 + lerp(f, 0, dur, 0, 0.07)}>
            <planeGeometry args={[4.763, 2.679]} />
            <meshBasicMaterial map={mapa} transparent />
          </mesh>
        </Plano>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 6. Nada acontece; Lucas se assusta.
const Nada: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  if (f > 22)
    return (
      <Plano dur={dur} cam={{ ini: 22, de: [-0.6, 1.4, 1.5], ate: [-0.68, 1.4, 0.95], olha: [-0.72, 1.33, -0.3], fov: 38, fovAte: 32 }}>
        <Cozinha />
        <PaiParado />
        <Boneco pos={[-0.75, 0, -0.3]} vista="frente" humor="assustado" />
      </Plano>
    );
  return (
    <Plano dur={dur} cam={{ de: [-0.3, 1.5, 2.7], ate: [-0.45, 1.5, 2.4], olha: [-0.15, 1.3, -0.6] }}>
      <Cozinha />
      <PaiParado />
      <Boneco pos={[-0.75, 0, -0.3]} vista="tq" humor={f < 16 ? "neutro" : "surpreso"} />
    </Plano>
  );
};

// 7. Corre até a janela; depois, por cima do ombro, a rua congelada.
const NaJanela: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const corte = 62;
  if (f < corte)
    return (
      <Plano dur={corte} cam={{ de: [-0.6, 1.6, 3.7], ate: [0.5, 1.6, 2.6], olha: [0.2, 1.2, -2], olhaAte: [1.2, 1.3, -2.5] }}>
        <Quarto />
        <Boneco pos={[lerp(f, 0, 55, -1.6, 1.3), 0, lerp(f, 0, 55, 0.2, -2.3)]} vista={f < 50 ? "perfil" : "costas"} corre={f < 50} passo={f < 50 ? f / 3 : undefined} humor="assustado" />
      </Plano>
    );
  return (
    <Plano real dur={dur} cam={{ ini: corte, de: [0, 2.3, 5.6], ate: [0.5, 2.4, 4.6], olha: [-0.3, 1.2, -4], fov: 46 }}>
      <Rua />
      <Pessoa a={P1} pos={[-3.2, 0, 0.2]} />
      <Pessoa a={P2} pos={[-0.7, 0, -3]} vira />
      <Pessoa a={P3} pos={[2.6, 0, -6]} />
      <Pessoa a={P4} pos={[1.7, 0, -0.4]} vira objeto="xicara" />
      <Pessoa a={P1} pos={[-4.6, 0, -6]} />
      {/* moldura da janela e Lucas de costas */}
      <group position={[0.48, 2.28, 3.2]} rotation={[-0.14, 0.1, 0]}>
        <Caixa p={[-1.05, 0, 0]} s={[0.14, 2, 0.06]} cor="#f4ead2" />
        <Caixa p={[1.05, 0, 0]} s={[0.14, 2, 0.06]} cor="#f4ead2" />
        <Caixa p={[0, -0.62, 0]} s={[2.4, 0.11, 0.2]} cor="#d8c295" />
        <Caixa p={[0, 0.66, 0]} s={[2.4, 0.11, 0.06]} cor="#f4ead2" />
      </group>
      <Boneco pos={[0.95, 0.55, 2.5]} vista="costas" sombra={false} />
    </Plano>
  );
};

// 8. Cachorro congelado no meio do salto.
const CaoCena: React.FC<P> = ({ dur }) => (
  <Plano real dur={dur} cam={{ de: [-2.8, 0.6, 2.4], ate: [2.2, 1.5, 2.2], olha: [0.1, 1.05, -0.2], fov: 40, fovAte: 32 }}>
    <Rua />
    <Cachorro pos={[0, 1.05, 0]} />
    <Esfera p={[1.2, 1.55, 0]} raio={0.11} cor="#e8f23a" />
    <Pessoa a={P2} pos={[-1.9, 0, -1.6]} maoD={[620, 330]} />
  </Plano>
);

// 9. Gotas de chuva suspensas: Lucas toca uma.
const Chuva: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const perto = f > 44;
  return (
    <Plano
      real
      dur={dur}
      cam={perto
        ? { ini: 44, de: [-0.45, 1.45, 0.75], ate: [-0.2, 1.3, 0.95], olha: [0.1, 1.1, 0], fov: 40, fovAte: 32 }
        : { de: [1.8, 1.7, 3.2], ate: [0.8, 1.55, 2.7], olha: [0.1, 1.25, 0], fov: 36 }}
    >
      <Rua chuva />
      <Boneco pos={[-0.4, 0, 0]} vista="tq" humor="surpreso" maoD={[650, 400]} />
      <Gotas />
      <Gotas n={35} area={[1.8, 1.2, 0.8]} centro={[0.3, 1.3, 0.6]} tam={1.2} />
      <Esfera p={[0.11, 1.08, 0.03]} raio={0.03} cor="#dff3ff" s={[1, 1.9, 1]} />
    </Plano>
  );
};

// 10. Abre a porta de uma casa da própria rua e sai correndo.
const Porta: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const abre = lerp(f, 8, 28, 0, 1);
  const sai = lerp(f, 24, 56, 0, 1);
  // porta da casa em x = -3 do lado de cá (virada para -z)
  const px = -1.99;
  const x = px + reto(f, 56, dur, 0, 2.6);
  return (
    <Plano real dur={dur} cam={{ de: [-0.4, 1.7, 5.4], ate: [0.6, 1.6, 4.4], olha: [-2, 1.3, 10.4], olhaAte: [-0.9, 1.1, 8.6], fov: 44 }}>
      <Rua porta={abre} />
      <directionalLight position={[-2, 5, -7]} intensity={2.2} color="#ffe6bd" />
      <Gotas n={500} centro={[-1, 3, 6]} />
      {f > 22 && (
        <Boneco pos={[x, 0, 10.2 - sai * 2.4]} vista={f < 56 ? "frente" : "perfil"} vira={f >= 56} humor="surpreso" corre={f >= 56} passo={f > 26 ? f / 3 : undefined} />
      )}
    </Plano>
  );
};

// 11. Achou incrível: corre alegre entre as pessoas paradas.
const Incrivel: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = reto(f, 0, dur, -3.5, 2.5);
  if (f > 55)
    return (
      <Plano real dur={dur} cam={{ ini: 55, de: [-2.8, 1.5, 0.3], ate: [0.2, 1.5, 0.1], olha: [3, 1.2, -0.7], olhaAte: [6, 1.2, -0.9], fov: 55, treme: 0.035 }}>
        <Rua />
        <Pessoa a={P1} pos={[-0.2, 0, -0.9]} vira />
        <Pessoa a={P4} pos={[1.9, 0, 0.9]} />
        <Pessoa a={P3} pos={[3.6, 0, -0.5]} vira />
        <Cachorro pos={[2.6, 1.3, -2]} />
      </Plano>
    );
  return (
    <Plano real dur={dur} cam={{ de: [-3, 1.3, 4.6], ate: [2.6, 1.3, 4.6], olha: [-3, 1.2, -1], olhaAte: [2.6, 1.2, -1], fov: 42 }}>
      <Rua />
      <Boneco pos={[x, 0, 0.3]} vista="perfil" corre passo={f / 3} humor="feliz" maoE={[230, 250]} maoD={[620, 230]} />
      <Pessoa a={P1} pos={[-1.6, 0, -0.7]} vira />
      <Pessoa a={P4} pos={[0.9, 0, -0.9]} />
      <Pessoa a={P3} pos={[3.4, 0, -0.5]} vira />
      <Cachorro pos={[0, 1.3, -3]} />
    </Plano>
  );
};

// 12. Na cafeteria, pega um pedaço de bolo.
const Cafe: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = lerp(f, 0, 40, -2.6, -0.75);
  const pegou = f > 62;
  if (f > 70)
    return (
      <Plano dur={dur} cam={{ ini: 70, de: [-0.2, 1.75, 0.1], ate: [-0.1, 1.55, -0.35], olha: [-0.2, 1, -1.15], fov: 42 }}>
        <Cafeteria />
        <Modelo nome="carrot_cake" pos={[-0.2, 0.97, -1.05]} altura={0.2} giro={f / 60} />
        {[-1, 1].map((l) => (
          <group key={l}>
            <Cil p={[-0.2 + l * 0.37, 1.015, -0.735]} raio={0.07} h={0.42} cor="#ff8400" r={[-1.5, 0, l * 0.4]} />
            <Esfera p={[-0.2 + l * 0.29, 1.03, -0.92]} raio={0.09} cor="#fbf8ff" s={[1, 0.8, 1.15]} />
          </group>
        ))}
      </Plano>
    );
  return (
    <Plano dur={dur} cam={{ de: [-0.6, 1.8, 3.6], ate: [0.1, 1.6, 2.7], olha: [-0.4, 1.1, -1], olhaAte: [-0.35, 1.15, -0.8] }}>
      <Cafeteria />
      <Pessoa a={P2} pos={[1.1, 0, -2]} vista="frente" passo={undefined} />
      <Boneco
        pos={[x, 0, -0.55]}
        vista={f < 40 ? "perfil" : "tq"}
        passo={f < 40 ? f / 4 : undefined}
        humor="feliz"
        maoD={f < 40 ? undefined : [lerp(f, 44, 60, 540, 650) - lerp(f, 66, 84, 0, 110), lerp(f, 44, 60, 600, 500) - lerp(f, 66, 84, 0, 30)]}
        objeto={pegou ? "bolo" : undefined}
      />
      {!pegou && <Caixa p={[0.05, 1.08, -0.85]} s={[0.22, 0.12, 0.16]} cor="#c9783a" />}
    </Plano>
  );
};

// 13. Come no banco do parque e percebe algo estranho.
const Come: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const estranha = f > 76;
  const morde = !estranha && Math.sin(f / 7) > 0.3;
  const mao: [number, number] = morde ? [555, 390] : [600, 560];
  return (
    <Plano real dur={dur} cam={{ de: [1, 1.5, 4], ate: estranha ? [0.3, 1.35, 3] : [0.6, 1.45, 3.5], olha: [0, 0.9, 0] }}>
      <Parque />
      <Banco x={0} z={0.55} />
      <Boneco pos={[-0.15, 0, 0.72]} vista="tq" sentado humor={estranha ? "surpreso" : "feliz"} maoD={estranha ? [610, 600] : mao} objeto="bolo" sombra={false} />
      <Pessoa a={P3} pos={[2.8, 0, -0.4]} vira />
    </Plano>
  );
};

// 14. Por trás de Lucas: o homem de casaco preto vem do outro lado da rua.
const Homem: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = reto(f, 0, dur, -6, -1.6);
  if (f > 80)
    return (
      <Plano real dur={dur} cam={{ ini: 80, de: [-0.5, 1.6, 1.6], olha: [0.6, 1.3, -3], fov: 40, fovAte: 22, treme: 0.006 }}>
        <Rua />
        <Boneco a={HOMEM} pos={[0.6, 0, z]} escala={1.12} vista="frente" passo={f / 7} humor="serio" />
      </Plano>
    );
  return (
    <Plano real dur={dur} cam={{ de: [-0.9, 2, 4.4], ate: [-0.3, 1.8, 3.4], olha: [0.3, 1.1, -4], fov: lerp(f, 0, dur, 40, 34) }}>
      <Rua />
      <Banco x={-1.6} z={0.4} />
      <Boneco a={HOMEM} pos={[0.6, 0, z]} escala={1.12} vista="frente" passo={f / 7} humor="serio" />
      <Boneco pos={[-0.95, -0.05, 0.7]} vista="costas" sombra={false} />
      <Pessoa a={P4} pos={[-2.4, 0, -5.6]} />
      <Pessoa a={P1} pos={[3.2, 0, -5.8]} vira />
    </Plano>
  );
};

// 15. Lucas foge e o homem corre atrás.
const Foge: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const parte = 38;
  const x = reto(f, 0, dur, -0.5, 7);
  const xh = f < parte ? -3.3 + reto(f, 0, parte, -0.3, 0) : -3.3 + reto(f, parte, dur, 0, 7.6);
  if (f > 76)
    return (
      <Plano real vento dur={dur} cam={{ ini: 76, de: [x + 2.4, 0.9, 1], ate: [x + 3, 1.2, 1.1], olha: [x - 2, 1.1, 0], fov: 52, treme: 0.03 }}>
        <Rua />
        <Boneco pos={[x, 0, 0.45]} vista="frente" corre passo={f / 2.6} humor="assustado" />
        <Boneco a={HOMEM} pos={[x - 2.6, 0, -0.1]} escala={1.12} vista="frente" corre passo={f / 2.8} humor="serio" />
      </Plano>
    );
  return (
    <Plano real vento={f >= parte} dur={dur} cam={{ treme: 0.012, de: [0.6, 1.2, 4.8], ate: [6, 1.1, 4.4], olha: [-0.9, 1.1, 0], olhaAte: [5.4, 1.1, 0], fov: 42 }}>
      <Rua />
      <Boneco pos={[x, 0, 0.3]} vista="perfil" corre passo={f / 2.6} humor="assustado" />
      <Boneco a={HOMEM} pos={[xh, 0, 0.1]} escala={1.12} vista="perfil" humor="serio" corre={f >= parte} passo={f < parte ? f / 7 : f / 2.8} />
      <Pessoa a={P2} pos={[2, 0, -2.4]} vira />
      <Pessoa a={P3} pos={[5.5, 0, -2.2]} />
      <Pessoa a={P1} pos={[0.2, 0, -1.3]} />
      <Pessoa a={P4} pos={[3.8, 0, -1.2]} vira />
      <Pessoa a={P2} pos={[7.6, 0, -1.4]} />
    </Plano>
  );
};

// Início de cada plano em segundos, alinhado às frases da narração.
const PLANOS: [number, React.FC<P>][] = [
  [0, Acorda], [5.8, Lucas], [8.7, Caminha], [12.8, PaiCena], [16.0, Puxa], [18.7, Nada],
  [20.3, NaJanela], [26.1, CaoCena], [28.8, Chuva], [31.6, Porta], [34.9, Incrivel],
  [38.0, Cafe], [41.6, Come], [45.7, Homem], [50.8, Foge],
];
export const DURACAO = Math.round(55.2 * FPS);

export const VideoLucas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Audio src={staticFile("narracao.mp3")} />
    {PLANOS.map(([ini, Cena], i) => {
      const de = Math.round(ini * FPS);
      const dur = (i + 1 < PLANOS.length ? Math.round(PLANOS[i + 1][0] * FPS) : DURACAO) - de;
      return (
        <Sequence key={i} from={de} durationInFrames={dur}>
          <Cena dur={dur} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export { LUCAS };
