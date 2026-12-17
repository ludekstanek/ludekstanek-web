// Ostrý web na Cloudflare.
// Statické soubory (styl, písma, obrázky) se berou ze složky web/. Úvodní stránku skládá tahle funkce
// při každé návštěvě: stáhne poslední články ze Substacku (a čtvrt hodiny si je pamatuje),
// vloží je do šablony a pošle hotovou stránku. Díky tomu je i datum na obálce vždy aktuální.

import cfg from "./nastaveni.mjs";
import { stranka } from "./nastroje/sablona.mjs";
import { nactiClanky } from "./nastroje/substack.mjs";
import zaloha from "./data/clanky.json";

const KLIC = "https://pamet.interni/clanky-v1";
const HLAVICKY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

async function clanky(ctx) {
  const pamet = caches.default;
  try {
    const ulozene = await pamet.match(KLIC);
    if (ulozene) return { ...(await ulozene.json()), zPameti: true };
  } catch {}
  const data = await nactiClanky(cfg.substack.adresa, [async () => zaloha], { pokusu: 1, limit: 7000 });
  // Čerstvé články si pamatuj 15 minut, zálohu jen 2 minuty, ať se to brzy zkusí znovu.
  const vterin = data.zdroj === "substack" ? 900 : 120;
  ctx.waitUntil(
    pamet
      .put(KLIC, new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${vterin}` } }))
      .catch(() => {})
  );
  return data;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.href, 301);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Metoda není povolena", { status: 405, headers: { allow: "GET, HEAD" } });
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      const substack = await clanky(ctx);
      return new Response(stranka({ cfg, substack }), {
        headers: { ...HLAVICKY, "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
      });
    }

    // Kontrolní adresa: odkud se vzaly články a kolik jich je.
    if (url.pathname === "/stav.json") {
      const s = await clanky(ctx);
      return Response.json(
        { zdroj: s.zdroj, zPameti: Boolean(s.zPameti), pocet: s.clanky.length, nacteno: s.nacteno ?? null, nejnovejsi: s.clanky[0]?.nazev ?? null },
        { headers: { ...HLAVICKY, "cache-control": "no-store" } }
      );
    }

    return new Response(
      `<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Stránka nenalezena</title><body style="font-family:Arial,sans-serif;padding:2rem"><h1>Tahle stránka v čísle není</h1><p><a href="/">Zpět na titulní stranu</a></p></body></html>`,
      { status: 404, headers: { ...HLAVICKY, "content-type": "text/html; charset=utf-8" } }
    );
  },
};
