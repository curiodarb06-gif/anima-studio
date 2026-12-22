// Renderiza um quadro de cada plano (para conferência) reutilizando um só navegador.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const browserExecutable = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const quadros = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id: "Lucas", puppeteerInstance });
for (const [i, frame] of quadros.entries()) {
  await renderStill({ composition, serveUrl, frame, puppeteerInstance, scale: 0.333, timeoutInMilliseconds: 180000, output: path.resolve(`out/folha/q${String(i).padStart(2, "0")}.png`) });
  console.log("ok", frame);
}
await puppeteerInstance.close({ silent: true });
