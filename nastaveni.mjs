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
  //   "modra"  – modrá obálka, žlutý titul
  //   "zluta"  – žlutá obálka, červený titul
  //   "nocni"  – černá obálka, oranžový titul
  // Návštěvník si může vydání přepnout dole na stránce.
  vydani: "modra",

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
  obalka: {
    // Cesta k fotce, např. "obrazky/ludek.jpg" (soubor nahrajte do složky web/obrazky).
    // Nejlépe portrét na výšku, klidně s vyříznutým pozadím (PNG).
    // Prázdné "" = dočasná silueta.
    fotka: "",
    podtitul: "Komik, komentátor a moderátor",
    hvezda: ["Nové", "čtení", "uvnitř"], // text ve žluté hvězdě, max. 3 krátké řádky
  },

  // SUBSTACK. Články se odtud načítají automaticky, každou hodinu.
  substack: {
    adresa: "https://ludekstanek.substack.com",
    pocetClanku: 7, // kolik posledních článků ukázat (první je velký)
  },

  // PROJEKTY. Rozcestník. Pořadí tady = pořadí na webu.
  //   titulek – krátký text na titulní stranu (když chybí, na obálce projekt není)
  //   odkazy  – tlačítka; první je hlavní
  projekty: [
    {
      nazev: "Události Luďka Staňka",
      rubrika: "Satira",
      titulek: "Události Luďka Staňka",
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
      titulek: "Naživo! Show a stand-up",
      popis: "Večery, kde se nedá nic vystřihnout. Termíny a vstupenky najdete níž.",
      odkazy: [{ text: "Termíny", url: "#show" }],
    },
    {
      nazev: "Čermák Staněk Comedy Podcast",
      rubrika: "Podcast",
      titulek: "Čermák Staněk Comedy Podcast",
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
