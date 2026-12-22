import { V3, Caixa, Cil, Esfera } from "./comum";

// Objetos pequenos que enchem calçadas e interiores.

export const Vaso: React.FC<{ p: V3; flor?: string; t?: number }> = ({ p, flor = "#e8526b", t = 1 }) => (
  <group position={p} scale={t}>
    <Cil p={[0, 0.17, 0]} raio={0.23} raio2={0.16} h={0.34} cor="#c96a3c" />
    <Cil p={[0, 0.35, 0]} raio={0.25} h={0.05} cor="#d9804d" />
    {[[0, 0.5, 0, 0.19], [-0.13, 0.45, 0.05, 0.13], [0.13, 0.46, 0.03, 0.14]].map(([x, y, z, r], i) => (
      <Esfera key={i} p={[x, y, z]} raio={r} cor={i ? "#469c34" : "#56ad3e"} />
    ))}
    {[[-0.1, 0.62, 0.1], [0.08, 0.68, 0.08], [0.16, 0.54, 0.1], [-0.02, 0.58, 0.18]].map(([x, y, z], i) => (
      <Esfera key={i} p={[x, y, z]} raio={0.045} cor={flor} />
    ))}
  </group>
);

export const Canteiro: React.FC<{ p: V3; w?: number }> = ({ p, w = 1.6 }) => (
  <group position={p}>
    <Caixa p={[0, 0.13, 0]} s={[w, 0.26, 0.45]} cor="#9a6a42" />
    <Caixa p={[0, 0.27, 0]} s={[w + 0.08, 0.05, 0.53]} cor="#b8855a" />
    {Array.from({ length: Math.round(w / 0.17) }, (_, i) => (
      <group key={i} position={[-w / 2 + 0.11 + i * 0.17, 0.33, (i % 2) * 0.1 - 0.05]}>
        <Esfera p={[0, 0, 0]} raio={0.11} cor={i % 2 ? "#4fa53a" : "#3f8f30"} />
        <Esfera p={[0.02, 0.11, 0.04]} raio={0.05} cor={["#ffffff", "#ffd84a", "#e8526b", "#b98cf0"][i % 4]} />
      </group>
    ))}
  </group>
);

export const Hidrante: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cil p={[0, 0.04, 0]} raio={0.19} h={0.08} cor="#a82c24" />
    <Cil p={[0, 0.33, 0]} raio={0.13} h={0.55} cor="#d93a2f" />
    <Esfera p={[0, 0.62, 0]} raio={0.15} cor="#d93a2f" s={[1, 0.75, 1]} />
    <Cil p={[0, 0.75, 0]} raio={0.04} h={0.08} cor="#e8c23c" />
    <Cil p={[0, 0.42, 0]} raio={0.07} h={0.42} cor="#e8c23c" r={[0, 0, Math.PI / 2]} />
  </group>
);

export const Bicicleta: React.FC<{ p: V3; cor?: string; giro?: number }> = ({ p, cor = "#2f8f86", giro = 0 }) => {
  const tubo = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return <Cil p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} raio={0.025} h={Math.hypot(dx, dy)} cor={cor} r={[0, 0, -Math.atan2(dx, dy)]} />;
  };
  return (
    <group position={p} rotation={[0, giro, 0]}>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0.34, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.31, 0.035, 10, 36]} />
            <meshStandardMaterial color="#22242a" />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <Cil key={i} p={[0, 0, 0]} raio={0.006} h={0.6} cor="#c9ccd4" r={[0, 0, (i * Math.PI) / 4]} />
          ))}
        </group>
      ))}
      {tubo([-0.55, 0.34], [-0.2, 0.72])}
      {tubo([-0.2, 0.72], [0.35, 0.72])}
      {tubo([-0.2, 0.72], [0.02, 0.34])}
      {tubo([0.02, 0.34], [0.35, 0.72])}
      {tubo([0.02, 0.34], [-0.55, 0.34])}
      {tubo([0.55, 0.34], [0.33, 0.86])}
      <Caixa p={[-0.22, 0.79, 0]} s={[0.22, 0.05, 0.09]} cor="#3a2a20" />
      <Caixa p={[0.34, 0.88, 0]} s={[0.05, 0.05, 0.42]} cor="#3a2a20" />
      <Caixa p={[0.62, 0.7, 0]} s={[0.26, 0.2, 0.3]} cor="#b8855a" />
    </group>
  );
};

// Banca de frutas com toldo listrado.
export const Banca: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Caixa p={[0, 0.42, 0]} s={[1.6, 0.84, 0.7]} cor="#a8703f" />
    {["#e0262b", "#ffb22e", "#7ccf30"].map((cor, c) =>
      Array.from({ length: 8 }, (_, i) => (
        <Esfera key={`${c}-${i}`} p={[-0.55 + c * 0.55 + (i % 4) * 0.11 - 0.16, 0.9 + (i > 3 ? 0.07 : 0), (i % 2) * 0.14 - 0.07]} raio={0.065} cor={cor} />
      )),
    )}
    {[-0.76, 0.76].map((x) => (
      <Cil key={x} p={[x, 1.35, -0.3]} raio={0.025} h={1.1} cor="#6b4a2c" />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <Caixa key={i} p={[-0.77 + i * 0.22, 1.92, 0]} s={[0.22, 0.05, 0.9]} cor={i % 2 ? "#f7f1e2" : "#d9483b"} r={[0.25, 0, 0]} />
    ))}
  </group>
);

// Mobília de calçada ao longo do trecho em que Lucas corre.
export const Calcada: React.FC = () => (
  <>
    {/* junto ao meio-fio, atrás dos personagens */}
    <Vaso p={[-10.5, 0, -0.55]} />
    <Bicicleta p={[-8.6, 0, -0.55]} />
    <Canteiro p={[-6.2, 0, -0.6]} />
    <Vaso p={[-1.7, 0, -0.6]} flor="#ffd84a" />
    <Hidrante p={[0.6, 0, -0.65]} />
    <Canteiro p={[2.6, 0, -0.62]} w={1.3} />
    <Bicicleta p={[4.6, 0, -0.58]} cor="#d9483b" giro={0.1} />
    <Vaso p={[6.2, 0, -0.6]} flor="#b98cf0" />
    <Canteiro p={[8.2, 0, -0.62]} />
    <Vaso p={[10.1, 0, -0.6]} />
    <Hidrante p={[12, 0, -0.65]} />
    <Canteiro p={[14, 0, -0.6]} />
    {/* lado de cá: baixos perto da ação, altos nas pontas */}
    {[-9, -5.2, -1.4, 2.4, 6.2, 10, 13.8].map((x, i) => (
      <Canteiro key={x} p={[x, 0, 2.5]} w={i % 2 ? 1.1 : 1.5} />
    ))}
    {[-7.1, 0.5, 8.1, 11.9].map((x, i) => (
      <Vaso key={x} p={[x, 0, 2.35]} flor={["#ffd84a", "#e8526b", "#b98cf0", "#ffffff"][i]} />
    ))}
    <Banca p={[9.2, 0, 3.6]} />
    <Banca p={[-11.5, 0, 3.4]} />
  </>
);
