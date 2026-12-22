import { Caixa, Cil, Esfera, V3 } from "./comum";
import { Vaso } from "./detalhes";

// Recheio dos interiores, para nenhuma parte do quadro ficar vazia.
const CORES = ["#e8626b", "#3f8fd8", "#f2a03d", "#4fb59a", "#8a4f9e", "#e6c34a"];

const Livros: React.FC<{ p: V3; n?: number }> = ({ p: [x, y, z], n = 8 }) => (
  <>
    <Caixa p={[x + n * 0.055, y - 0.03, z]} s={[n * 0.11 + 0.2, 0.05, 0.3]} cor="#70421f" />
    {Array.from({ length: n }, (_, i) => (
      <Caixa key={i} p={[x + i * 0.11 + 0.03, y + 0.15 - (i % 3) * 0.02, z]} s={[0.08, 0.3 - (i % 3) * 0.04, 0.2]} cor={CORES[(i * 5) % 6]} />
    ))}
  </>
);

const Relogio: React.FC<{ p: V3 }> = ({ p: [x, y, z] }) => (
  <>
    <Cil p={[x, y, z]} raio={0.24} h={0.05} cor="#e8524a" r={[Math.PI / 2, 0, 0]} />
    <Cil p={[x, y, z + 0.02]} raio={0.19} h={0.05} cor="#fbf8f0" r={[Math.PI / 2, 0, 0]} />
    <Caixa p={[x, y + 0.06, z + 0.05]} s={[0.025, 0.13, 0.01]} cor="#2a1038" />
    <Caixa p={[x + 0.045, y, z + 0.05]} s={[0.1, 0.025, 0.01]} cor="#2a1038" />
  </>
);

const Poster: React.FC<{ p: V3; fundo: string; cor: string }> = ({ p: [x, y, z], fundo, cor }) => (
  <>
    <Caixa p={[x, y, z]} s={[0.56, 0.74, 0.03]} cor={fundo} />
    <Esfera p={[x, y + 0.1, z + 0.03]} raio={0.15} cor={cor} s={[1, 1, 0.15]} />
    <Caixa p={[x, y - 0.2, z + 0.02]} s={[0.38, 0.05, 0.01]} cor="#fbf8f0" />
  </>
);

export const EnfeitesQuarto: React.FC = () => (
  <>
    <Poster p={[-2.55, 2.0, -2.95]} fundo="#2f4f8f" cor="#ffd34d" />
    <Poster p={[-0.35, 1.85, -2.95]} fundo="#d9745c" cor="#fbf8f0" />
    <Relogio p={[0.15, 2.45, -2.93]} />
    <Livros p={[-2.4, 2.75, -2.82]} n={12} />
    <Livros p={[2.35, 2.55, -2.82]} n={7} />
    {/* bola, caixa de brinquedos e mochila no chão */}
    <Esfera p={[0.95, 0.17, -0.9]} raio={0.17} cor="#3f8fd8" />
    <Caixa p={[2.2, 0.18, -0.9]} s={[0.65, 0.36, 0.45]} cor="#f2a03d" />
    <Esfera p={[2.05, 0.44, -0.9]} raio={0.11} cor="#e8626b" />
    <Caixa p={[2.35, 0.45, -0.85]} s={[0.17, 0.17, 0.17]} cor="#4fb59a" r={[0, 0.5, 0]} />
    <Esfera p={[3.6, 0.28, -1.9]} raio={0.27} cor="#8a4f9e" s={[1, 1.15, 0.8]} />
    <Vaso p={[-3.3, 0, -2.3]} t={1.4} flor="#ffffff" />
    <Caixa p={[-3.9, 1, -0.6]} s={[0.7, 2, 1.2]} cor="#a8703f" />
    {[0.6, 1.2, 1.8].map((y) => (
      <Livros key={y} p={[-3.9, y, 0.05]} n={4} />
    ))}
    {/* luminária de teto */}
    <Cil p={[0, 3.4, -1.2]} raio={0.008} h={0.9} cor="#333" />
    <Esfera p={[0, 2.9, -1.2]} raio={0.2} cor="#ffe9b0" />
  </>
);

export const EnfeitesCozinha: React.FC = () => (
  <>
    <Relogio p={[-1.0, 2.35, -2.93]} />
    {/* azulejos, utensílios pendurados e prateleira */}
    {Array.from({ length: 22 }, (_, i) =>
      [1.1, 1.3].map((y, j) => (
        <Caixa key={`${i}-${j}`} p={[-2.3 + i * 0.21, y, -2.97]} s={[0.19, 0.18, 0.02]} cor={(i + j) % 2 ? "#e8f1ee" : "#b9d8d0"} />
      )),
    )}
    <Caixa p={[1.35, 1.72, -2.94]} s={[0.9, 0.03, 0.03]} cor="#8d8f96" />
    {[0, 1, 2, 3].map((i) => (
      <group key={i}>
        <Caixa p={[1.05 + i * 0.2, 1.57, -2.91]} s={[0.025, 0.28, 0.025]} cor="#8d8f96" />
        <Esfera p={[1.05 + i * 0.2, 1.42, -2.91]} raio={0.06} cor={i % 2 ? "#c9ccd4" : "#70421f"} s={[1, 1.2, 0.4]} />
      </group>
    ))}
    <Livros p={[-2.35, 1.72, -2.82]} n={9} />
    <Cil p={[-0.55, 1.06, -2.55]} raio={0.13} h={0.2} cor="#e8524a" />
    <Cil p={[-0.55, 1.19, -2.55]} raio={0.03} h={0.07} cor="#2a1038" />
    <Caixa p={[0.75, 1.0, -2.55]} s={[0.55, 0.05, 0.35]} cor="#c98a48" />
    <Esfera p={[0.66, 1.09, -2.55]} raio={0.09} cor="#e8b068" s={[1.6, 0.8, 1]} />
    <Vaso p={[2.05, 0.96, -2.7]} t={0.55} flor="#ffd84a" />
    <Cil p={[-2.6, 0.3, -1]} raio={0.24} h={0.6} cor="#3d7d5a" />
    <Caixa p={[0.2, 0.008, -0.2]} s={[2.4, 0.012, 1.3]} cor="#d9745c" />
    <Quadrinho p={[-2.6, 2.2, -2.95]} />
  </>
);

const Quadrinho: React.FC<{ p: V3 }> = ({ p }) => <Poster p={p} fundo="#4f8f86" cor="#e0262b" />;

export const EnfeitesCafe: React.FC = () => (
  <>
    <Relogio p={[1.0, 2.55, -2.93]} />
    <Poster p={[0.55, 1.8, -2.95]} fundo="#2f3a34" cor="#e8b068" />
    {/* cardápio riscado a giz */}
    {[0, 1, 2].map((i) => (
      <Caixa key={i} p={[-1.35 + (i % 2) * 0.15, 3.05 - i * 0.14, -2.9]} s={[1.1 - (i % 2) * 0.2, 0.035, 0.01]} cor="#e8e2d4" />
    ))}
    {/* mesas, cadeiras e plantas ao redor */}
    {[[-3.2, -1.6], [3.2, -1.7]].map(([x, z]) => (
      <group key={x}>
        <Cil p={[x, 0.72, z]} raio={0.42} h={0.06} cor="#70421f" />
        <Cil p={[x, 0.36, z]} raio={0.05} h={0.7} cor="#333" />
        <Cil p={[x, 0.82, z]} raio={0.07} h={0.13} cor="#ffffff" />
        <Caixa p={[x + 0.65, 0.45, z]} s={[0.42, 0.06, 0.42]} cor="#c2444c" />
        <Caixa p={[x + 0.86, 0.75, z]} s={[0.05, 0.6, 0.42]} cor="#c2444c" />
      </group>
    ))}
    <Vaso p={[-3.7, 0, -2.5]} t={1.7} flor="#ffffff" />
    <Vaso p={[3.9, 0, -2.5]} t={1.7} flor="#ffd84a" />
    {[0.7, 1.05, 1.4].map((x, i) => (
      <group key={x}>
        <Cil p={[x, 1.02, -1.0]} raio={0.07} h={0.11} cor={CORES[i]} />
      </group>
    ))}
  </>
);
