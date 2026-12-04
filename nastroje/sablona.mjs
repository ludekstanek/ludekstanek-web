// HTML šablona webu. Texty a pořadí bloků se berou z nastaveni.mjs, vzhled ze souboru web/styl.css.

const e = (s = "") =>
  String(s).replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);

// Povolí jen https odkazy a kotvy na stránce (#show), cokoli jiného zahodí.
function bezpecnyOdkaz(url = "") {
  if (/^#[\w-]+$/.test(url)) return url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : "#";
  } catch {
    return "#";
  }
}

function a(url, obsah, trida = "") {
  const href = bezpecnyOdkaz(url);
  const ven = href.startsWith("#") ? "" : ' target="_blank" rel="noopener"';
  return `<a${trida ? ` class="${trida}"` : ""} href="${e(href)}"${ven}>${obsah}</a>`;
}

const PRAHA = "Europe/Prague";
const fDatum = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric", timeZone: PRAHA });
const fMesic = new Intl.DateTimeFormat("cs-CZ", { month: "long", timeZone: PRAHA });
const fRok = new Intl.DateTimeFormat("cs-CZ", { year: "numeric", timeZone: PRAHA });
const fDen = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", timeZone: PRAHA });
const fDenTydne = new Intl.DateTimeFormat("cs-CZ", { weekday: "long", timeZone: PRAHA });
const fCas = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: PRAHA });
const dveCifry = (n) => String(n).padStart(2, "0");

// Jednořádková spojka nechce zůstat na konci řádku (k, s, v, z, a, i, o, u).
const typo = (s) => e(s).replace(/(^|\s)([ksvzaiouKSVZAIOU])\s/g, "$1$2&nbsp;");

function zahlavi(ctx, rubrika) {
  return `<p class="zahlavi"><span>Luděk Staněk</span><span>${e(ctx.vydaniText)}</span><span class="zahlavi__rubrika">${e(rubrika)}</span></p>`;
}

function nadpis(velky, maly) {
  return `<h2 class="nadpis"><span class="nadpis__velky">${e(velky)}</span> <span class="nadpis__maly">${e(maly)}</span></h2>`;
}

function obrazekClanku(c, lazy = true) {
  const pismeno = e((c.nazev.match(/\p{L}/u) || ["S"])[0].toUpperCase());
  const img = c.obrazek
    ? `<img src="${e(c.obrazek)}" alt="" ${lazy ? 'loading="lazy" ' : ""}decoding="async" referrerpolicy="no-referrer">`
    : "";
  return `<span class="obr${c.obrazek ? "" : " obr--bez"}" data-pismeno="${pismeno}">${img}</span>`;
}

// ── BLOKY ────────────────────────────────────────────────────────────────

function obalka(ctx) {
  const { cfg, clanky } = ctx;
  const posledni = clanky[0];
  const titulky = cfg.projekty
    .filter((p) => p.titulek)
    .map((p) => {
      const jeSubstack = posledni && p.odkazy?.[0]?.url?.startsWith(cfg.substack.adresa);
      return jeSubstack
        ? { rubrika: "Nově na Substacku", text: posledni.nazev.replace(/[.\s]+$/, ""), url: posledni.url, dlouhy: true }
        : { rubrika: p.rubrika, text: p.titulek, url: p.odkazy?.[0]?.url };
    });
  const pul = Math.ceil(titulky.length / 2);
  const sloupec = (polozky, od, trida) =>
    `<ul class="titulky ${trida}">${polozky
      .map(
        (t, i) =>
          `<li class="titulka titulka--${od + i + 1}${t.dlouhy ? " titulka--dlouha" : ""}">${a(
            t.url,
            `<span class="stitek">${e(t.rubrika)}</span><span class="titulka__text">${typo(t.text)}</span>`
          )}</li>`
      )
      .join("")}</ul>`;

  const hvezda = (cfg.obalka.hvezda || []).slice(0, 3);
  const portret = cfg.obalka.fotka
    ? `<img class="portret__foto" src="${e(cfg.obalka.fotka)}" alt="Luděk Staněk">`
    : `<svg class="portret__silueta" viewBox="0 0 400 500" role="img" aria-label="Dočasná silueta místo fotky">
        <defs><pattern id="rastr" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="5" cy="5" r="3.6"/></pattern></defs>
        <g class="silueta__plna"><ellipse cx="200" cy="168" rx="86" ry="108"/><path d="M28 500c0-118 62-176 172-176s172 58 172 176z"/><rect x="164" y="250" width="72" height="96" rx="30"/></g>
        <g class="silueta__rastr" fill="url(#rastr)"><ellipse cx="226" cy="168" rx="86" ry="108"/><path d="M90 500c0-118 62-176 172-176s110 58 110 176z"/></g>
      </svg>
      <span class="portret__cedulka">Místo pro fotku</span>`;

  return `<header class="obalka" id="obalka">
  <div class="obalka__list">
    <p class="linka"><span>ludekstanek.com</span><span>${e(ctx.vydaniText)}</span><span>Ročník ${e(ctx.rok)}</span><span>Cena 0 Kč</span></p>
    <h1 class="titul"><span class="titul__jmeno">Luděk</span> <span class="titul__prijmeni">Staněk</span></h1>
    <div class="scena">
      ${sloupec(titulky.slice(0, pul), 0, "titulky--vlevo")}
      <div class="portret">
        <span class="portret__slunce"></span>
        ${portret}
        ${hvezda.length ? `<a class="hvezda" href="#clanky"><span>${hvezda.map(e).join("<br>")}</span></a>` : ""}
      </div>
      ${sloupec(titulky.slice(pul), pul, "titulky--vpravo")}
    </div>
    <div class="obalka__pata">
      <div class="carovy-kod" aria-hidden="true"><span class="carovy-kod__cary"></span><span class="carovy-kod__text">ludekstanek.com</span></div>
      <p class="obalka__podtitul">${typo(cfg.obalka.podtitul || "")}</p>
      <a class="listuj" href="#${e(ctx.dalsiBlok || "tiraz")}">Otočte list <span aria-hidden="true">↓</span></a>
    </div>
  </div>
</header>`;
}

function rozcestnik(ctx) {
  const polozky = ctx.cfg.projekty
    .map((p, i) => {
      const odkazy = (p.odkazy || [])
        .map((o, j) => `<li>${a(o.url, e(o.text), `tlacitko${j === 0 ? " tlacitko--hlavni" : ""}`)}</li>`)
        .join("");
      return `<li class="polozka">
        <span class="polozka__cislo" aria-hidden="true">${dveCifry(i + 1)}</span>
        <div class="polozka__telo">
          <p class="stitek">${e(p.rubrika || "")}</p>
          <h3>${typo(p.nazev)}</h3>
          <p class="polozka__popis">${typo(p.popis || "")}</p>
        </div>
        <ul class="polozka__odkazy">${odkazy}</ul>
      </li>`;
    })
    .join("");
  return `<section class="strana" id="rozcestnik">
  <div class="strana__list">
    ${zahlavi(ctx, "Obsah")}
    ${nadpis("Obsah", "v tomto čísle")}
    <ol class="obsah">${polozky}</ol>
  </div>
</section>`;
}

function clanky(ctx) {
  const { cfg, clanky, substack } = ctx;
  const meta = (c) =>
    `<p class="meta"><time datetime="${e(c.datum)}">${e(fDatum.format(new Date(c.datum)))}</time>${c.minut ? `<span>${c.minut} min čtení</span>` : ""}</p>`;
  let telo;
  if (!clanky.length) {
    telo = `<p class="prazdno">Články se teď nepodařilo načíst. ${a(cfg.substack.adresa, "Čtěte je přímo na Substacku")}.</p>`;
  } else {
    const [prvni, ...dalsi] = clanky;
    telo = `<article class="hlavni-clanek">
      ${a(
        prvni.url,
        `${obrazekClanku(prvni, false)}
        <span class="hlavni-clanek__text">
          ${meta(prvni)}
          <h3>${typo(prvni.nazev)}</h3>
          <span class="perex">${typo(prvni.perex)}</span>
          <span class="vice">Číst celé na Substacku</span>
        </span>`
      )}
    </article>
    <ol class="dalsi-clanky">${dalsi
      .map(
        (c) => `<li><article>${a(
          c.url,
          `${obrazekClanku(c)}
          ${meta(c)}
          <h3>${typo(c.nazev)}</h3>
          <span class="perex">${typo(c.perex)}</span>`
        )}</article></li>`
      )
      .join("")}</ol>`;
  }
  return `<section class="strana strana--clanky" id="clanky">
  <div class="strana__list">
    ${zahlavi(ctx, "Čtení")}
    <div class="clanky__hlava">
      ${nadpis("Čtení", "ze Substacku")}
      <p class="clanky__uvod">${typo(substack.popis || "Nové texty ze Substacku.")} ${a(cfg.substack.adresa, "Odebírat&nbsp;zdarma", "odkaz")}</p>
    </div>
    ${telo}
    <p class="clanky__vsechny">${a(cfg.substack.adresa.replace(/\/+$/, "") + "/archive", "Všechny texty na Substacku", "tlacitko tlacitko--hlavni")}</p>
  </div>
</section>`;
}

function show(ctx) {
  const s = ctx.cfg.show;
  const dnes = new Date(ctx.ted.getTime() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  const terminy = (s.terminy || []).filter((t) => t.datum >= dnes).sort((x, y) => x.datum.localeCompare(y.datum));
  const seznam = terminy.length
    ? `<ol class="terminy">${terminy
        .map((t) => {
          const d = new Date(t.datum + "T12:00:00Z");
          return `<li class="termin">
            <p class="termin__datum"><time datetime="${e(t.datum)}">${e(fDen.format(d))}</time><span>${e(fDenTydne.format(d))}${t.cas ? ` ${e(t.cas)}` : ""}</span></p>
            <div class="termin__co"><h3>${typo(t.nazev || "")}</h3><p>${typo(t.misto || "")}</p></div>
            ${t.url ? a(t.url, "Vstupenky", "tlacitko tlacitko--hlavni") : ""}
          </li>`;
        })
        .join("")}</ol>`
    : `<div class="bez-terminu"><p>${typo(s.bezTerminu || "")}</p>${s.odkaz ? a(s.odkaz.url, e(s.odkaz.text), "tlacitko tlacitko--hlavni") : ""}</div>`;
  return `<section class="strana strana--show" id="show">
  <div class="strana__list">
    ${zahlavi(ctx, "Naživo")}
    <div class="show__mrizka">
      <div>
        ${nadpis(s.nadpis || "Naživo", "termíny a vstupenky")}
        <p class="show__text">${typo(s.text || "")}</p>
      </div>
      ${seznam}
    </div>
  </div>
</section>`;
}

function inzerce(ctx) {
  const inzeraty = ctx.cfg.site
    .map(
      (s) =>
        `<li>${a(
          s.url,
          `<strong>${e(s.nazev)}.</strong> ${typo(s.inzerat || "")} <span class="inzerat__zn">Zn.: ${e(s.ucet || "")}</span>`,
          "inzerat"
        )}</li>`
    )
    .join("");
  return `<section class="strana strana--inzerce" id="inzerce">
  <div class="strana__list">
    ${zahlavi(ctx, "Inzerce")}
    ${nadpis("Inzerce", "jen seriózně")}
    <ul class="inzeraty">${inzeraty}</ul>
  </div>
</section>`;
}

const BLOKY = { obalka, rozcestnik, clanky, show, inzerce };
export const NAZVY_BLOKU = Object.keys(BLOKY);
const VYDANI = { modra: "Modré", zluta: "Žluté", nocni: "Noční" };

export function stranka({ cfg, substack, ted = new Date() }) {
  const mesic = fMesic.format(ted);
  const ctx = {
    cfg,
    substack,
    ted,
    clanky: substack.clanky.slice(0, cfg.substack.pocetClanku || 7),
    rok: fRok.format(ted),
    vydaniText: `${mesic[0].toUpperCase()}${mesic.slice(1)} ${fRok.format(ted)}`,
  };
  const rozlozeni = cfg.rozlozeni.filter((b) => BLOKY[b]);
  const telo = rozlozeni
    .map((b, i) => BLOKY[b]({ ...ctx, dalsiBlok: rozlozeni[i + 1] }))
    .join("\n");
  const vychozi = VYDANI[cfg.vydani] ? cfg.vydani : "modra";
  const ikona =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1b37c9"/><text x="32" y="47" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="40" fill="#ffe21a">LS</text></svg>`
    );

  return `<!DOCTYPE html>
<html lang="cs" data-vydani="${e(vychozi)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(cfg.web.nazev)}</title>
<meta name="description" content="${e(cfg.web.popis)}">
<link rel="canonical" href="${e(cfg.web.adresa)}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(cfg.web.nazev)}">
<meta property="og:description" content="${e(cfg.web.popis)}">
<meta property="og:url" content="${e(cfg.web.adresa)}/">
<meta property="og:locale" content="cs_CZ">
<link rel="icon" href="${ikona}">
<link rel="alternate" type="application/rss+xml" title="Substack" href="${e(cfg.substack.adresa.replace(/\/+$/, ""))}/feed">
<link rel="preload" href="fonty/bodoni-moda-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonty/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styl.css">
<script>try{var v=localStorage.getItem("vydani");if(v&&/^(${Object.keys(VYDANI).join("|")})$/.test(v))document.documentElement.dataset.vydani=v}catch(e){}</script>
</head>
<body>
<a class="preskocit" href="#${e(rozlozeni[1] || "tiraz")}">Přeskočit na obsah</a>
${telo}
<footer class="tiraz" id="tiraz">
  <div class="strana__list tiraz__mrizka">
    <div>
      <p class="tiraz__nadpis">Tiráž</p>
      <p>Vydává, píše, moderuje a za všechno může: Luděk Staněk.<br>Články se načítají ze Substacku, naposledy ${e(fCas.format(ted))}.</p>
    </div>
    <div class="prepinac" role="group" aria-label="Barevné vydání">
      <p class="tiraz__nadpis">Jiné vydání</p>
      <div class="prepinac__tlacitka">${Object.entries(VYDANI)
        .map(
          ([k, n]) =>
            `<button type="button" class="prepinac__tlacitko" data-vydani-volba="${k}" aria-pressed="${k === vychozi}"><span class="vzorek vzorek--${k}" aria-hidden="true"></span>${n}</button>`
        )
        .join("")}</div>
    </div>
    <p class="tiraz__copy">© ${e(ctx.rok)} Luděk Staněk</p>
  </div>
</footer>
<script src="web.js" defer></script>
</body>
</html>
`;
}
