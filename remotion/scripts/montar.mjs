// Renderiza o vídeo plano a plano e vai montando a linha do tempo.
// Uso:  node scripts/montar.mjs            (faz só as partes que faltam)
//       node scripts/montar.mjs 3 10       (refaz os planos 3 e 10)
//       node scripts/montar.mjs tudo       (refaz todos)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FPS = 24;
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

// Os inícios dos planos vêm do próprio vídeo, para não haver duas listas.
const fonte = fs.readFileSync("src/VideoLucas.tsx", "utf8");
const bloco = fonte.slice(fonte.indexOf("const PLANOS"), fonte.indexOf("export const DURACAO"));
const planos = [...bloco.matchAll(/\[([\d.]+), (\w+)\]/g)].map((m) => ({ s: Number(m[1]), nome: m[2] }));
const total30 = Math.round(Number(fonte.match(/DURACAO = Math\.round\(([\d.]+) \* FPS\)/)[1]) * 30);
// primeiro quadro de cada plano na linha do tempo de 24 qps
const inicios = [...planos.map((p) => Math.ceil((Math.round(p.s * 30) * FPS) / 30)), Math.ceil((total30 * FPS) / 30)];

const pasta = path.resolve("out/partes");
fs.mkdirSync(pasta, { recursive: true });
const arquivo = (i) => path.join(pasta, `${String(i + 1).padStart(2, "0")}_${planos[i].nome}.mp4`);
const pedidos = process.argv.slice(2);
const refazer = (i) => pedidos.includes("tudo") || pedidos.includes(String(i + 1));

const montar = () => {
  const prontas = planos.map((_, i) => i).filter((i) => fs.existsSync(arquivo(i)));
  // a linha do tempo só avança enquanto não há buraco entre os planos
  let n = 0;
  while (prontas[n] === n) n++;
  if (!n) return;
  const lista = path.join(pasta, "lista.txt");
  fs.writeFileSync(lista, Array.from({ length: n }, (_, i) => `file '${path.basename(arquivo(i))}'`).join("\n"));
  execFileSync(FFMPEG, ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-i", "public/narracao.mp3",
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-t", String(inicios[n] / FPS),
    "-movflags", "+faststart", "out/timeline.mp4"]);
};

const t0 = Date.now();
const seg = () => ((Date.now() - t0) / 1000).toFixed(0);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const navegador = await openBrowser("chrome", { browserExecutable: EDGE });
const composicao = await selectComposition({ serveUrl, id: "Lucas24", puppeteerInstance: navegador, timeoutInMilliseconds: 180000 });
console.log(`preparo: ${seg()} s`);
for (let i = 0; i < planos.length; i++) {
  if (fs.existsSync(arquivo(i)) && !refazer(i)) continue;
  const antes = Date.now();
  const temporario = arquivo(i).replace(".mp4", ".parcial.mp4");
  await renderMedia({
    serveUrl, composition: composicao, codec: "h264", outputLocation: temporario, muted: true,
    frameRange: [inicios[i], inicios[i + 1] - 1], concurrency: 2, puppeteerInstance: navegador, timeoutInMilliseconds: 180000,
  });
  fs.renameSync(temporario, arquivo(i));
  montar();
  console.log(`plano ${i + 1}/${planos.length} ${planos[i].nome}: ${((Date.now() - antes) / 1000).toFixed(0)} s (total ${seg()} s)`);
}
montar();
await navegador.close({ silent: true });
console.log(`pronto em ${seg()} s: out/timeline.mp4`);
