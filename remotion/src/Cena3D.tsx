import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Personagem2D } from "./Personagem2D";

// ---------------------------------------------------------------------------
// Escala real: 1 unidade = 1 metro. Câmera a 6 m, FOV 45°, resolução 1920x1080.
// O personagem tem 1,8 m e fica em z = CHAR_Z, no meio da cena.
// Como o personagem é um SVG 2D, ele é posicionado por projeção de perspectiva:
// altura e posição na tela saem da distância real até a câmera.
// ---------------------------------------------------------------------------

const CAM = { x: 0, y: 0.2, z: 6 };
const FOV = 45;
const W = 1920;
const H = 1080;
const FLOOR_Y = -1.6; // chão em y = -1.6 m
const CHAR_Z = 0.3; // profundidade do personagem
const CHAR_HEIGHT = 1.8; // metros

const focal = H / 2 / Math.tan((FOV * Math.PI) / 360); // pixels
const distCharacter = CAM.z - CHAR_Z;
const projectY = (y: number, d: number) => H / 2 - (y - 0) * (focal / d);
const projectX = (x: number, d: number) => W / 2 + x * (focal / d);

// Posição do personagem na tela, vinda da projeção real.
const feetPx = projectY(FLOOR_Y, distCharacter);
const headPx = projectY(FLOOR_Y + CHAR_HEIGHT, distCharacter);
const charScreenH = feetPx - headPx;
const charScreenX = projectX(0, distCharacter);
// O SVG tem 460 px de altura, com os pés perto de 438 px.
const svgH = (charScreenH * 460) / 438;
const svgW = (svgH * 300) / 460;

// Janelinhas da cidade, posições fixas para o vídeo ser determinístico.
const predios = Array.from({ length: 28 }, (_, i) => ({
  x: -1.4 + (i % 7) * 0.4,
  h: 0.6 + ((i * 37) % 10) / 12,
  luz: (i * 53) % 3 !== 0,
}));

const Quarto: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // Luz do abajur piscando de leve.
  const pisca = 1.1 + Math.sin(frame / 9) * 0.05;
  const avanco = interpolate(frame, [0, durationInFrames], [0, 0.4]);

  return (
    <>
      <color attach="background" args={["#14183a"]} />
      <fog attach="fog" args={["#14183a", 9, 22]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[-2.2, 1.0, -1.0]} intensity={pisca * 5} color="#ffb366" distance={7} />
      <directionalLight position={[2, 4, 3]} intensity={0.4} color="#8fa3ff" />

      {/* Primeiro plano: poste de madeira perto da câmera, para dar profundidade */}
      <mesh position={[-1.6, 0.4, 2.5]}>
        <boxGeometry args={[0.18, 4.0, 0.18]} />
        <meshStandardMaterial color="#5a3b22" />
      </mesh>

      {/* Parede quente ao fundo */}
      <mesh position={[0, 1.2, -3]}>
        <planeGeometry args={[30, 6]} />
        <meshStandardMaterial color="#7a4a3a" />
      </mesh>

      {/* Chão */}
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#3a2a33" />
      </mesh>

      {/* Janela 1,2 m x 1,5 m com cidade noturna */}
      <mesh position={[1.6, 0.6, -2.95]}>
        <planeGeometry args={[2.4, 1.6]} />
        <meshBasicMaterial color="#1c2150" />
      </mesh>
      {predios.map((p, i) => (
        <mesh key={i} position={[1.6 + p.x * 0.5, 0.0 + p.h * 0.3 - 0.2, -2.9]}>
          <boxGeometry args={[0.2, p.h * 0.6, 0.02]} />
          <meshBasicMaterial color={p.luz ? "#ffd27a" : "#2a2f6e"} />
        </mesh>
      ))}

      {/* Cama: 2,0 m de comprimento, 0,9 m de altura até o colchão */}
      <mesh position={[-1.4, FLOOR_Y + 0.25, -1.8]}>
        <boxGeometry args={[1.0, 0.5, 2.0]} />
        <meshStandardMaterial color="#8a6a7a" />
      </mesh>
      <mesh position={[-1.4, FLOOR_Y + 0.52, -1.8]}>
        <boxGeometry args={[0.95, 0.12, 1.9]} />
        <meshStandardMaterial color="#c3a8d8" />
      </mesh>

      {/* Berço de vidro: 0,7 m x 0,7 m, grades a 0,9 m do chão */}
      <mesh position={[1.2, FLOOR_Y + 0.35, -0.9]}>
        <boxGeometry args={[0.7, 0.05, 0.7]} />
        <meshStandardMaterial color="#9fb3d6" transparent opacity={0.5} />
      </mesh>
      {[
        [0.85, 0.85, -0.55],
        [1.55, 0.85, -0.55],
        [0.85, 0.85, -1.25],
        [1.55, 0.85, -1.25],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y + FLOOR_Y - 0.4, z]}>
          <boxGeometry args={[0.03, 0.9, 0.03]} />
          <meshStandardMaterial color="#c9d4ea" />
        </mesh>
      ))}

      {/* Mesa de cabeceira: 0,6 m de altura, abajur de 0,4 m */}
      <mesh position={[-2.3, FLOOR_Y + 0.3, -1.4]}>
        <boxGeometry args={[0.5, 0.6, 0.5]} />
        <meshStandardMaterial color="#5a4030" />
      </mesh>
      <mesh position={[-2.3, FLOOR_Y + 0.8, -1.4]}>
        <cylinderGeometry args={[0.05, 0.05, 0.3, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[-2.3, FLOOR_Y + 1.05, -1.4]}>
        <coneGeometry args={[0.2, 0.25, 16, 1, true]} />
        <meshStandardMaterial color="#ffcc88" emissive="#ffb366" emissiveIntensity={pisca} side={2} />
      </mesh>
    </>
  );
};

export const Cena3D: React.FC = () => {
  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={W}
        height={H}
        camera={{ position: [CAM.x, CAM.y, CAM.z], fov: FOV }}
      >
        <Quarto />
      </ThreeCanvas>

      {/* Personagem 2D na escala real da cena, pela projeção de perspectiva */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: charScreenX - svgW / 2,
            top: headPx - (svgH - charScreenH) / 2,
            width: svgW,
            height: svgH,
          }}
        >
          <Personagem2D />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
