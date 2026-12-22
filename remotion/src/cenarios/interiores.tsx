import { useMemo } from "react";
import { Caixa, Cil, Esfera, Folhagem, Janela, Sol, V3 } from "./comum";
import { textura } from "./util";
import { Modelo, useTextura } from "./modelos";
import { Aparencia, Boneco, PAI } from "../personagem/Boneco";
import { EnfeitesCafe, EnfeitesCozinha, EnfeitesQuarto } from "./enfeites";

const assoalho = () =>
  textura(512, 512, (c, r) => {
    for (let i = 0; i < 10; i++) {
      c.fillStyle = ["#b57a42", "#a86c36", "#c28950"][Math.floor(r() * 3)];
      c.fillRect(i * 51.2, 0, 51.2, 512);
      c.fillStyle = "#6e431f";
      c.fillRect(i * 51.2, 0, 2, 512);
      c.fillRect(i * 51.2, r() * 512, 51.2, 3);
    }
  }, [3, 3]);

const papel = (base: string, risca: string) => () =>
  textura(256, 256, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = risca;
    for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 16, 256);
  }, [6, 2]);

const Sala: React.FC<{ base: string; risca: string; piso?: "madeira" | "xadrez" }> = ({ base, risca, piso = "madeira" }) => {
  const t = useMemo(
    () => ({
      parede: papel(base, risca)(),
      chao:
        piso === "madeira"
          ? assoalho()
          : textura(256, 256, (c) => {
              for (let i = 0; i < 4; i++)
                for (let j = 0; j < 4; j++) {
                  c.fillStyle = (i + j) % 2 ? "#e9e2d0" : "#b8a98c";
                  c.fillRect(i * 64, j * 64, 64, 64);
                }
            }, [6, 6]),
    }),
    [base, risca, piso],
  );
  const foto = useTextura("wood_floor", 14, 14, 2.4);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        {piso === "madeira" && foto ? <meshStandardMaterial key="foto" {...foto} roughness={0.7} /> : <meshLambertMaterial key="liso" map={t.chao} />}
      </mesh>
      <mesh position={[0, 2, -3]} receiveShadow>
        <planeGeometry args={[14, 4]} />
        <meshLambertMaterial map={t.parede} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 5, 2, 0]} rotation={[0, -l * Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[14, 4]} />
          <meshLambertMaterial map={t.parede} />
        </mesh>
      ))}
      <Caixa p={[0, 0.07, -2.96]} s={[10, 0.14, 0.06]} cor="#f1e6cf" />
    </>
  );
};

const Planta: React.FC<{ p: V3 }> = ({ p }) => <Modelo nome="potted_plant_02" pos={p} altura={0.85} />;

const Quadro: React.FC<{ p: V3; w: number; h: number; cor: string }> = ({ p, w, h, cor }) => (
  <group position={p}>
    <Caixa p={[0, 0, 0]} s={[w, h, 0.05]} cor="#7a4a24" />
    <Caixa p={[0, 0, 0.02]} s={[w - 0.1, h - 0.1, 0.03]} cor={cor} />
    <Esfera p={[w * 0.15, h * 0.1, 0.03]} raio={h * 0.14} cor="#ffd34d" s={[1, 1, 0.1]} />
    <Caixa p={[0, -h * 0.2, 0.04]} s={[w - 0.1, h * 0.25, 0.01]} cor="#4f9a4a" />
  </group>
);

// Cama ao longo da parede, cabeceira à esquerda (x = -2.2).
export const Cama: React.FC = () => (
  <group>
    <Caixa p={[-1.1, 0.25, -1.6]} s={[2.4, 0.3, 1.3]} cor="#8a5530" />
    <Caixa p={[-1.1, 0.48, -1.6]} s={[2.3, 0.18, 1.24]} cor="#f6f1e6" />
    <Caixa p={[-2.35, 0.7, -1.6]} s={[0.14, 1.2, 1.36]} cor="#70421f" />
    <Caixa p={[0.14, 0.45, -1.6]} s={[0.1, 0.7, 1.36]} cor="#70421f" />
    <Esfera p={[-1.95, 0.66, -1.6]} raio={0.3} cor="#ffffff" s={[0.85, 0.45, 1.6]} />
  </group>
);

export const Quarto: React.FC = () => (
  <>
    <Sol pos={[3, 5, 4]} forca={2.5} cor="#ffd9a0" amb={1.8} area={6} />
    <Sala base="#8fbcd4" risca="#9fc9de" />
    <Cama />
    <EnfeitesQuarto />
    {/* parede da direita: porta para a cozinha, quadros e estante */}
    <group position={[4.96, 0, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
      <Caixa p={[0, 1.15, 0]} s={[1.3, 2.3, 0.06]} cor="#f1e6cf" />
      <Caixa p={[0, 1.1, 0.04]} s={[1.08, 2.16, 0.04]} cor="#a8703f" />
      <Esfera p={[0.38, 1.05, 0.1]} raio={0.05} cor="#e0b23c" />
      <Quadro p={[-1.3, 1.7, 0.02]} w={0.7} h={0.55} cor="#ffd9a0" />
      <Caixa p={[1.5, 1.45, 0.14]} s={[1.2, 0.06, 0.3]} cor="#70421f" />
      {["#e8626b", "#3f8fd8", "#f2a03d", "#4fb59a", "#8a4f9e", "#e6c34a"].map((cor, i) => (
        <Caixa key={cor} p={[1.05 + i * 0.16, 1.65, 0.14]} s={[0.1, 0.34 - (i % 3) * 0.04, 0.2]} cor={cor} />
      ))}
    </group>
    <Janela p={[1.35, 1.75, -2.97]} w={1.4} h={1.3} vidro="#c4e6ff" />
    {[-1, 1].map((l) => (
      <group key={l}>
        {[0, 1, 2].map((i) => (
          <Cil key={i} p={[1.35 + l * (0.88 + i * 0.11), 1.6, -2.86]} raio={0.075} h={1.85} cor={i % 2 ? "#d9565a" : "#c2444c"} />
        ))}
      </group>
    ))}
    <Quadro p={[-1.3, 2.05, -2.96]} w={0.9} h={0.65} cor="#8fd0f0" />
    <Modelo nome="painted_wooden_nightstand" pos={[0.62, 0, -2.4]} altura={0.6} />
    <Cil p={[0.55, 0.74, -2.4]} raio={0.04} h={0.28} cor="#d9d2c0" />
    <Cil p={[0.55, 0.96, -2.4]} raio={0.11} raio2={0.19} h={0.22} cor="#ffcf6b" />
    <Cil p={[0.78, 0.66, -2.3]} raio={0.09} h={0.08} cor="#e8524a" r={[Math.PI / 2, 0, 0]} />
    <Modelo nome="painted_wooden_cabinet" pos={[2.9, 0, -2.6]} altura={2.1} />
    <Planta p={[2.3, 0, -1.9]} />
    <Caixa p={[-0.3, 0.008, 0.2]} s={[2.6, 0.012, 1.5]} cor="#d9745c" />
    <Caixa p={[-0.3, 0.016, 0.2]} s={[2.2, 0.012, 1.15]} cor="#eab06a" />
    <Caixa p={[0.3, 0.06, -0.75]} s={[0.3, 0.1, 0.15]} cor="#ffffff" />
    <Modelo nome="painted_wooden_chair_01" pos={[-2.4, 0, 0.6]} altura={0.95} giro={0.9} />
  </>
);

export const Cozinha: React.FC = () => (
  <>
    <Sol pos={[-3, 5, 4]} forca={2.3} cor="#ffe2ad" amb={1.7} area={6} />
    <Sala base="#f2d9a6" risca="#efd196" piso="xadrez" />
    <EnfeitesCozinha />
    <Janela p={[0.2, 1.85, -2.97]} w={1.3} h={1} />
    {/* bancada e armários */}
    <Caixa p={[0.1, 0.45, -2.65]} s={[4.4, 0.9, 0.65]} cor="#4f8f86" />
    <Caixa p={[0.1, 0.93, -2.62]} s={[4.5, 0.07, 0.74]} cor="#e8ded0" />
    {[-1.65, -0.8, 0.05, 0.9, 1.75].map((x) => (
      <group key={x}>
        <Caixa p={[x, 0.45, -2.31]} s={[0.78, 0.76, 0.03]} cor="#5fa298" />
        <Caixa p={[x, 0.7, -2.28]} s={[0.24, 0.04, 0.03]} cor="#e8ded0" />
      </group>
    ))}
    {[-1.75, 1.95].map((x) => (
      <Caixa key={x} p={[x, 2.25, -2.8]} s={[1.3, 0.8, 0.4]} cor="#4f8f86" />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <Cil key={i} p={[-1.6 + i * 0.24, 1.09, -2.7]} raio={0.085} h={0.24 + (i % 2) * 0.08} cor={["#e8626b", "#f2a03d", "#f4f1e8", "#8a4f9e"][i]} />
    ))}
    <Esfera p={[1.4, 1.1, -2.6]} raio={0.17} cor="#c9ccd4" s={[1, 0.85, 1]} />
    <Caixa p={[3, 1, -2.5]} s={[0.95, 2, 0.8]} cor="#e9edf2" />
    <Caixa p={[2.62, 1.3, -2.08]} s={[0.05, 0.5, 0.05]} cor="#8d8f96" />
    <Modelo nome="dining_table" pos={[1.7, 0, -0.9]} altura={0.76} />
    <Modelo nome="painted_wooden_chair_01" pos={[2.55, 0, -0.3]} altura={0.95} giro={-2.2} />
    <Modelo nome="carrot_cake" pos={[1.7, 0.76, -0.9]} altura={0.16} />
    <Planta p={[-2.6, 0, -2]} />
    <Caixa p={[-3.1, 0.55, 0.6]} s={[0.7, 1.1, 0.7]} cor="#8a5530" />
    <Planta p={[-3.1, 1.1, 0.6]} />
    {[-0.9, 1.0].map((x) => (
      <group key={x}>
        <Cil p={[x, 3.1, -1.4]} raio={0.008} h={1} cor="#333" />
        <Cil p={[x, 2.55, -1.4]} raio={0.07} raio2={0.22} h={0.2} cor="#e8524a" />
      </group>
    ))}
  </>
);

const CLIENTE_A: Aparencia = { ...PAI, blusa: "#8a4f9e", blusaSombra: "#6c3b7d", cabelo: "#17131c", bigode: false };
const CLIENTE_B: Aparencia = { ...PAI, blusa: "#4fb59a", blusaSombra: "#3a8f79", cabelo: "#c9822e", bigode: false };

export const Cafeteria: React.FC = () => (
  <>
    <Sol pos={[3, 5, 5]} forca={2.4} cor="#ffd089" amb={1.75} area={6} />
    <Sala base="#b5674a" risca="#bd7254" />
    <EnfeitesCafe />
    <Janela p={[2.6, 1.7, -2.97]} w={1.8} h={1.6} />
    {/* prateleiras com potes */}
    {[1.7, 2.25].map((y) => (
      <group key={y}>
        <Caixa p={[-1.2, y, -2.85]} s={[2.6, 0.06, 0.3]} cor="#70421f" />
        {Array.from({ length: 9 }, (_, i) => (
          <Cil key={i} p={[-2.35 + i * 0.28, y + 0.16, -2.85]} raio={0.085} h={0.24} cor={["#f4ead2", "#4fb59a", "#e6c34a", "#e8626b"][i % 4]} />
        ))}
      </group>
    ))}
    <Caixa p={[-1.2, 2.9, -2.94]} s={[2, 0.55, 0.05]} cor="#2f3a34" />
    {/* balcão com vitrine de bolos */}
    <Caixa p={[0.3, 0.45, -1.2]} s={[3, 0.9, 0.7]} cor="#8a4f2c" />
    <Caixa p={[0.3, 0.93, -1.18]} s={[3.1, 0.07, 0.82]} cor="#efe3cc" />
    {[-0.8, -0.2].map((x, i) => (
      <group key={x}>
        <Cil p={[x, 1.01, -1.1]} raio={0.24} h={0.05} cor="#ffffff" />
        <Cil p={[x, 1.13, -1.1]} raio={0.19} h={0.19} cor={i ? "#7a4326" : "#e8b068"} />
        <Cil p={[x, 1.25, -1.1]} raio={0.2} h={0.05} cor={i ? "#f4ead2" : "#ff8fb3"} />
        <Esfera p={[x, 1.31, -1.1]} raio={0.05} cor="#e0262b" />
      </group>
    ))}
    <Caixa p={[1.35, 1.2, -1.35]} s={[0.5, 0.5, 0.4]} cor="#c9ccd4" />
    <Cil p={[1.35, 1.05, -1.05]} raio={0.06} h={0.1} cor="#ffffff" />
    {[-1.1, 1.9].map((x) => (
      <group key={x}>
        <Cil p={[x, 3.2, -1]} raio={0.008} h={1} cor="#333" />
        <Cil p={[x, 2.65, -1]} raio={0.08} raio2={0.25} h={0.24} cor="#f2a03d" />
      </group>
    ))}
    {/* mesa em primeiro plano */}
    <Cil p={[-2.1, 0.72, 0.9]} raio={0.45} h={0.06} cor="#70421f" />
    <Cil p={[-2.1, 0.36, 0.9]} raio={0.05} h={0.7} cor="#333" />
    <Cil p={[-2, 0.82, 0.9]} raio={0.07} h={0.13} cor="#ffffff" />
    <Planta p={[2.6, 0, -0.4]} />
    {/* clientes nas mesas, para a cafeteria parecer viva */}
    <Boneco a={CLIENTE_A} pos={[-2.55, 0, -1.3]} vista="tq" sentado passo={1.1} sombra={false} humor="feliz" />
    <Boneco a={CLIENTE_B} pos={[2.55, 0, -1.4]} vista="tq" vira sentado passo={1.1} sombra={false} />
  </>
);
