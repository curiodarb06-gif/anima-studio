import { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { instancias, Item, semente, textura } from "./util";

export type V3 = [number, number, number];

// Ligado nas cenas noturnas.
export const Noite = createContext(false);

// Caixas com as quinas arredondadas, para não parecerem blocos. A forma é reaproveitada.
const formas = new Map<string, THREE.BufferGeometry>();
const caixaRedonda = (s: V3) => {
  const chave = s.join();
  let g = formas.get(chave);
  if (!g) {
    const menor = Math.min(...s);
    g = menor < 0.04 ? new THREE.BoxGeometry(...s) : new RoundedBoxGeometry(...s, 2, Math.min(0.05, menor * 0.3));
    formas.set(chave, g);
  }
  return g;
};

export const Caixa: React.FC<{ p: V3; s: V3; cor?: string; map?: THREE.Texture; r?: V3 }> = ({ p, s, cor = "#fff", map, r }) => (
  <mesh geometry={caixaRedonda(s)} position={p} rotation={r} castShadow receiveShadow>
    <meshLambertMaterial color={cor} map={map} />
  </mesh>
);

export const Cil: React.FC<{ p: V3; raio: number; h: number; cor: string; raio2?: number; r?: V3 }> = ({ p, raio, h, cor, raio2, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[raio, raio2 ?? raio, h, 20]} />
    <meshLambertMaterial color={cor} />
  </mesh>
);

export const Esfera: React.FC<{ p: V3; raio: number; cor: string; s?: V3 }> = ({ p, raio, cor, s }) => (
  <mesh position={p} scale={s} castShadow>
    <sphereGeometry args={[raio, 20, 14]} />
    <meshLambertMaterial color={cor} />
  </mesh>
);

export const Sol: React.FC<{ pos?: V3; forca?: number; cor?: string; ceu?: string; chao?: string; amb?: number; area?: number }> = ({
  pos = [3, 7, 7], forca = 2.3, cor = "#ffdf9e", ceu = "#cfe6ff", chao = "#8a7a4a", amb = 1.45, area = 12,
}) => (
  <>
    <hemisphereLight args={[ceu, chao, amb]} />
    <directionalLight
      position={pos}
      intensity={forca}
      color={cor}
      castShadow
      shadow-mapSize={[1536, 1536]}
      shadow-camera-left={-area}
      shadow-camera-right={area}
      shadow-camera-top={area}
      shadow-camera-bottom={-area}
      shadow-bias={-0.0006}
      shadow-normalBias={0.03}
    />
  </>
);

const VERDES = ["#2c7d18", "#3f9a1f", "#57b526", "#7ccf30", "#a6e445"];

const materialFolha = () =>
  new THREE.MeshBasicMaterial({
    map: textura(128, 128, (c, r) => {
      for (let i = 0; i < 9; i++) {
        c.save();
        c.translate(64 + (r() - 0.5) * 56, 64 + (r() - 0.5) * 56);
        c.rotate(r() * 6.3);
        c.fillStyle = ["#ffffff", "#e4e4e4", "#c9c9c9"][i % 3];
        c.beginPath();
        c.moveTo(-30, 0);
        c.quadraticCurveTo(0, -19, 30, 0);
        c.quadraticCurveTo(0, 19, -30, 0);
        c.fill();
        c.restore();
      }
    }),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

// Copas de árvores e arbustos: lista de [x, y, z, raio].
export const Folhagem: React.FC<{ copas: [number, number, number, number][]; troncos?: boolean }> = ({ copas, troncos = true }) => {
  const mesh = useMemo(() => {
    const r = semente(31);
    const itens: Item[] = [];
    copas.forEach(([x, y, z, raio]) => {
      const qtd = Math.round(160 + raio * 340);
      for (let i = 0; i < qtd; i++) {
        const u = r() * 2 - 1;
        const a = r() * Math.PI * 2;
        const k = 0.75 + r() * 0.3;
        const q = Math.sqrt(1 - u * u);
        const t = raio * (0.22 + r() * 0.13);
        const tom = Math.min(4, Math.max(0, Math.floor((u + 1) * 2 + r() * 1.5 - 0.5)));
        itens.push({
          p: [x + q * Math.cos(a) * raio * k, y + u * raio * k * 0.85, z + q * Math.sin(a) * raio * k],
          s: [t, t, t],
          r: [(r() - 0.5) * 1.4, (r() - 0.5) * 1.4, r() * 6],
          cor: VERDES[tom],
        });
      }
    });
    return instancias(new THREE.PlaneGeometry(2, 2), itens, true, materialFolha());
  }, []);
  const noite = useContext(Noite);
  (mesh.material as THREE.MeshBasicMaterial).color.set(noite ? "#4a5f9a" : "#ffffff");
  return (
    <>
      <primitive object={mesh} />
      {troncos &&
        copas
          .filter((c) => c[3] >= 0.9)
          .map(([x, y, z], i) => <Cil key={i} p={[x, y / 2, z]} raio={0.11} raio2={0.18} h={y} cor="#6b4226" />)}
    </>
  );
};

export const Ceu: React.FC<{ topo?: string; baixo?: string; nuvens?: boolean; z?: number }> = ({
  topo = "#2f74d0", baixo = "#d8efff", nuvens = true, z = -45,
}) => {
  const mapa = useMemo(
    () =>
      textura(16, 512, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, topo);
        g.addColorStop(0.8, baixo);
        c.fillStyle = g;
        c.fillRect(0, 0, 16, 512);
      }),
    [topo, baixo],
  );
  return (
    <>
      <mesh position={[0, 12, z]}>
        <planeGeometry args={[140, 50]} />
        <meshBasicMaterial map={mapa} fog={false} />
      </mesh>
      {nuvens &&
        [[-14, 13], [2, 16], [15, 12]].map(([x, y], i) => (
          <group key={i} position={[x, y, z + 3]}>
            {[[0, 0, 1], [1.3, -0.2, 0.75], [-1.3, -0.25, 0.7]].map(([dx, dy, s], j) => (
              <mesh key={j} position={[dx, dy, 0]} scale={[s * 1.4, s * 0.7, s]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color="#ffffff" fog={false} />
              </mesh>
            ))}
          </group>
        ))}
    </>
  );
};

export const Janela: React.FC<{ p: V3; w?: number; h?: number; veneziana?: string; vidro?: string; r?: V3 }> = ({
  p, w = 1, h = 1.1, veneziana, vidro = "#a9d4f0", r,
}) => (
  <group position={p} rotation={r}>
    <Caixa p={[0, 0, 0]} s={[w + 0.14, h + 0.14, 0.06]} cor="#f4ead2" />
    <mesh position={[0, 0, 0.035]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={vidro} />
    </mesh>
    <Caixa p={[0, 0, 0.05]} s={[0.05, h, 0.02]} cor="#f4ead2" />
    <Caixa p={[0, 0, 0.05]} s={[w, 0.05, 0.02]} cor="#f4ead2" />
    <Caixa p={[0, -h / 2 - 0.09, 0.08]} s={[w + 0.34, 0.09, 0.2]} cor="#d8c295" />
    {veneziana &&
      [-1, 1].map((l) => <Caixa key={l} p={[l * (w / 2 + 0.3), 0, 0.02]} s={[0.4, h + 0.1, 0.06]} cor={veneziana} />)}
  </group>
);
