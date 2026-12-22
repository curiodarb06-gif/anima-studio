import { textura } from "./util";
import { useContext, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Noite, Caixa, Folhagem, Sol, V3 } from "./comum";
import { FundoRedondo } from "./FundoPintado";
import { Modelo, useTextura } from "./modelos";
import { Calcada } from "./detalhes";
import { instancias, Item, semente } from "./util";

// Rua no padrão aprovado: casas 3D detalhadas na frente, árvores em estilo
// desenho (leves) e fundo pintado.

const Bloco: React.FC<{ p: V3; s: V3; cor: string; r?: V3; raio?: number; metal?: number }> = ({ p, s, cor, r, raio = 0.02, metal = 0 }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(raio, Math.min(...s) / 2.2)), [s.join(), raio]);
  return (
    <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow>
      <meshStandardMaterial color={cor} roughness={metal ? 0.3 : 0.8} metalness={metal} />
    </mesh>
  );
};

const Superficie: React.FC<{ tex: string; p: V3; s: V3; metros?: number; cor?: string }> = ({ tex, p, s, metros = 2, cor = "#fff" }) => {
  const t = useTextura(tex, s[0], Math.max(s[1], s[2]), metros);
  return t ? (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial {...t} color={cor} roughness={0.9} />
    </mesh>
  ) : null;
};

// De noite as janelas ficam acesas.
const Janela: React.FC<{ p: V3; venez: string }> = ({ p, venez }) => {
  const noite = useContext(Noite);
  return (
  <group position={p}>
    <Bloco p={[0, 0, 0]} s={[1.02, 1.22, 0.1]} cor="#f3ead6" />
    <mesh position={[0, 0, 0.056]}>
      <planeGeometry args={[0.82, 1.02]} />
      {noite ? <meshBasicMaterial color="#ffd27a" toneMapped={false} fog={false} /> : <meshStandardMaterial color="#5f8fb4" roughness={0.08} metalness={0.5} />}
    </mesh>
    <Bloco p={[0, 0, 0.07]} s={[0.045, 1.02, 0.03]} cor="#f3ead6" />
    <Bloco p={[0, 0.1, 0.07]} s={[0.82, 0.045, 0.03]} cor="#f3ead6" />
    <Bloco p={[0, -0.68, 0.09]} s={[1.24, 0.1, 0.26]} cor="#cfc4ad" />
    <Bloco p={[0, 0.7, 0.05]} s={[1.18, 0.14, 0.16]} cor="#cfc4ad" />
    {[-0.76, 0.76].map((dx) => (
      <group key={dx} position={[dx, 0, 0.03]}>
        <Bloco p={[0, 0, 0]} s={[0.44, 1.2, 0.06]} cor={venez} />
        {Array.from({ length: 7 }, (_, i) => (
          <Bloco key={i} p={[0, -0.45 + i * 0.15, 0.04]} s={[0.36, 0.06, 0.035]} cor={venez} r={[0.5, 0, 0]} />
        ))}
      </group>
    ))}
    <Bloco p={[0, -0.82, 0.18]} s={[0.95, 0.18, 0.2]} cor="#8a4f2c" />
    {[-0.34, -0.11, 0.12, 0.35].map((x, i) => (
      <mesh key={x} position={[x, -0.7, 0.2]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <meshStandardMaterial color={i % 2 ? "#e8526b" : "#58a63a"} flatShading />
      </mesh>
    ))}
  </group>
  );
};

// Letreiro de loja: uma placa pintada, sem peso de geometria.
const Letreiro: React.FC<{ texto: string; p: V3; cor: string }> = ({ texto, p, cor }) => {
  const mapa = useMemo(
    () =>
      textura(512, 128, (c) => {
        c.fillStyle = "#f6ecd2";
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = cor;
        c.fillRect(8, 8, 496, 112);
        c.fillStyle = "#fff6df";
        c.font = "bold 70px sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(texto, 256, 68, 460);
      }),
    [texto, cor],
  );
  return (
    <mesh position={p} castShadow>
      <planeGeometry args={[1.8, 0.45]} />
      <meshBasicMaterial map={mapa} toneMapped={false} />
    </mesh>
  );
};

const Casa: React.FC<{ x: number; z: number; w: number; h: number; tex: string; cor?: string; venez: string; giro?: number; aberta?: number; placa?: string }> = ({
  x, z, w, h, tex, cor, venez, giro = 0, aberta = 0, placa,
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
      <Bloco p={[-w * 0.23, 1.18, 0.02]} s={[1.14, 2.22, 0.1]} cor="#f3ead6" />
      {/* interior escuro, visto quando a porta abre */}
      <mesh position={[-w * 0.23, 1.14, 0.075]}>
        <planeGeometry args={[0.92, 2.04]} />
        <meshBasicMaterial color="#2a1a14" />
      </mesh>
      {/* folha da porta, presa na dobradiça */}
      <group position={[-w * 0.23 - 0.46, 0, 0.12]} rotation={[0, -aberta * 1.9, 0]}>
        <Bloco p={[0.46, 1.14, 0]} s={[0.92, 2.04, 0.08]} cor={venez} />
        {[0.55, 1.5].map((y) => (
          <Bloco key={y} p={[0.46, y, 0.05]} s={[0.66, 0.66, 0.04]} cor={venez} />
        ))}
        <Bloco p={[0.78, 1.1, 0.1]} s={[0.07, 0.07, 0.07]} cor="#e0b23c" metal={0.8} raio={0.03} />
      </group>
      <Bloco p={[-w * 0.23, 0.07, 0.34]} s={[1.4, 0.14, 0.55]} cor="#bcb3a2" />
      <Bloco p={[-w * 0.23, 2.5, 0.28]} s={[1.4, 0.09, 0.6]} cor="#8a3f2c" r={[0.25, 0, 0]} />
      <Janela p={[w * 0.22, 1.5, 0.03]} venez={venez} />
      {placa && <Letreiro texto={placa} p={[w * 0.2, 2.42, 0.24]} cor={venez === "#efe6d2" ? "#8a3f2c" : venez} />}
      {h > 3.4 && [-0.23, 0.22].map((f) => <Janela key={f} p={[w * f, 3.35, 0.03]} venez={venez} />)}
    </group>
  );
};

export const Carro: React.FC<{ p: V3; cor: string }> = ({ p, cor }) => {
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
    </group>
  );
};

// Árvores e arbustos como nas referências: copas cheias de folhas, claras e
// arredondadas; pinheiros atrás; cercas, flores e objetos para não sobrar vazio.
const COPAS: [number, number, number, number][] = [
  // árvores da calçada: três bolas de folhas cada
  ...[[-9.3, -6.9, 1.15], [-4.1, -6.4, 0.85], [6.4, -6.4, 0.85], [11.4, -6.9, 1.15]].flatMap(
    ([x, z, k]): [number, number, number, number][] => [
      [x, 2.5 * k, z, 0.9 * k], [x - 0.6 * k, 2.05 * k, z + 0.1, 0.6 * k], [x + 0.65 * k, 2.15 * k, z, 0.65 * k],
    ],
  ),
  // mata cheia atrás das casas
  ...Array.from({ length: 22 }, (_, i): [number, number, number, number] => [
    -24 + i * 2.25, 2.6 + ((i * 7) % 5) * 0.55, -12.5 - (i % 3), 1.5 + ((i * 3) % 4) * 0.25,
  ]),
  // arbustos redondos
  ...[-10.4, -8.6, -4.6, -3.4, 0.7, 1.4, 2, 5.6, 6.9, 10.6, 12.4].map((x, i): [number, number, number, number] => [x, 0.42, -6.85, 0.42 + (i % 3) * 0.05]),
];

const Vegetacao: React.FC = () => {
  const [pinheiros, flores, cerca] = useMemo(() => {
    const r = semente(41);
    const pinos: Item[] = [];
    for (let i = 0; i < 20; i++) {
      const x = -23 + i * 2.4 + r() * 1.2;
      const h = 3.6 + r() * 2.4;
      for (let n = 0; n < 4; n++)
        pinos.push({ p: [x, 2 + n * h * 0.2, -15.5 - (i % 2)], s: [h * 0.27 * (1 - n * 0.18), h * 0.4, h * 0.27 * (1 - n * 0.18)], cor: ["#2f7d3a", "#3a9146", "#276b35"][i % 3] });
    }
    const fl: Item[] = [];
    for (let i = 0; i < 700; i++) {
      const perto = i < 450;
      const x = -14 + r() * 28;
      const z = perto ? -7.05 + r() * 0.25 : 5.2 + r() * 1.6;
      fl.push({ p: [x, 0.08 + r() * 0.16, z], s: [0.05, 0.05, 0.05], cor: ["#ffffff", "#ffd84a", "#e8526b", "#b98cf0", "#4f9a34", "#62b83c"][Math.floor(r() * 6)] });
    }
    const ripas: Item[] = [];
    for (let x = -14; x < 14; x += 0.22) {
      // vãos onde ficam as portas das casas
      if ([-13, -7.5, -2.5, 2.9, 7.9, 13.1].some((porta) => Math.abs(x - porta) < 0.75)) continue;
      ripas.push({ p: [x, 0.34, -6.55], s: [0.09, 0.68, 0.035], cor: "#f7f1e2" });
      ripas.push({ p: [x + 0.11, 0.46, -6.57], s: [0.23, 0.07, 0.025], cor: "#e8dfc9" });
    }
    return [
      instancias(new THREE.ConeGeometry(1, 1, 9), pinos, false),
      instancias(new THREE.IcosahedronGeometry(1, 0), fl, false),
      instancias(new THREE.BoxGeometry(1, 1, 1), ripas),
    ];
  }, []);
  return (
    <>
      <Folhagem copas={COPAS} troncos={false} />
      {[[-9.3, -6.9], [-4.1, -6.4], [6.4, -6.4], [11.4, -6.9]].map(([x, z]) => (
        <mesh key={x} position={[x, 0.9, z]} castShadow>
          <cylinderGeometry args={[0.1, 0.17, 1.8, 10]} />
          <meshStandardMaterial color="#8a5a32" roughness={1} />
        </mesh>
      ))}
      <primitive object={pinheiros} />
      <primitive object={flores} />
      <primitive object={cerca} />
      {/* caixas de correio e lixeiras */}
      {[-5.4, 1.9, 10].map((x) => (
        <group key={x} position={[x, 0, -5.55]}>
          <Bloco p={[0, 0.5, 0]} s={[0.07, 1, 0.07]} cor="#6b4a2c" />
          <Bloco p={[0, 1.08, 0]} s={[0.34, 0.26, 0.46]} cor="#d9483b" raio={0.11} />
        </group>
      ))}
      {[-8, 4.4].map((x) => (
        <group key={x}>
          <Bloco p={[x, 0.42, -5.65]} s={[0.55, 0.84, 0.55]} cor="#3d7d5a" raio={0.12} />
          <Bloco p={[x, 0.89, -5.65]} s={[0.62, 0.12, 0.62]} cor="#2f6247" raio={0.05} />
        </group>
      ))}
    </>
  );
};

const Piso: React.FC<{ tex: string; z: number; w: number; y: number; metros: number; cor?: string }> = ({ tex, z, w, y, metros, cor }) => (
  <Superficie tex={tex} p={[0, y - 0.05, z]} s={[60, 0.1, w]} metros={metros} cor={cor} />
);

export const Rua: React.FC<{ chuva?: boolean; porta?: number; noite?: boolean }> = ({ chuva, porta = 0, noite = false }) => (
  <Noite.Provider value={noite}>
    <Sol pos={[7, 8, 6]} forca={noite ? 0.7 : chuva ? 1.3 : 3.2} cor={noite ? "#8fa8ff" : chuva ? "#dfe8ff" : "#ffe6bd"} ceu={noite ? "#5566aa" : "#d3e8ff"} chao="#8b7a5c" amb={noite ? 0.75 : chuva ? 1.3 : 1.5} area={16} />
    {noite && (
      <>
        {/* lua e luz quente dos postes */}
        <mesh position={[-9, 11, -30]}>
          <circleGeometry args={[1.3, 32]} />
          <meshBasicMaterial color="#fff6d8" toneMapped={false} fog={false} />
        </mesh>
        {[-5, 0, 5].map((x) => (
          <pointLight key={x} position={[x, 3, -1]} color="#ffbe66" intensity={9} distance={8} />
        ))}
      </>
    )}
    {/* fundo pintado dos quatro lados, para qualquer ângulo de câmera */}
    <FundoRedondo chuva={chuva} noite={noite} />
    <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 60]} />
      <meshStandardMaterial color="#5a8a34" roughness={1} />
    </mesh>
    <Piso tex="cobblestone_floor_04" z={3} w={8} y={0} metros={2.2} />
    <Piso tex="asphalt_02" z={-3.1} w={4.2} y={-0.012} metros={3} cor={chuva ? "#9aa4b4" : "#fff"} />
    <Piso tex="cobblestone_floor_04" z={-6.2} w={2} y={0} metros={2.2} />
    {[-1, -5.2].map((z) => (
      <Bloco key={z} p={[0, -0.02, z]} s={[60, 0.08, 0.18]} cor="#d8d2c6" />
    ))}
    {Array.from({ length: 22 }, (_, i) => (
      <Bloco key={i} p={[-21 + i * 2, -0.01, -3.1]} s={[0.9, 0.008, 0.11]} cor="#e9d97e" />
    ))}

    <Casa x={-12} z={-8.2} w={4.2} h={4.2} tex="plastered_wall_02" cor="#a9c7b0" venez="#356b2f" giro={0.2} />
    <Casa x={-6.6} z={-7.8} w={4} h={3} tex="brick_wall_006" venez="#1f6b5a" giro={0.08} placa="MERCADINHO" />
    <Casa x={-1.5} z={-8.4} w={4.4} h={4.4} tex="plastered_wall_02" cor="#f0c98a" venez="#2f5f8f" placa="PADARIA" />
    <Casa x={3.8} z={-7.6} w={3.8} h={3} tex="plastered_wall_02" cor="#c9786a" venez="#efe6d2" placa="LIVRARIA" />
    <Casa x={8.8} z={-8.2} w={4} h={4.2} tex="brick_wall_006" cor="#d9c7b0" venez="#5a3a78" giro={-0.08} />
    <Casa x={14} z={-8} w={4} h={3.2} tex="plastered_wall_02" cor="#9fc0d0" venez="#2f5f8f" giro={-0.2} />

    <Vegetacao />
    <Calcada />
    {/* névoa clara que afasta o que está longe */}
    <fog attach="fog" args={[noite ? "#202a55" : "#e6d9c8", 13, 55]} />
    {/* casas do lado de cá da rua, atrás da câmera dos planos de frente */}
    {[-15, -9, -3, 3, 9, 15].map((x, i) => (
      <Casa key={x} x={x} z={10.5} w={4.4} h={i % 2 ? 4.2 : 3.1} tex={i % 3 ? "plastered_wall_02" : "brick_wall_006"} cor={["#fff", "#f0c98a", "#a9c7b0", "#fff", "#c9786a", "#9fc0d0"][i]} venez={["#1f6b5a", "#2f5f8f", "#356b2f", "#5a3a78", "#efe6d2", "#2f5f8f"][i]} giro={Math.PI} aberta={x === -3 ? porta : 0} />
    ))}
    <Folhagem troncos={false} copas={[-12, -6, 0, 6, 12].map((x): [number, number, number, number] => [x, 0.5, 9.3, 0.6])} />
    {/* calçada, cerca e árvores na frente das casas do lado de cá */}
    <Superficie tex="cobblestone_floor_04" p={[0, 0.01, 7.7]} s={[44, 0.04, 3.4]} metros={1.6} />
    {Array.from({ length: 150 }, (_, i) => -18 + i * 0.24)
      .filter((x) => Math.abs(x + 2) > 1.1)
      .map((x) => (
        <Caixa key={x} p={[x, 0.36, 9]} s={[0.11, 0.72, 0.05]} cor="#f4efe0" />
      ))}
    <Folhagem troncos={false} copas={[-12, -6, 0.2, 6, 12].map((x): [number, number, number, number] => [x, 4.6, 12.6, 2.1])} />
    <Folhagem copas={[-9, 9].map((x): [number, number, number, number] => [x, 2.7, 8.6, 1.1])} />
    {/* casas e árvores fechando as duas pontas da rua */}
    {[-1, 1].map((l) => (
      <group key={l}>
        <Casa x={l * 21} z={-6} w={4.4} h={3.4} tex="plastered_wall_02" cor="#e3b98a" venez="#2f5f8f" giro={-l * Math.PI / 2} />
        <Casa x={l * 21.5} z={-1} w={4} h={4.2} tex="brick_wall_006" venez="#356b2f" giro={-l * Math.PI / 2} />
        <Casa x={l * 21} z={4} w={4.4} h={3} tex="plastered_wall_02" cor="#b9a0c8" venez="#4a3a68" giro={-l * Math.PI / 2} />
        <Folhagem troncos={false} copas={[[l * 23, 4.5, -3.5, 2], [l * 23, 4, 2, 1.8], [l * 19.5, 0.45, -3.4, 0.6], [l * 19.5, 0.45, 1.6, 0.6]]} />
      </group>
    ))}
    <Modelo nome="street_lamp_01" pos={[-3.4, 0, -0.8]} altura={3.8} />
    <Modelo nome="street_lamp_01" pos={[5.2, 0, -5.4]} altura={3.8} />
    <Carro p={[-7.5, 0, -2.2]} cor="#2f6fc0" />
    <Carro p={[7.8, 0, -3.6]} cor="#c8362f" />
  </Noite.Provider>
);

export const Parque: React.FC = () => (
  <>
    <Rua />
    <Folhagem copas={[[-3.6, 2.7, -0.4, 1], [-4.2, 2.2, -0.3, 0.7], [-2.9, 2.3, -0.4, 0.7], [-2.4, 0.4, -0.5, 0.4], [3, 0.42, -0.5, 0.45], [3.7, 0.36, -0.4, 0.36]]} troncos={false} />
    <mesh position={[-3.6, 1, -0.4]}>
      <cylinderGeometry args={[0.11, 0.18, 2, 10]} />
      <meshStandardMaterial color="#8a5a32" />
    </mesh>
  </>
);

export const Banco: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {[0, 1, 2].map((i) => (
      <Bloco key={i} p={[0, 0.46, -0.3 + i * 0.16]} s={[1.9, 0.06, 0.13]} cor="#a8682f" />
    ))}
    {[0.68, 0.88].map((y) => (
      <Bloco key={y} p={[0, y, -0.42]} s={[1.9, 0.14, 0.05]} cor="#b57537" />
    ))}
    {[-0.85, 0.85].map((dx) => (
      <group key={dx}>
        <Bloco p={[dx, 0.23, -0.14]} s={[0.08, 0.46, 0.45]} cor="#2f3a45" />
        <Bloco p={[dx, 0.65, -0.44]} s={[0.07, 0.6, 0.06]} cor="#2f3a45" />
      </group>
    ))}
  </group>
);
