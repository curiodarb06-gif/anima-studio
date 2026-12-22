import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Sol, V3 } from "./cenarios/comum";
import { FundoPintado } from "./cenarios/FundoPintado";
import { Modelo, useTextura } from "./cenarios/modelos";
import { Boneco, HOMEM } from "./personagem/Boneco";

const Bloco: React.FC<{ p: V3; s: V3; cor: string; r?: V3; raio?: number; metal?: number }> = ({ p, s, cor, r, raio = 0.02, metal = 0 }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(raio, Math.min(...s) / 2.2)), [s.join(), raio]);
  return (
    <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow>
      <meshStandardMaterial color={cor} roughness={metal ? 0.3 : 0.8} metalness={metal} />
    </mesh>
  );
};

const Superficie: React.FC<{ tex: string; p: V3; s: V3; metros?: number; cor?: string; r?: V3 }> = ({ tex, p, s, metros = 2, cor = "#fff", r }) => {
  const t = useTextura(tex, s[0], Math.max(s[1], s[2]), metros);
  return t ? (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial {...t} color={cor} roughness={0.9} />
    </mesh>
  ) : null;
};

const Janela: React.FC<{ p: V3; venez: string }> = ({ p: [x, y, z], venez }) => (
  <group position={[x, y, z]}>
    <Bloco p={[0, 0, 0]} s={[1.02, 1.22, 0.1]} cor="#f3ead6" />
    <mesh position={[0, 0, 0.056]}>
      <planeGeometry args={[0.82, 1.02]} />
      <meshStandardMaterial color="#5f8fb4" roughness={0.08} metalness={0.5} />
    </mesh>
    <Bloco p={[0, 0, 0.07]} s={[0.045, 1.02, 0.03]} cor="#f3ead6" />
    <Bloco p={[0, 0.1, 0.07]} s={[0.82, 0.045, 0.03]} cor="#f3ead6" />
    <Bloco p={[0, -0.68, 0.09]} s={[1.24, 0.1, 0.26]} cor="#cfc4ad" />
    <Bloco p={[0, 0.7, 0.05]} s={[1.18, 0.14, 0.16]} cor="#cfc4ad" />
    {[-0.76, 0.76].map((dx) => (
      <group key={dx} position={[dx, 0, 0.03]}>
        <Bloco p={[0, 0, 0]} s={[0.44, 1.2, 0.06]} cor={venez} />
        {Array.from({ length: 9 }, (_, i) => (
          <Bloco key={i} p={[0, -0.48 + i * 0.12, 0.04]} s={[0.36, 0.05, 0.035]} cor={venez} r={[0.5, 0, 0]} />
        ))}
      </group>
    ))}
    {/* floreira */}
    <Bloco p={[0, -0.82, 0.18]} s={[0.95, 0.18, 0.2]} cor="#8a4f2c" />
  </group>
);

const Casa: React.FC<{ x: number; z: number; w: number; h: number; tex: string; cor?: string; venez: string; giro?: number }> = ({
  x, z, w, h, tex, cor, venez, giro = 0,
}) => {
  const agua = 1.45;
  const inc = Math.atan2(agua, w / 2);
  const lado = Math.hypot(agua, w / 2) + 0.35;
  const t = useTextura(tex, 0.5, 0.5, 1);
  const frontao = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, agua);
    return new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false });
  }, [w]);
  return (
    <group position={[x, 0, z]} rotation={[0, giro, 0]}>
      <Superficie tex={tex} cor={cor} p={[0, h / 2, -1.3]} s={[w, h, 2.6]} />
      {t && (
        <mesh geometry={frontao} position={[0, h, -2.6]} castShadow receiveShadow>
          <meshStandardMaterial {...t} color={cor ?? "#fff"} roughness={0.9} />
        </mesh>
      )}
      {[-1, 1].map((l) => (
        <group key={l} position={[l * (w / 4 + 0.08), h + agua / 2 + 0.07, -1.2]} rotation={[0, 0, -l * inc]}>
          <Superficie tex="roof_tiles" p={[0, 0, 0]} s={[lado, 0.14, 3.2]} metros={1.6} />
          <Bloco p={[0, -0.05, 1.63]} s={[lado, 0.2, 0.1]} cor="#f3ead6" />
          <Bloco p={[l * (lado / 2), -0.08, 0]} s={[0.12, 0.14, 3.2]} cor="#8d9299" metal={0.6} raio={0.06} />
        </group>
      ))}
      <Superficie tex="brick_wall_006" p={[w * 0.28, h + agua, -1.8]} s={[0.45, 1.1, 0.45]} metros={1.2} />
      <Superficie tex="cobblestone_floor_04" p={[0, 0.22, 0.04]} s={[w + 0.1, 0.44, 0.08]} metros={1.4} />
      {/* porta com batente, degraus e cobertura */}
      <Bloco p={[-w * 0.23, 1.18, 0.02]} s={[1.14, 2.22, 0.1]} cor="#f3ead6" />
      <Bloco p={[-w * 0.23, 1.14, 0.08]} s={[0.92, 2.04, 0.08]} cor={venez} />
      {[0.55, 1.5].map((y) => (
        <Bloco key={y} p={[-w * 0.23, y, 0.13]} s={[0.66, 0.66, 0.04]} cor={venez} />
      ))}
      <Bloco p={[-w * 0.23 + 0.32, 1.1, 0.18]} s={[0.07, 0.07, 0.07]} cor="#e0b23c" metal={0.8} raio={0.03} />
      <Bloco p={[-w * 0.23, 0.07, 0.34]} s={[1.4, 0.14, 0.55]} cor="#bcb3a2" />
      <Bloco p={[-w * 0.23, 2.5, 0.28]} s={[1.4, 0.09, 0.6]} cor="#8a3f2c" r={[0.25, 0, 0]} />
      <Janela p={[w * 0.22, 1.5, 0.03]} venez={venez} />
      {h > 3.4 && [-0.23, 0.22].map((f) => <Janela key={f} p={[w * f, 3.35, 0.03]} venez={venez} />)}
    </group>
  );
};

// Carro arredondado: perfil extrudado com chanfro.
const Carro: React.FC<{ p: V3; cor: string }> = ({ p, cor }) => {
  const [corpo, vidro] = useMemo(() => {
    const extrudar = (s: THREE.Shape, depth: number, bevel: number) => {
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 32 });
      g.translate(0, 0, -depth / 2);
      return g;
    };
    const c = new THREE.Shape();
    c.moveTo(-1.95, 0.45);
    c.quadraticCurveTo(-2.05, 0.9, -1.7, 0.95);
    c.quadraticCurveTo(-1.25, 1.02, -1.05, 1.05);
    c.bezierCurveTo(-0.7, 1.62, 0.55, 1.68, 0.95, 1.05);
    c.quadraticCurveTo(1.95, 0.95, 2.02, 0.65);
    c.quadraticCurveTo(2.08, 0.38, 1.85, 0.34);
    c.lineTo(1.72, 0.34);
    c.absarc(1.28, 0.34, 0.44, 0, Math.PI, false);
    c.lineTo(-0.82, 0.34);
    c.absarc(-1.26, 0.34, 0.44, 0, Math.PI, false);
    c.lineTo(-1.95, 0.45);
    const v = new THREE.Shape();
    v.moveTo(-0.9, 1.08);
    v.bezierCurveTo(-0.6, 1.52, 0.45, 1.56, 0.78, 1.08);
    v.closePath();
    return [extrudar(c, 1.4, 0.13), extrudar(v, 1.7, 0.015)];
  }, []);
  return (
    <group position={p}>
      <mesh geometry={corpo} castShadow receiveShadow>
        <meshPhysicalMaterial color={cor} roughness={0.25} metalness={0.3} clearcoat={1} />
      </mesh>
      <mesh geometry={vidro}>
        <meshStandardMaterial color="#8fb4cc" roughness={0.05} metalness={0.8} />
      </mesh>
      <Bloco p={[-0.06, 1.3, 0]} s={[0.09, 0.5, 1.74]} cor={cor} metal={0.3} />
      {[-1.26, 1.28].map((x) =>
        [-0.74, 0.74].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.36, z]}>
            <mesh castShadow>
              <torusGeometry args={[0.25, 0.11, 16, 36]} />
              <meshStandardMaterial color="#17181c" roughness={0.9} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.17, 24]} />
              <meshStandardMaterial color="#d5d8de" roughness={0.25} metalness={0.9} />
            </mesh>
          </group>
        )),
      )}
      <Bloco p={[2.08, 0.66, 0.42]} s={[0.1, 0.16, 0.34]} cor="#fff6c8" raio={0.06} />
      <Bloco p={[-2.08, 0.72, 0.42]} s={[0.08, 0.16, 0.3]} cor="#c8242c" raio={0.05} />
      {[-0.3, 0.55].map((x) => (
        <Bloco key={x} p={[x, 0.9, 0.84]} s={[0.2, 0.05, 0.03]} cor="#d5d8de" metal={0.9} />
      ))}
    </group>
  );
};

const Camera: React.FC = () => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(-2.3, 1.9, 4.6);
    camera.lookAt(0.6, 1.45, -4);
  }, [camera]);
  return null;
};

const Faixa: React.FC<{ tex: string; z: number; w: number; y: number; metros: number; cor?: string }> = ({ tex, z, w, y, metros, cor }) => (
  <Superficie tex={tex} p={[0, y - 0.05, z]} s={[50, 0.1, w]} metros={metros} cor={cor} />
);

export const TesteRua: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows="soft" camera={{ fov: 44, position: [-2.3, 1.9, 4.6] }}>
        <Camera />
        <fog attach="fog" args={["#c4ddef", 22, 60]} />
        <Sol pos={[7, 8, 6]} forca={3.4} cor="#ffe6bd" ceu="#d3e8ff" chao="#8b7a5c" amb={1.5} area={16} />
        <Faixa tex="grass_path_2" z={-8.1} w={2} y={-0.004} metros={3} />
        <Faixa tex="cobblestone_floor_04" z={1.8} w={5.6} y={0.1} metros={2.2} />
        <Faixa tex="asphalt_02" z={-3.1} w={4.2} y={0.02} metros={3} />
        <Faixa tex="cobblestone_floor_04" z={-6.2} w={2} y={0.1} metros={2.2} />
        {[-1, -5.2].map((z) => (
          <Bloco key={z} p={[0, 0.07, z]} s={[50, 0.16, 0.18]} cor="#d8d2c6" />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <Bloco key={i} p={[-13 + i * 2, 0.025, -3.1]} s={[0.9, 0.008, 0.11]} cor="#e9d97e" />
        ))}

        <Casa x={-6.6} z={-7.8} w={4} h={3} tex="brick_wall_006" venez="#1f6b5a" giro={0.12} />
        <Casa x={-1.5} z={-8.4} w={4.4} h={4.4} tex="plastered_wall_02" cor="#f0c98a" venez="#2f5f8f" />
        <Casa x={3.8} z={-7.6} w={3.8} h={3} tex="plastered_wall_02" cor="#c9786a" venez="#efe6d2" />
        <Casa x={8.8} z={-8.2} w={4} h={4.2} tex="brick_wall_006" cor="#d9c7b0" venez="#5a3a78" giro={-0.12} />

        <FundoPintado />
        <Casa x={13.4} z={-9.6} w={4} h={3.3} tex="plastered_wall_02" cor="#9fc0d0" venez="#2f5f8f" giro={-0.3} />
        <Modelo nome="tree_small_02" pos={[-4.2, 0, -6.1]} altura={3.4} giro={3} />
        <Modelo nome="tree_small_02" pos={[6.4, 0, -6]} altura={3.2} />
        {[-8.4, -3.6, 0.9, 1.9, 5.9, 10.6].map((x, i) => (
          <Modelo key={x} nome="shrub_03" pos={[x, 0, -7.2]} altura={0.75} giro={i} />
        ))}
        {[-5.6, -5, -2.9, 2.6, 3.2, 7.4].map((x, i) => (
          <Modelo key={x} nome="grass_medium_01" pos={[x, 0.08, -7]} altura={0.3} giro={i} />
        ))}
        <Modelo nome="street_lamp_01" pos={[-3, 0.1, -0.8]} altura={3.8} />
        <Modelo nome="street_lamp_01" pos={[5.2, 0.1, -5.4]} altura={3.8} />
        <Modelo nome="fire_hydrant" pos={[2.5, 0.1, -0.4]} altura={0.75} />
        <Modelo nome="painted_wooden_bench" pos={[2.4, 0.1, -6]} altura={0.95} />
        <Carro p={[1.3, 0.02, -2.6]} cor="#c8362f" />

        <Boneco pos={[-1.35, 0.1, 1.5]} vista="costas" />
        <Boneco a={HOMEM} pos={[-0.7, 0.1, -5.9]} vista="frente" humor="serio" passo={1.1} escala={1.1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
