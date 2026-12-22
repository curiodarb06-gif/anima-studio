import * as THREE from "three";

// Sorteio com semente: o mesmo resultado em todo frame e em todo render.
export const semente = (s: number) => () => {
  s = (s * 16807) % 2147483647;
  return (s - 1) / 2147483646;
};

export const textura = (
  w: number,
  h: number,
  desenhar: (c: CanvasRenderingContext2D, r: () => number) => void,
  repetir: [number, number] = [1, 1],
) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  desenhar(canvas.getContext("2d")!, semente(w + h * 7 + 3));
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repetir);
  t.anisotropy = 8;
  return t;
};

// Fileiras de pedras ou telhas com rejunte e variação de tom.
export const pedras = (
  rejunte: string,
  tons: string[],
  colunas: number,
  linhas: number,
  repetir: [number, number] = [1, 1],
) =>
  textura(
    512,
    512,
    (c, r) => {
      c.fillStyle = rejunte;
      c.fillRect(0, 0, 512, 512);
      const lw = 512 / colunas;
      const lh = 512 / linhas;
      for (let j = 0; j < linhas; j++) {
        for (let i = -1; i <= colunas; i++) {
          const x = i * lw + (j % 2) * (lw / 2);
          c.fillStyle = tons[Math.floor(r() * tons.length)];
          c.beginPath();
          c.roundRect(x + 3, j * lh + 3, lw - 6, lh - 6, Math.min(lw, lh) * 0.3);
          c.fill();
        }
      }
    },
    repetir,
  );

export type Item = {
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  cor: string;
};

// Muitas cópias da mesma forma em uma só chamada de desenho.
export const instancias = (
  geo: THREE.BufferGeometry,
  itens: Item[],
  sombra = true,
  material: THREE.Material = new THREE.MeshLambertMaterial({ flatShading: true }),
) => {
  const mesh = new THREE.InstancedMesh(
    geo,
    material,
    itens.length,
  );
  const o = new THREE.Object3D();
  const cor = new THREE.Color();
  itens.forEach((it, i) => {
    o.position.set(...it.p);
    o.scale.set(...it.s);
    o.rotation.set(...(it.r ?? [0, 0, 0]));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, cor.set(it.cor));
  });
  mesh.castShadow = sombra;
  mesh.receiveShadow = sombra;
  return mesh;
};
