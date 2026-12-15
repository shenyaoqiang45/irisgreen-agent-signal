import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

const { outputFiles } = await build({
  entryPoints: ["main.js"],
  bundle: true,
  minify: true,
  legalComments: "inline",
  write: false,
});

const template = await readFile("index.html", "utf8");
const license = await readFile("node_modules/three/LICENSE", "utf8");
const html = template.replace("<!-- bundle -->", () =>
  `<!-- Three.js\n${license} -->\n<script>${outputFiles[0].text}</script>`);
await mkdir("build", { recursive: true });
await writeFile("build/IG-AIRR.html", html);
