import { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Modelos e texturas do Poly Haven (CC0), em public/polyhaven.
const cache = new Map<string, Promise<THREE.Group>>();

const carregar = (nome: string) => {
  let p = cache.get(nome);
  if (!p) {
    p = new GLTFLoader().loadAsync(staticFile(`polyhaven/models/${nome}/${nome}.gltf`)).then((g) => {
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = m.receiveShadow = true;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.transparent || mat.alphaTest > 0) {
          mat.transparent = false;
          mat.alphaTest = 0.4;
          mat.side = THREE.DoubleSide;
        }
      });
      return g.scene;
    });
    cache.set(nome, p);
  }
  return p;
};

// Cópia do modelo com a altura pedida, apoiada no chão.
export const Modelo: React.FC<{ nome: string; pos: [number, number, number]; altura: number; giro?: number }> = ({
  nome, pos, altura, giro = 0,
}) => {
  const [obj, setObj] = useState<THREE.Object3D | null>(null);
  const [espera] = useState(() => delayRender(`modelo ${nome}`, { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    carregar(nome).then((base) => {
      const c = base.clone(true);
      const caixa = new THREE.Box3().setFromObject(c);
      const s = altura / (caixa.max.y - caixa.min.y);
      const centro = caixa.getCenter(new THREE.Vector3());
      c.position.set(-centro.x * s, -caixa.min.y * s, -centro.z * s);
      c.scale.setScalar(s);
      setObj(c);
    });
  }, [nome, altura]);
  useEffect(() => {
    if (obj) continueRender(espera);
  }, [obj, espera]);
  return obj ? (
    <group position={pos} rotation={[0, giro, 0]}>
      <primitive object={obj} />
    </group>
  ) : null;
};

// Textura fotográfica com relevo, repetida a cada `metros`.
export const useTextura = (nome: string, largura: number, altura: number, metros = 2) => {
  const [espera] = useState(() => delayRender(`textura ${nome}`));
  const [t, setT] = useState<{ map: THREE.Texture; normalMap: THREE.Texture } | null>(null);
  useEffect(() => {
    const l = new THREE.TextureLoader();
    Promise.all(["cor", "normal"].map((k) => l.loadAsync(staticFile(`polyhaven/textures/${nome}_${k}.jpg`)))).then(([map, normalMap]) => {
      map.colorSpace = THREE.SRGBColorSpace;
      for (const x of [map, normalMap]) {
        x.wrapS = x.wrapT = THREE.RepeatWrapping;
        x.repeat.set(largura / metros, altura / metros);
        x.anisotropy = 8;
      }
      setT({ map, normalMap });
    });
  }, [nome, largura, altura, metros]);
  useEffect(() => {
    if (t) continueRender(espera);
  }, [t, espera]);
  return useMemo(() => t, [t]);
};
