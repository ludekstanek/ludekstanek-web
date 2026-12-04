// Sestaví web do složky _web/:  node nastroje/sestav.mjs
//   1. načte nastaveni.mjs
//   2. stáhne poslední články ze Substacku
//   3. vyrobí _web/index.html a zkopíruje k němu obsah složky web/ (styl, písma, obrázky)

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

// Záloha pro případ, že Substack zrovna neodpovídá: naposledy zveřejněná kopie, pak místní kopie.
const zalohy = [
  async () => {
    const r = await fetch(cfg.web.adresa.replace(/\/+$/, "") + "/clanky.json", { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  },
  async () => JSON.parse(await readFile(path.join(cil, "clanky.json"), "utf8")),
];

const substack = await nactiClanky(cfg.substack.adresa, zalohy);
console.log(`Články: ${substack.clanky.length} (zdroj: ${substack.zdroj})`);
if (substack.clanky[0]) console.log(`Nejnovější: ${substack.clanky[0].nazev}`);

const html = stranka({ cfg, substack });
const clankyJson = JSON.stringify({ nazev: substack.nazev, popis: substack.popis, clanky: substack.clanky.slice(0, 20) }, null, 1);

await rm(cil, { recursive: true, force: true });
await mkdir(cil, { recursive: true });
await cp(path.join(koren, "web"), cil, { recursive: true });
await writeFile(path.join(cil, "index.html"), html);
await writeFile(path.join(cil, "clanky.json"), clankyJson);
await writeFile(path.join(cil, ".nojekyll"), "");
console.log(`Hotovo: ${path.relative(koren, cil)}/index.html (${(html.length / 1024).toFixed(1)} kB)`);
