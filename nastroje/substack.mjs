// Načte poslední články ze Substacku (z veřejného RSS) a vrátí je jako prostá data.
// Bez závislostí: stačí Node 20+.

const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function dekoduj(text = "") {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITY[n.toLowerCase()] ?? m);
}

function znacka(xml, nazev) {
  const m = xml.match(new RegExp(`<${nazev}(?:\\s[^>]*)?>([\\s\\S]*?)</${nazev}>`));
  return m ? m[1] : "";
}

function cistyText(html) {
  return dekoduj(dekoduj(html).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function jenHttps(url, povoleneDomeny) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (povoleneDomeny && !povoleneDomeny.some((d) => u.hostname === d || u.hostname.endsWith("." + d))) return null;
    return u.href;
  } catch {
    return null;
  }
}

export function zpracujRss(xml, adresaSubstacku) {
  const domena = new URL(adresaSubstacku).hostname;
  const kanal = xml.split("<item>")[0];
  const clanky = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, it]) => {
      const obsah = znacka(it, "content:encoded");
      const slov = cistyText(obsah).split(" ").filter(Boolean).length;
      const obrazek = it.match(/<enclosure[^>]*\surl="([^"]+)"[^>]*\stype="image\//);
      const datum = new Date(dekoduj(znacka(it, "pubDate")).trim());
      return {
        nazev: cistyText(znacka(it, "title")),
        perex: cistyText(znacka(it, "description")),
        url: jenHttps(dekoduj(znacka(it, "link")).trim(), [domena]),
        datum: isNaN(datum) ? null : datum.toISOString(),
        obrazek: obrazek ? jenHttps(dekoduj(obrazek[1]), ["substackcdn.com", "substack.com", "amazonaws.com"]) : null,
        minut: slov ? Math.max(1, Math.round(slov / 200)) : null,
      };
    })
    .filter((c) => c.nazev && c.url && c.datum)
    .sort((a, b) => b.datum.localeCompare(a.datum));
  return {
    nazev: cistyText(znacka(kanal, "title")),
    popis: cistyText(znacka(kanal, "description")),
    clanky,
  };
}

async function stahni(url, ms = 20000) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { "user-agent": "Mozilla/5.0 (compatible; ludekstanek.com-web/1.0; +https://ludekstanek.com)", accept: "application/rss+xml, application/xml, text/xml, */*" },
  });
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  return r.text();
}

// Vrátí { nazev, popis, clanky, zdroj }.
// Když Substack neodpoví, zkusí poslední uloženou kopii (zalohy = seznam funkcí, které ji umí vrátit).
export async function nactiClanky(adresaSubstacku, zalohy = [], { pokusu = 3, limit = 20000 } = {}) {
  const feed = adresaSubstacku.replace(/\/+$/, "") + "/feed";
  for (let pokus = 1; pokus <= pokusu; pokus++) {
    try {
      const data = zpracujRss(await stahni(feed, limit), adresaSubstacku);
      if (!data.clanky.length) throw new Error("feed neobsahuje žádné články");
      return { ...data, zdroj: "substack", nacteno: new Date().toISOString() };
    } catch (e) {
      console.warn(`Substack, pokus ${pokus}/${pokusu}: ${e.message}`);
      if (pokus < pokusu) await new Promise((r) => setTimeout(r, 2000 * pokus));
    }
  }
  for (const zaloha of zalohy) {
    try {
      const data = await zaloha();
      if (data?.clanky?.length) return { ...data, zdroj: "záloha" };
    } catch (e) {
      console.warn(`Záloha selhala: ${e.message}`);
    }
  }
  return { nazev: "", popis: "", clanky: [], zdroj: "nic" };
}
