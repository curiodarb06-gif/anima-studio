import { useMemo } from "react";
import * as THREE from "three";
import { semente, textura } from "./util";

// Fundo de rua pintado num painel: céu, montanhas, matas e casas distantes.
// Desenhado em metros; a luz vem da direita, como o sol da parte 3D.
const L = 72;
const A = 30;
const PPM = 45;
const BASE = -2; // altura (m) da borda de baixo do painel

// A pintura é a mesma em todo lugar: desenhada uma vez e reaproveitada.
let pintura: THREE.CanvasTexture | null = null;
const pintar = () =>
  (pintura ??=
      textura(L * PPM, A * PPM, (c, r) => {
        const px = (m: number) => m * PPM;
        const py = (m: number) => (A + BASE - m) * PPM;
        const circulo = (cx: number, cy: number, raio: number, cor: string) => {
          c.fillStyle = cor;
          c.beginPath();
          c.arc(px(cx), py(cy), px(raio), 0, Math.PI * 2);
          c.fill();
        };

        const ceu = c.createLinearGradient(0, 0, 0, py(0));
        ceu.addColorStop(0, "#4f8fd6");
        ceu.addColorStop(1, "#d6e9f7");
        c.fillStyle = ceu;
        c.fillRect(0, 0, L * PPM, A * PPM);

        // Nuvens macias
        for (let n = 0; n < 16; n++) {
          const nx = r() * L;
          const ny = 9 + r() * 12;
          for (let i = 0; i < 26; i++) {
            const dx = (r() - 0.5) * 6;
            circulo(nx + dx, ny + (r() - 0.5) * 0.9 - Math.abs(dx) * 0.12, 0.35 + r() * 0.75, "rgba(255,255,255,0.2)");
          }
        }

        // Montanhas azuladas e colinas
        const serra = (altura: number, variacao: number, passo: number, cor: string) => {
          c.fillStyle = cor;
          c.beginPath();
          c.moveTo(0, py(BASE));
          for (let m = 0; m <= L + passo; m += passo) c.lineTo(px(m), py(altura + (r() - 0.5) * variacao));
          c.lineTo(px(L), py(BASE));
          c.fill();
        };
        serra(9, 4, 4, "#a9bfd6");
        serra(7, 2.5, 3, "#8fabbd");
        serra(5, 1.2, 2.5, "#6f9677");

        // Copa pintada: base escura, meio e brilho do lado do sol.
        const copa = (cx: number, cy: number, raio: number, tons: string[]) => {
          for (let t = 0; t < 3; t++) {
            const qtd = [90, 110, 90][t];
            for (let i = 0; i < qtd; i++) {
              const a = r() * Math.PI * 2;
              const d = Math.sqrt(r()) * raio * [1, 0.85, 0.62][t];
              circulo(cx + Math.cos(a) * d + t * raio * 0.14, cy + Math.sin(a) * d * 0.9 + t * raio * 0.16, raio * (0.09 + r() * 0.09), tons[t]);
            }
          }
        };
        for (let m = 0; m < L; m += 1.3) copa(m + r(), 3.6 + r() * 1.4, 1.2 + r() * 0.7, ["#47705a", "#5c8a68", "#7aa678"]);

        // Casas distantes, com cores esmaecidas pela distância
        const casa = (cx: number, w: number, h: number, parede: string, telha: string) => {
          c.fillStyle = parede;
          c.fillRect(px(cx), py(h), px(w), px(h));
          c.fillStyle = "rgba(30,40,70,0.22)";
          c.fillRect(px(cx), py(h), px(w * 0.22), px(h));
          c.fillStyle = telha;
          c.beginPath();
          c.moveTo(px(cx - 0.3), py(h));
          c.lineTo(px(cx + w / 2), py(h + 1.4));
          c.lineTo(px(cx + w + 0.3), py(h));
          c.fill();
          for (let j = 0; j * 1.5 + 2.2 <= h; j++)
            for (const f of [0.34, 0.7]) {
              c.fillStyle = "#e8e2d4";
              c.fillRect(px(cx + w * f - 0.36), py(j * 1.5 + 2.05), px(0.72), px(0.92));
              c.fillStyle = "#6d8ba6";
              c.fillRect(px(cx + w * f - 0.28), py(j * 1.5 + 1.97), px(0.56), px(0.76));
            }
        };
        const paredes = ["#c9a98c", "#b7b9c4", "#cbb78f", "#b58f88", "#a9bba6"];
        for (let m = 1, i = 0; m < L; m += 4.6 + r() * 2.4, i++) casa(m, 3 + r(), 2.8 + r() * 1.6, paredes[i % 5], i % 2 ? "#8c6a62" : "#6f7385");

        // Mata logo atrás das casas da frente e arbustos no pé
        for (let m = 0; m < L; m += 3.4) copa(m + r() * 2, 1.7 + r() * 1.3, 1 + r() * 0.7, ["#2f5a37", "#46743f", "#6f9a4c"]);
        for (let m = 0; m < L; m += 0.8) copa(m, 0.2 + r() * 0.25, 0.65, ["#2c5230", "#416c38", "#648f45"]);
        c.fillStyle = "#46682f";
        c.fillRect(0, py(0), L * PPM, px(2));
      }));

export const FundoPintado: React.FC<{ x?: number; z?: number; giro?: number; chuva?: boolean }> = ({ x = 0, z = -20, giro = 0, chuva }) => {
  const mapa = useMemo(pintar, []);
  return (
    <mesh position={[x, BASE + A / 2, z]} rotation={[0, giro, 0]}>
      <planeGeometry args={[L, A]} />
      <meshBasicMaterial map={mapa} fog={false} toneMapped={false} color={chuva ? "#8d9bb0" : "#ffffff"} />
    </mesh>
  );
};

// Pano redondo em volta de toda a cena: sem cantos, em qualquer ângulo.
export const FundoRedondo: React.FC<{ raio?: number; chuva?: boolean; noite?: boolean }> = ({ raio = 44, chuva, noite }) => {
  const mapa = useMemo(() => {
    const t = pintar().clone();
    // espelhado em 4 partes, para as emendas não aparecerem
    t.wrapS = THREE.MirroredRepeatWrapping;
    t.repeat.set(4, 1);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <mesh position={[0, BASE + A / 2, 0]}>
      <cylinderGeometry args={[raio, raio, A, 72, 1, true]} />
      <meshBasicMaterial map={mapa} side={THREE.BackSide} fog={false} toneMapped={false} color={noite ? "#2b3870" : chuva ? "#8d9bb0" : "#ffffff"} />
    </mesh>
  );
};