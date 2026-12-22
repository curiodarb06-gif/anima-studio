import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { instancias, Item, semente, textura } from "./util";

// Poço de pedra com estrutura de madeira, roldana, corda e balde.

export const POCO_X = 0.6;
export const ROLDANA: [number, number, number] = [POCO_X, 3.1, 0];

export const Corda: React.FC<{ de: [number, number, number]; ate: [number, number, number] }> = ({
  de,
  ate,
}) => {
  const a = new THREE.Vector3(...de);
  const b = new THREE.Vector3(...ate);
  const dir = b.clone().sub(a);
  const giro = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={giro} castShadow>
      <cylinderGeometry args={[0.022, 0.022, dir.length(), 8]} />
      <meshLambertMaterial color="#e6c87e" />
    </mesh>
  );
};

export const Poco: React.FC<{ baldeY: number; giro: number }> = ({ baldeY, giro }) => {
  const { blocos, madeira } = useMemo(() => {
    const r = semente(23);
    const itens: Item[] = [];
    const tons = ["#e8cd97", "#d8b87e", "#f0dbac", "#c9a66d"];
    for (let fila = 0; fila < 4; fila++) {
      for (let i = 0; i < 15; i++) {
        const a = ((i + (fila % 2) * 0.5) / 15) * Math.PI * 2;
        itens.push({
          p: [POCO_X + Math.sin(a) * 0.66, 0.1 + fila * 0.195, Math.cos(a) * 0.66],
          s: [0.25 + r() * 0.02, 0.17 + r() * 0.015, 0.16],
          r: [0, a, (r() - 0.5) * 0.08],
          cor: tons[Math.floor(r() * 4)],
        });
      }
    }
    // Borda superior
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      itens.push({
        p: [POCO_X + Math.sin(a) * 0.68, 0.87, Math.cos(a) * 0.68],
        s: [0.34, 0.13, 0.27],
        r: [0, a, 0],
        cor: i % 2 ? "#f3e0b4" : "#ebd4a0",
      });
    }
    return {
      blocos: instancias(new RoundedBoxGeometry(1, 1, 1, 3, 0.2), itens, true, new THREE.MeshLambertMaterial()),
      madeira: textura(128, 512, (c, rr) => {
        c.fillStyle = "#8c5426";
        c.fillRect(0, 0, 128, 512);
        for (let i = 0; i < 70; i++) {
          c.fillStyle = rr() > 0.5 ? "#73421c" : "#a2652f";
          c.fillRect(rr() * 128, rr() * 512, 2 + rr() * 3, 60 + rr() * 200);
        }
      }),
    };
  }, []);

  return (
    <>
      <primitive object={blocos} />
      <mesh position={[POCO_X, 0.4, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.8, 24, 1, true]} />
        <meshLambertMaterial color="#6d5638" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[POCO_X, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 24]} />
        <meshBasicMaterial color="#1d2b33" />
      </mesh>

      {/* Postes, viga e mãos francesas */}
      {[-0.98, 0.98].map((dx) => (
        <group key={dx}>
          <mesh position={[POCO_X + dx, 1.71, 0]} castShadow>
            <boxGeometry args={[0.15, 3.42, 0.15]} />
            <meshLambertMaterial map={madeira} />
          </mesh>
          <mesh position={[POCO_X + dx, 0.08, 0]} castShadow>
            <boxGeometry args={[0.3, 0.16, 0.3]} />
            <meshLambertMaterial color="#e2c794" />
          </mesh>
          <mesh
            position={[POCO_X + dx * 0.76, 3.12, 0]}
            rotation={[0, 0, dx > 0 ? Math.PI / 4 : -Math.PI / 4]}
          >
            <boxGeometry args={[0.08, 0.58, 0.08]} />
            <meshLambertMaterial map={madeira} />
          </mesh>
        </group>
      ))}
      <mesh position={[POCO_X, 3.42, 0]} castShadow>
        <boxGeometry args={[2.4, 0.18, 0.2]} />
        <meshLambertMaterial map={madeira} />
      </mesh>

      {/* Roldana */}
      <group position={ROLDANA} rotation={[0, 0, giro]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.08, 24]} />
          <meshLambertMaterial color="#8d8f96" />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[Math.cos(i * 1.256) * 0.11, Math.sin(i * 1.256) * 0.11, 0.045]}
          >
            <circleGeometry args={[0.04, 12]} />
            <meshBasicMaterial color="#44464d" />
          </mesh>
        ))}
      </group>

      {/* Balde pendurado */}
      <Corda de={[POCO_X + 0.19, 3.1, 0]} ate={[POCO_X + 0.19, baldeY + 0.55, 0]} />
      <group position={[POCO_X + 0.19, baldeY, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.19, 0.38, 14]} />
          <meshLambertMaterial color="#e69a3c" flatShading />
        </mesh>
        {[-0.12, 0.13].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.215 + y * 0.13, 0.018, 8, 28]} />
            <meshLambertMaterial color="#dfe3e8" />
          </mesh>
        ))}
        <mesh position={[0, 0.19, 0]}>
          <torusGeometry args={[0.23, 0.014, 8, 28, Math.PI]} />
          <meshLambertMaterial color="#9a9ca3" />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.03, 0.14, 0.03]} />
          <meshLambertMaterial color="#9a9ca3" />
        </mesh>
      </group>
    </>
  );
};
