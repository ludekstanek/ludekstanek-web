// ─────────────────────────────────────────────────────────────────────────
//  NASTAVENÍ WEBU ludekstanek.com
//
//  Tohle je jediný soubor, který je potřeba upravovat.
//  Po uložení se web do pár minut sám přestaví a nasadí.
//
//  Pravidla: texty jsou v uvozovkách "…", položky odděluje čárka.
//  Když se něco pokazí, web zůstane v poslední funkční podobě.
// ─────────────────────────────────────────────────────────────────────────

export default {
  // Základní údaje (titulek v prohlížeči, náhled při sdílení odkazu)
  web: {
    adresa: "https://ludekstanek.com",
    nazev: "Luděk Staněk",
    popis:
      "Události Luďka Staňka, živé show, Substack a Čermák Staněk Comedy Podcast. Všechno, co dělám, na jednom místě.",
  },

  // BARVY. Která barevná verze („vydání“) se ukáže jako první:
  //   "studio" – šedé ateliérové pozadí, žlutý titul
  //   "petrol" – petrolejově modrozelené pozadí, oranžový titul
  //   "bordo"  – vínové pozadí, zlatý titul
  //   "modra"  – sytě modré pozadí, žlutý titul
  //   "nocni"  – černé pozadí, oranžový titul
  //   "zluta"  – žluté pozadí, červený titul
  // Návštěvník si může vydání přepnout dole na stránce.
  vydani: "studio",

  // ROZLOŽENÍ. Pořadí bloků na stránce odshora dolů.
  // Přeskládání = přehození řádků. Smazaný řádek = blok se nezobrazí.
  rozlozeni: [
    "obalka",      // titulní strana časopisu
    "rozcestnik",  // obsah čísla = odkazy na projekty
    "clanky",      // články ze Substacku (načítají se samy)
    "show",        // živé show a termíny
    "inzerce",     // sociální sítě jako řádková inzerce
  ],

  // TITULNÍ STRANA
  // Měsíc, rok a číslo vydání se na obálce mění samy podle aktuálního data.
  obalka: {
    // Cesta k fotce, např. "obrazky/ludek.png" (soubor nahrajte do složky web/obrazky).
    // Nejlépe postava od pasu nahoru na výšku, s vyříznutým pozadím (PNG): hlava pak překryje titul.
    // Prázdné "" = dočasná silueta.
    fotka: "obrazky/ludek.webp",
    // true  = fotka má vyříznuté pozadí (průhledné PNG)
    // false = běžná fotka; roztáhne se přes celou obálku
    fotkaVyriznuta: true,
    // Doladění vyříznuté fotky (čísla jsou procenta šířky obálky):
    fotkaSirka: 116, // jak je fotka široká; větší číslo = větší postava
    fotkaShora: 17,  // jak daleko od horního okraje začíná; menší číslo = hlava víc přes titul
    fotkaPosun: 2,   // posun do stran; záporné číslo = doleva
    kruh: false, // true = barevný kruh za hlavou; false = čistě jednobarevné pozadí
    pruh: "Satira · Stand-up · Podcast · Čtení · Všechno na jedné adrese", // pruh úplně nahoře
    kolecko: ["Nové", "čtení", "uvnitř"], // text v kolečku, max. 3 krátké řádky
    podtitul: "Komik, komentátor a moderátor", // drobný text pod obálkou
  },

  // SUBSTACK. Články se odtud načítají automaticky, každou hodinu.
  substack: {
    adresa: "https://ludekstanek.substack.com",
    pocetClanku: 7, // kolik posledních článků ukázat (první je velký)
  },

  // PROJEKTY. Rozcestník. Pořadí tady = pořadí na webu.
  //   titulek    – velký text na titulní stranu (když chybí, na obálce projekt není)
  //   podtitulek – drobná věta pod ním
  //   odkazy  – tlačítka; první je hlavní
  projekty: [
    {
      nazev: "Události Luďka Staňka",
      rubrika: "Satira",
      titulek: "Události Luďka Staňka",
      podtitulek: "Satira o všem, co se v politice stalo. A hlavně nemělo.",
      popis:
        "Satirický pohled na aktuální politické a společenské dění. Celé díly na YouTube, bonusy a členství na herohero a Forendors.",
      odkazy: [
        { text: "YouTube", url: "https://www.youtube.com/@udalostiludkastanka" },
        { text: "herohero", url: "https://herohero.co/udalostiludkastanka" },
        // POTVRDIT: adresu na Forendors jsem neověřil
        { text: "Forendors", url: "https://www.forendors.cz/udalostiludkastanka" },
      ],
    },
    {
      nazev: "Živé show",
      rubrika: "Naživo",
      titulek: "Naživo!",
      podtitulek: "Show a stand-up. Termíny a vstupenky uvnitř.",
      popis: "Večery, kde se nedá nic vystřihnout. Termíny a vstupenky najdete níž.",
      odkazy: [{ text: "Termíny", url: "#show" }],
    },
    {
      nazev: "Čermák Staněk Comedy Podcast",
      rubrika: "Podcast",
      titulek: "Čermák Staněk Comedy Podcast",
      podtitulek: "Díly navíc jen na Patreonu.",
      popis:
        "Podcast Miloše Čermáka a Luďka Staňka. Na Patreonu díly navíc, které jinde nejsou, a záznamy živých nahrávání.",
      odkazy: [{ text: "Patreon", url: "https://www.patreon.com/CermakStanekComedy" }],
    },
    {
      nazev: "Substack",
      rubrika: "Čtení",
      // Na obálce se místo tohoto textu ukáže název nejnovějšího článku.
      titulek: "Nový text na Substacku",
      popis: "Pokud mi stálo za to o tom psát, je to tady. Nové texty chodí odběratelům e-mailem.",
      odkazy: [
        { text: "Číst na Substacku", url: "https://ludekstanek.substack.com" },
        { text: "Poslední články", url: "#clanky" },
      ],
    },
    {
      nazev: "Spotify",
      rubrika: "Poslech",
      popis: "K poslechu do sluchátek, do auta a k nádobí.",
      // POTVRDIT: dočasně vede na hledání, doplňte přesný odkaz na svůj profil nebo pořad
      odkazy: [{ text: "Otevřít Spotify", url: "https://open.spotify.com/search/Lud%C4%9Bk%20Stan%C4%9Bk" }],
    },
  ],

  // ŽIVÉ SHOW
  show: {
    nadpis: "Naživo",
    text: "Stand-up, živá natáčení a debaty. Přijďte, dokud se to ještě smí.",
    // Když je seznam termínů prázdný, ukáže se tento text a tlačítko:
    bezTerminu: "Nové termíny se chystají. Jako první se objeví na Instagramu.",
    odkaz: { text: "Sledovat na Instagramu", url: "https://www.instagram.com/ludekstanek/" },
    // Termíny pište takto (datum ve tvaru ROK-MĚSÍC-DEN); proběhlé termíny se skryjí samy:
    //   { datum: "2027-01-21", cas: "19:30", nazev: "Stand-up večer", misto: "Divadlo XY, Praha", url: "https://…vstupenky" },
    terminy: [],
  },

  // SOCIÁLNÍ SÍTĚ – zobrazí se jako řádková inzerce
  site: [
    { nazev: "Instagram", ucet: "@ludekstanek", url: "https://www.instagram.com/ludekstanek/", inzerat: "Fotky ze zákulisí, termíny a věci, které se jinam nevešly." },
    { nazev: "Facebook", ucet: "ludekstanek", url: "https://www.facebook.com/ludekstanek", inzerat: "Delší statusy pro ty, kdo ještě čtou." },
    { nazev: "X", ucet: "@ludekstanek", url: "https://x.com/ludekstanek", inzerat: "Krátce, rychle a někdy unáhleně." },
    { nazev: "YouTube", ucet: "@udalostiludkastanka", url: "https://www.youtube.com/@udalostiludkastanka", inzerat: "Události Luďka Staňka, celé díly i krátká videa." },
    // POTVRDIT: stejný dočasný odkaz jako nahoře u Spotify
    { nazev: "Spotify", ucet: "Luděk Staněk", url: "https://open.spotify.com/search/Lud%C4%9Bk%20Stan%C4%9Bk", inzerat: "Do sluchátek. Zn.: Dlouhá cesta." },
  ],
};
