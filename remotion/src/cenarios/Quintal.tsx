import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { instancias, Item, pedras, semente, textura } from "./util";

// Cenário reutilizável: quintal com casa de pedra, galpão, varal, árvores,
// pinheiros e montanhas. Escala: 1 unidade = 1 metro, chão em y = 0.

const VERDES = ["#2c7d18", "#3f9a1f", "#57b526", "#7ccf30", "#a6e445"];

// Um tufo de folhas pontudas desenhado uma vez e repetido milhares de vezes.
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
        c.strokeStyle = "#a0a0a0";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-26, 0);
        c.lineTo(26, 0);
        c.stroke();
        c.restore();
      }
    }),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

// Copa de árvore/arbusto feita de muitas folhas facetadas.
const copa = (
  lista: Item[],
  r: () => number,
  [x, y, z]: [number, number, number],
  raio: number,
  qtd: number,
) => {
  for (let i = 0; i < qtd; i++) {
    const u = r() * 2 - 1;
    const a = r() * Math.PI * 2;
    const k = 0.75 + r() * 0.3;
    const q = Math.sqrt(1 - u * u);
    const t = raio * (0.24 + r() * 0.14);
    // Folhas de cima mais claras: dá volume à copa.
    const tom = Math.min(4, Math.max(0, Math.floor((u + 1) * 2 + r() * 1.5 - 0.5)));
    lista.push({
      p: [x + q * Math.cos(a) * raio * k, y + u * raio * k * 0.85, z + q * Math.sin(a) * raio * k],
      s: [t, t, t],
      r: [(r() - 0.5) * 1.4, (r() - 0.5) * 1.4, r() * 6],
      cor: VERDES[tom],
    });
  }
};

const Vegetacao: React.FC = () => {
  const meshes = useMemo(() => {
    const r = semente(11);
    const folhas: Item[] = [];
    // Árvores redondas
    const arvores: [number, number, number, number][] = [
      [-3.4, 2.5, -7.5, 1.5], [-1.2, 3.0, -8, 1.8], [0.4, 2.3, -7, 1.2],
      [-7.5, 3.2, -8, 2.0], [5.6, 2.8, -6.5, 1.5], [8.2, 3.4, -8, 2.0], [7.0, 4.2, -4.5, 1.3],
    ];
    arvores.forEach(([x, y, z, raio]) => copa(folhas, r, [x, y, z], raio, 750));
    // Arbustos
    [-4.4, -2.9, -1.3, 0.5, 2.1, 3.6, 5.0].forEach((x) =>
      copa(folhas, r, [x + r() * 0.3, 0.45, -5.2 - r() * 0.5], 0.55 + r() * 0.15, 320),
    );
    copa(folhas, r, [-2.95, 0.28, -1.7], 0.34, 180);

    const pinhas: Item[] = [];
    for (let i = 0; i < 34; i++) {
      const x = -13 + i * 0.8 + r() * 0.5;
      const z = -10.5 - r() * 3;
      const h = 1.6 + r() * 1.6 + (x > 0 && x < 5 ? 0.9 : 0);
      const cor = ["#1f6b35", "#27803c", "#185c31"][Math.floor(r() * 3)];
      for (let n = 0; n < 4; n++) {
        pinhas.push({
          p: [x, 0.8 + n * h * 0.22, z],
          s: [h * 0.3 * (1 - n * 0.18), h * 0.42, h * 0.3 * (1 - n * 0.18)],
          cor,
        });
      }
    }

    const grama: Item[] = [];
    for (let i = 0; i < 4200; i++) {
      const x = -8 + r() * 16;
      const z = -6 + r() * 11;
      const naTerra = z > 0.3 + Math.sin(x * 1.3) * 0.35 || Math.hypot(x - 0.6, z) < 1.35;
      if (naTerra) continue;
      grama.push({
        p: [x, 0.05, z],
        s: [0.022, 0.09 + r() * 0.1, 0.022],
        r: [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7],
        cor: VERDES[1 + Math.floor(r() * 3)],
      });
    }

    const flores: Item[] = [];
    for (let i = 0; i < 260; i++) {
      const perto = i < 90;
      const x = perto ? -5 + r() * 2 : -7 + r() * 14;
      const z = perto ? -1.5 + r() * 0.5 : -4.5 + r() * 4.5;
      const s = perto ? 0.05 : 0.025;
      flores.push({
        p: [x, perto ? 0.1 + r() * 0.2 : 0.12, z],
        s: [s, s, s],
        cor: perto ? ["#b98cf0", "#d9b8ff", "#ffffff"][i % 3] : ["#ffffff", "#ffe25a"][i % 2],
      });
    }

    // Primeiro plano: canteiros de morango (camada mais próxima da câmera).
    const canteiro: Item[] = [];
    const frutas: Item[] = [];
    [0.35, 1.6, 2.85].forEach((cx, fila) => {
      for (let n = 0; n < 8; n++) {
        const z = 1.6 + n * 0.45;
        const x = cx + n * 0.09 * (fila + 0.5);
        for (let f = 0; f < 44; f++) {
          canteiro.push({
            p: [x + (r() - 0.5) * 0.45, 0.08 + r() * 0.3, z + (r() - 0.5) * 0.35],
            s: [0.2, 0.2, 0.2],
            r: [-1.1 + (r() - 0.5) * 0.9, (r() - 0.5) * 1.2, r() * 6],
            cor: VERDES[1 + Math.floor(r() * 4)],
          });
        }
        for (let f = 0; f < 3; f++) {
          frutas.push({
            p: [x + (r() - 0.5) * 0.55, 0.05 + r() * 0.08, z + (r() - 0.5) * 0.4],
            s: [0.05, 0.068, 0.05],
            cor: "#e0262b",
          });
        }
      }
    });

    const palha: Item[] = [];
    [0.35, 1.6, 2.85].forEach((cx, fila) => {
      for (let n = 0; n < 420; n++) {
        const k = r() * 6.6;
        palha.push({
          p: [cx + k * 0.2 * (fila + 0.5) + (r() - 0.5) * 0.62, 0.025 + r() * 0.02, 1.4 + k * 0.45],
          s: [0.13 + r() * 0.1, 0.008, 0.012],
          r: [0, r() * 3, (r() - 0.5) * 0.2],
          cor: ["#d8b45a", "#c79a45", "#8a5a30", "#6e4526"][Math.floor(r() * 4)],
        });
      }
    });

    const seixos: Item[] = [];
    for (let i = 0; i < 900; i++) {
      const x = -7 + r() * 14;
      const z = 0.4 + r() * 6;
      const t = 0.015 + r() * 0.035;
      seixos.push({
        p: [x, t * 0.3, z],
        s: [t, t * 0.5, t * 0.8],
        r: [0, r() * 3, 0],
        cor: ["#cbb89a", "#b4a085", "#dccbb0", "#8f7c65"][Math.floor(r() * 4)],
      });
    }

    const bola = new THREE.IcosahedronGeometry(1, 0);
    return [
      instancias(new THREE.PlaneGeometry(2, 2), folhas, true, materialFolha()),
      instancias(new THREE.ConeGeometry(1, 1, 9), pinhas, false),
      instancias(new THREE.ConeGeometry(1, 1, 4), grama, false),
      instancias(bola, flores, false),
      instancias(new THREE.PlaneGeometry(1, 1), canteiro, false, materialFolha()),
      instancias(bola, frutas),
      instancias(bola, seixos),
      instancias(new THREE.BoxGeometry(1, 1, 1), palha),
    ];
  }, []);

  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
      {[[-3.4, -7.5], [-1.2, -8], [5.6, -6.5], [8.2, -8], [-7.5, -8]].map(([x, z]) => (
        <mesh key={x} position={[x, 1, z]}>
          <cylinderGeometry args={[0.15, 0.22, 2, 8]} />
          <meshLambertMaterial color="#6b4226" />
        </mesh>
      ))}
    </>
  );
};

const Casa: React.FC = () => {
  const t = useMemo(() => {
    const tons = ["#e3c48d", "#d9b67c", "#ecd29f", "#cfa96f"];
    return {
      parede: pedras("#a98a5c", tons, 9, 14),
      frontao: pedras("#a98a5c", tons, 9, 14, [0.3, 0.45]),
      telha: pedras("#5e4a3a", ["#a58a6c", "#96795c", "#b29877"], 10, 12),
    };
  }, []);
  const frontao = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.8, 0);
    s.lineTo(1.8, 0);
    s.lineTo(0, 1.5);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const inclinacao = Math.atan2(1.5, 1.8);

  return (
    <group position={[-4.55, 0, -1.7]} rotation={[0, 0.55, 0]} scale={1.22}>
      <mesh position={[0, 1.3, -1]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.6, 2]} />
        <meshLambertMaterial map={t.parede} />
      </mesh>
      <mesh geometry={frontao} position={[0, 2.6, 0.001]}>
        <meshLambertMaterial map={t.frontao} />
      </mesh>
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 0.99, 3.34, -0.95]} rotation={[0, 0, -l * inclinacao]}>
          <mesh castShadow>
            <boxGeometry args={[2.62, 0.13, 2.4]} />
            <meshLambertMaterial map={t.telha} />
          </mesh>
          <mesh position={[0, -0.04, 1.22]}>
            <boxGeometry args={[2.66, 0.15, 0.08]} />
            <meshLambertMaterial color="#6d3f20" />
          </mesh>
        </group>
      ))}
      {/* Janela redonda no frontão */}
      <mesh position={[0, 3.15, 0.04]}>
        <circleGeometry args={[0.2, 24]} />
        <meshBasicMaterial color="#8fb6d8" />
      </mesh>
      <mesh position={[0, 3.15, 0.05]}>
        <torusGeometry args={[0.22, 0.045, 8, 24]} />
        <meshLambertMaterial color="#f1e6cf" />
      </mesh>
      <mesh position={[0, 3.15, 0.06]}>
        <boxGeometry args={[0.42, 0.03, 0.02]} />
        <meshLambertMaterial color="#f1e6cf" />
      </mesh>
      <mesh position={[0, 3.15, 0.06]}>
        <boxGeometry args={[0.03, 0.42, 0.02]} />
        <meshLambertMaterial color="#f1e6cf" />
      </mesh>
      {/* Janela com venezianas */}
      <group position={[0.35, 1.45, 0.03]}>
        <mesh>
          <boxGeometry args={[0.95, 1.05, 0.06]} />
          <meshLambertMaterial color="#f4ead2" />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.76, 0.86]} />
          <meshBasicMaterial color="#ffedb0" />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.05, 0.86, 0.02]} />
          <meshLambertMaterial color="#f4ead2" />
        </mesh>
        <mesh position={[0, 0.1, 0.05]}>
          <boxGeometry args={[0.76, 0.05, 0.02]} />
          <meshLambertMaterial color="#f4ead2" />
        </mesh>
        {[-0.72, 0.72].map((x) => (
          <group key={x} position={[x, 0, 0.03]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 1.1, 0.06]} />
              <meshLambertMaterial color="#1f7a68" />
            </mesh>
            {[-0.35, 0.35].map((y) => (
              <mesh key={y} position={[0, y, 0.04]}>
                <boxGeometry args={[0.4, 0.07, 0.03]} />
                <meshLambertMaterial color="#155647" />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, -0.6, 0.08]} castShadow>
          <boxGeometry args={[1.15, 0.1, 0.2]} />
          <meshLambertMaterial color="#d8c295" />
        </mesh>
      </group>
    </group>
  );
};

const Galpao: React.FC = () => {
  const t = useMemo(
    () => ({
      tabua: textura(256, 256, (c, r) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = ["#a8682f", "#96592a", "#b57537"][Math.floor(r() * 3)];
          c.fillRect(i * 32, 0, 32, 256);
          c.fillStyle = "#5c3417";
          c.fillRect(i * 32, 0, 3, 256);
        }
      }),
      telha: pedras("#5e4a3a", ["#b59a74", "#a58a66"], 8, 9),
    }),
    [],
  );
  return (
    <group position={[4.5, 0, -1.2]} rotation={[0, -0.6, 0]} scale={1.2}>
      <mesh position={[0, 1.1, -0.8]} castShadow receiveShadow>
        <boxGeometry args={[2, 2.2, 1.6]} />
        <meshLambertMaterial map={t.tabua} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 0.58, 2.52, -0.75]} rotation={[0, 0, -l * 0.55]} castShadow>
          <boxGeometry args={[1.45, 0.11, 1.95]} />
          <meshLambertMaterial map={t.telha} />
        </mesh>
      ))}
      <mesh position={[-0.2, 0.85, 0.02]}>
        <boxGeometry args={[0.85, 1.7, 0.05]} />
        <meshLambertMaterial color="#7a4521" />
      </mesh>
      {[0.35, 1.35].map((y) => (
        <mesh key={y} position={[-0.2, y, 0.06]}>
          <boxGeometry args={[0.8, 0.1, 0.03]} />
          <meshLambertMaterial color="#4d2b13" />
        </mesh>
      ))}
    </group>
  );
};

const Varal: React.FC = () => {
  const frame = useCurrentFrame();
  const roupas = useMemo(() => {
    const r = semente(5);
    const cores = ["#e8626b", "#3f8fd8", "#2f4f8f", "#f2a03d", "#e9e4da", "#8a4f9e", "#4fb59a", "#e6c34a"];
    return Array.from({ length: 19 }, (_, i) => ({
      x: -2.9 + i * 0.36,
      w: 0.2 + r() * 0.1,
      h: 0.3 + r() * 0.4,
      cor: cores[Math.floor(r() * cores.length)],
      fase: r() * 6,
    }));
  }, []);
  return (
    <group position={[0.4, 0, -4]}>
      {[-3.2, 4.1].map((x) => (
        <mesh key={x} position={[x, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 1.8, 8]} />
          <meshLambertMaterial color="#8a5a2e" />
        </mesh>
      ))}
      <mesh position={[0.45, 1.7, 0]}>
        <boxGeometry args={[7.3, 0.02, 0.02]} />
        <meshLambertMaterial color="#e8dcc0" />
      </mesh>
      {roupas.map((p, i) => (
        <group key={i} position={[p.x, 1.69, 0]} rotation={[Math.sin(frame / 18 + p.fase) * 0.14, 0, 0]}>
          <mesh position={[0, -p.h / 2, 0]} castShadow>
            <boxGeometry args={[p.w, p.h, 0.02]} />
            <meshLambertMaterial color={p.cor} />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[p.w * 1.5, 0.09, 0.015]} />
            <meshLambertMaterial color={p.cor} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const ceu = useMemo(
    () =>
      textura(16, 512, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, "#2f74d0");
        g.addColorStop(0.75, "#a9d8f7");
        g.addColorStop(1, "#d8efff");
        c.fillStyle = g;
        c.fillRect(0, 0, 16, 512);
      }),
    [],
  );
  const montanhas: [number, number, number][] = [
    [-15, 9.5, 7], [-5, 11.5, 7], [6, 12.5, 7.5], [16, 10, 7],
  ];
  // Montanha rochosa: cone com vértices deslocados e neve pintada pela altura.
  const rochas = useMemo(
    () =>
      montanhas.map(([x, h, raio]) => {
        const g = new THREE.ConeGeometry(raio, h, 26, 12).toNonIndexed();
        const p = g.attributes.position;
        const cores: number[] = [];
        const ruido = (a: number, b: number) => {
          const s = Math.sin(a * 12.9 + b * 78.2 + x) * 43758.5;
          return s - Math.floor(s) - 0.5;
        };
        for (let i = 0; i < p.count; i++) {
          const vx = Math.round(p.getX(i) * 100) / 100;
          const vy = Math.round(p.getY(i) * 100) / 100;
          const vz = Math.round(p.getZ(i) * 100) / 100;
          const k = vy > h / 2 - 0.1 ? 0 : 1;
          p.setXYZ(i, vx + ruido(vx, vy) * 1.1 * k, vy + ruido(vy, vz) * 0.7 * k, vz + ruido(vz, vx) * 1.1 * k);
        }
        const cor = new THREE.Color();
        for (let i = 0; i < p.count; i += 3) {
          const alto = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
          cor.set(alto > h * 0.02 + ruido(p.getX(i), alto) * 2.2 ? "#fbfdff" : "#8793ad");
          for (let n = 0; n < 3; n++) cores.push(cor.r, cor.g, cor.b);
        }
        g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
        g.computeVertexNormals();
        return g;
      }),
    [],
  );
  return (
    <>
      <mesh position={[0, 8, -40]}>
        <planeGeometry args={[90, 34]} />
        <meshBasicMaterial map={ceu} fog={false} />
      </mesh>
      {/* Colinas verdes entre as arvores e as montanhas */}
      {[[-11, -19, 9], [1, -22, 11], [12, -18, 8]].map(([x, z, raio]) => (
        <mesh key={x} position={[x, -raio * 0.72, z]} scale={[1.5, 1, 0.6]}>
          <sphereGeometry args={[raio, 32, 20]} />
          <meshLambertMaterial color="#79c23a" />
        </mesh>
      ))}
      {montanhas.map(([x, h], i) => (
        <mesh key={x} geometry={rochas[i]} position={[x, h / 2, -30]}>
          <meshLambertMaterial vertexColors flatShading fog={false} />
        </mesh>
      ))}
      {[[-10, 11], [3, 12.5], [13, 10.5]].map(([x, y], i) => (
        <group key={i} position={[x + frame * 0.004, y, -34]}>
          {[[0, 0, 1], [1.2, -0.2, 0.75], [-1.2, -0.25, 0.7]].map(([dx, dy, s], j) => (
            <mesh key={j} position={[dx, dy, 0]} scale={[s * 1.3, s * 0.7, s]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshBasicMaterial color="#ffffff" fog={false} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
};

const Chao: React.FC = () => {
  const t = useMemo(() => {
    const manchas = (base: string, tons: string[], n: number, raio: number) =>
      textura(
        512,
        512,
        (c, r) => {
          c.fillStyle = base;
          c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < n; i++) {
            c.fillStyle = tons[Math.floor(r() * tons.length)];
            c.beginPath();
            c.arc(r() * 512, r() * 512, 1 + r() * raio, 0, 7);
            c.fill();
          }
        },
        [12, 12],
      );
    return {
      grama: manchas("#6fbf35", ["#63b02d", "#7ecb3e", "#58a128"], 1600, 7),
      terra: manchas("#a98a66", ["#97775a", "#bda27f", "#7d6248", "#d0bc9b"], 2200, 6),
    };
  }, []);
  // Borda ondulada entre o caminho de terra e o gramado.
  const caminho = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-20, -12);
    for (let x = -20; x <= 20; x += 0.25) s.lineTo(x, -(0.3 + Math.sin(x * 1.3) * 0.35));
    s.lineTo(20, -12);
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 40, uv.getY(i) / 40);
    return g;
  }, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshLambertMaterial map={t.grama} />
      </mesh>
      <mesh geometry={caminho} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshLambertMaterial map={t.terra} />
      </mesh>
      <mesh position={[0.6, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.35, 32]} />
        <meshLambertMaterial map={t.terra} />
      </mesh>
    </>
  );
};

export const Quintal: React.FC = () => (
  <>
    <fog attach="fog" args={["#bfe0f5", 16, 48]} />
    <hemisphereLight args={["#cfe6ff", "#8a7a3a", 1.45]} />
    <directionalLight
      position={[2.5, 7, 8]}
      intensity={2.7}
      color="#ffdf9e"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-10}
      shadow-camera-right={10}
      shadow-camera-top={10}
      shadow-camera-bottom={-10}
      shadow-bias={-0.0005}
    />
    <Fundo />
    <Chao />
    <Vegetacao />
    <Casa />
    <Galpao />
    <Varal />
  </>
);
