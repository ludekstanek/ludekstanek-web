// Sestaví NÁHLED webu do složky _web/:  node nastroje/sestav.mjs
// Ostrý web takhle nevzniká: tam stránku při každé návštěvě skládá worker.mjs na Cloudflare.
// Skript navíc uloží poslední články do data/clanky.json jako zálohu pro případ, že Substack neodpoví.

import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import cfg from "../nastaveni.mjs";
import { nactiClanky } from "./substack.mjs";
import { stranka, NAZVY_BLOKU } from "./sablona.mjs";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cil = path.join(koren, "_web");

const neznameBloky = cfg.rozlozeni.filter((b) => !NAZVY_BLOKU.includes(b));
if (neznameBloky.length) {
  console.warn(`Neznámé bloky v „rozlozeni“ (přeskakuji): ${neznameBloky.join(", ")}. Dostupné: ${NAZVY_BLOKU.join(", ")}`);
}

// Záloha pro případ, že Substack zrovna neodpovídá: poslední uložená kopie v data/clanky.json.
const souborZalohy = path.join(koren, "data", "clanky.json");
const zalohy = [async () => JSON.parse(await readFile(souborZalohy, "utf8"))];

const substack = await nactiClanky(cfg.substack.adresa, zalohy);
console.log(`Články: ${substack.clanky.length} (zdroj: ${substack.zdroj})`);
if (substack.clanky[0]) console.log(`Nejnovější: ${substack.clanky[0].nazev}`);

const clankyJson = JSON.stringify({ nazev: substack.nazev, popis: substack.popis, nacteno: substack.nacteno, clanky: substack.clanky.slice(0, 20) }, null, 1);
if (substack.zdroj === "substack") {
  await mkdir(path.dirname(souborZalohy), { recursive: true });
  await writeFile(souborZalohy, clankyJson + "\n");
}

const html = stranka({ cfg, substack });

await rm(cil, { recursive: true, force: true });
await mkdir(cil, { recursive: true });
await cp(path.join(koren, "web"), cil, { recursive: true });
await writeFile(path.join(cil, "index.html"), html);
console.log(`Hotovo: ${path.relative(koren, cil)}/index.html (${(html.length / 1024).toFixed(1)} kB)`);
