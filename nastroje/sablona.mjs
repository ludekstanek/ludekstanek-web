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

// Datum a čas v Praze. České názvy jsou vypsané ručně, aby šablona fungovala stejně v Node i na Cloudflare.
const MESICE = ["leden", "únor", "březen", "duben", "květen", "červen", "červenec", "srpen", "září", "říjen", "listopad", "prosinec"];
const MESICE_2P = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
const DNY = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];
const fCasti = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Prague", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23",
});
function praha(d) {
  const p = Object.fromEntries(fCasti.formatToParts(d).map((x) => [x.type, x.value]));
  return { rok: +p.year, mesic: +p.month, den: +p.day, hod: +p.hour % 24, min: +p.minute, denTydne: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}
const fDatum = { format: (d) => { const p = praha(d); return `${p.den}. ${MESICE_2P[p.mesic - 1]} ${p.rok}`; } };
const fMesic = { format: (d) => MESICE[praha(d).mesic - 1] };
const fRok = { format: (d) => String(praha(d).rok) };
const fCislo = { format: (d) => String(praha(d).mesic) };
const fDen = { format: (d) => { const p = praha(d); return `${p.den}. ${p.mesic}.`; } };
const fDenTydne = { format: (d) => DNY[praha(d).denTydne] };
const fCas = { format: (d) => { const p = praha(d); return `${p.den}. ${p.mesic}. ${p.rok} ${dveCifry(p.hod)}:${dveCifry(p.min)}`; } };
const dveCifry = (n) => String(n).padStart(2, "0");

// Jednořádková spojka nechce zůstat na konci řádku (k, s, v, z, a, i, o, u).
const typo = (s) => e(s).replace(/(^|\s)([ksvzaiouKSVZAIOU])\s/g, "$1$2&nbsp;");

function zahlavi(ctx, rubrika) {
  return `<p class="zahlavi"><span>Luděk Staněk</span><span data-mesic-rok>${e(ctx.vydaniText)}</span><span class="zahlavi__rubrika">${e(rubrika)}</span></p>`;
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
  const o = cfg.obalka;
  const posledni = clanky[0];
  const titulky = cfg.projekty
    .filter((p) => p.titulek)
    .map((p) => {
      const jeSubstack = posledni && p.odkazy?.[0]?.url?.startsWith(cfg.substack.adresa);
      return jeSubstack
        ? { rubrika: "Nově na Substacku", text: posledni.nazev.replace(/[.\s]+$/, ""), url: posledni.url, dlouhy: true }
        : { rubrika: p.rubrika, text: p.titulek, pod: p.podtitulek, url: p.odkazy?.[0]?.url };
    });
  const pul = Math.ceil(titulky.length / 2);
  const sloupec = (polozky, od, trida) =>
    `<ul class="titulky ${trida}">${polozky
      .map(
        (t, i) =>
          `<li class="titulka titulka--${od + i + 1}${t.dlouhy ? " titulka--dlouha" : ""}">${a(
            t.url,
            `<span class="titulka__rubrika"><span>${e(t.rubrika)}</span></span><span class="titulka__text"><span>${typo(t.text)}</span></span>${
              t.pod ? `<span class="titulka__pod"><span>${typo(t.pod)}</span></span>` : ""
            }`
          )}</li>`
      )
      .join("")}</ul>`;

  const kolecko = (o.kolecko || []).slice(0, 3);
  const portret = o.fotka
    ? `<img class="portret__foto" src="${e(o.fotka)}" alt="Luděk Staněk" fetchpriority="high">`
    : `<svg class="portret__silueta" viewBox="0 0 400 660" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Dočasná silueta místo fotky">
        <defs><pattern id="rastr" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="4.5" cy="4.5" r="3.2"/></pattern></defs>
        <g class="silueta__plna"><ellipse cx="200" cy="118" rx="70" ry="88"/><rect x="168" y="180" width="64" height="96" rx="26"/><path d="M22 660V372c0-70 50-112 178-112s178 42 178 112v288z"/></g>
        <g fill="url(#rastr)"><ellipse cx="222" cy="118" rx="70" ry="88"/><path d="M110 660V372c0-70 40-112 150-112s118 42 118 112v288z"/></g>
      </svg>
      <span class="portret__cedulka">Místo pro fotku</span>`;
  const trida = o.fotka ? (o.fotkaVyriznuta === false ? " obal--foto obal--celofoto" : " obal--foto obal--vyrez") : "";
  const cislo = (n, vychozi) => (Number.isFinite(Number(n)) ? Number(n) : vychozi);
  const styl = o.fotka && o.fotkaVyriznuta !== false
    ? ` style="--foto-sirka:${cislo(o.fotkaSirka, 92)}cqi;--foto-shora:${cislo(o.fotkaShora, 19)}cqi;--foto-posun:${cislo(o.fotkaPosun, 0)}cqi"`
    : "";
  const plus = cfg.site.map((s) => a(s.url, e(s.nazev))).join("");

  return `<header class="pult" id="obalka">
  <div class="obal-ram">
    <div class="obal${trida}"${styl}>
      ${o.pruh ? `<p class="obal__pruh">${typo(o.pruh)}</p>` : ""}
      <p class="obal__nad"><span class="obal__jmeno" aria-hidden="true">Luděk</span><span class="obal__udaje"><span data-mesic-rok>${e(ctx.vydaniText)}</span> · č. <span data-cislo>${e(ctx.cislo)}</span> · 0 Kč</span></p>
      <h1 class="titul"><span class="jen-ctecka">Luděk </span>Staněk</h1>
      ${o.kruh ? '<span class="portret__slunce"></span>' : ""}
      <div class="portret">${portret}</div>
      ${sloupec(titulky.slice(0, pul), 0, "titulky--vlevo")}
      ${sloupec(titulky.slice(pul), pul, "titulky--vpravo")}
      ${kolecko.length ? `<a class="kolecko" href="#clanky"><span>${kolecko.map(e).join("<br>")}</span></a>` : ""}
      <div class="carovy-kod" aria-hidden="true"><span class="carovy-kod__cary"></span><span class="carovy-kod__text">ludekstanek.com</span></div>
      <p class="obal__spodek"><strong>Plus!</strong>${plus}</p>
    </div>
  </div>
  <div class="pult__popisek">
    <p class="pult__podtitul">${typo(o.podtitul || "")}</p>
    <a class="listuj" href="#${e(ctx.dalsiBlok || "tiraz")}">Otočte list <span aria-hidden="true">↓</span></a>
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
const VYDANI = { studio: "Šedé", petrol: "Petrolejové", bordo: "Vínové", modra: "Modré", nocni: "Černé", zluta: "Žluté" };

export function stranka({ cfg, substack, ted = new Date() }) {
  const mesic = fMesic.format(ted);
  const ctx = {
    cfg,
    substack,
    ted,
    clanky: substack.clanky.slice(0, cfg.substack.pocetClanku || 7),
    rok: fRok.format(ted),
    cislo: fCislo.format(ted).replace(/\D/g, ""),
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
<script>try{var v=localStorage.getItem("vydani");if(v&&/^(${Object.keys(VYDANI).join("|")})$/.test(v))document.documentElement.dataset.vydani=v;if(localStorage.getItem("foto")==="vetsi")document.documentElement.dataset.foto="vetsi"}catch(e){}</script>
</head>
<body>
<a class="preskocit" href="#${e(rozlozeni[1] || "tiraz")}">Přeskočit na obsah</a>
${telo}
<footer class="tiraz" id="tiraz">
  <div class="strana__list tiraz__mrizka">
    <div>
      <p class="tiraz__nadpis">Tiráž</p>
      <p>Vydává, píše, moderuje a za všechno může: Luděk Staněk.<br>Články se načítají ze Substacku${substack.nacteno ? `, naposledy ${e(fCas.format(new Date(substack.nacteno)))}` : ""}.</p>
    </div>
    <div class="prepinac" role="group" aria-label="Barevné vydání">
      <p class="tiraz__nadpis">Pozadí obálky</p>
      <div class="prepinac__tlacitka">${Object.entries(VYDANI)
        .map(
          ([k, n]) =>
            `<button type="button" class="prepinac__tlacitko" data-vydani-volba="${k}" aria-pressed="${k === vychozi}"><span class="vzorek vzorek--${k}" aria-hidden="true"></span>${n}</button>`
        )
        .join("")}</div>
      <p class="tiraz__nadpis">Fotka na obálce</p>
      <div class="prepinac__tlacitka" role="group" aria-label="Velikost fotky">
        <button type="button" class="prepinac__tlacitko prepinac__tlacitko--text" data-foto-volba="" aria-pressed="true">Menší</button>
        <button type="button" class="prepinac__tlacitko prepinac__tlacitko--text" data-foto-volba="vetsi" aria-pressed="false">Větší</button>
      </div>
    </div>
    <p class="tiraz__copy">© <span data-rok>${e(ctx.rok)}</span> Luděk Staněk</p>
  </div>
</footer>
<script src="web.js" defer></script>
</body>
</html>
`;
}
