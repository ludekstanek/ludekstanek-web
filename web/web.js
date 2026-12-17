// Přepínač barevného vydání, aktuální měsíc a rok na obálce, náhradní obrázek místo nenačtené fotky článku.
(function () {
  var html = document.documentElement;
  var tlacitka = document.querySelectorAll("[data-vydani-volba]");

  function oznac() {
    tlacitka.forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.dataset.vydaniVolba === html.dataset.vydani));
    });
  }

  tlacitka.forEach(function (t) {
    t.addEventListener("click", function () {
      html.dataset.vydani = t.dataset.vydaniVolba;
      try {
        localStorage.setItem("vydani", t.dataset.vydaniVolba);
      } catch (e) {}
      oznac();
    });
  });
  oznac();

  // Velikost fotky na obálce (pro porovnání dvou variant).
  var fotoTlacitka = document.querySelectorAll("[data-foto-volba]");
  function oznacFoto() {
    fotoTlacitka.forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.dataset.fotoVolba === (html.dataset.foto || "")));
    });
  }
  fotoTlacitka.forEach(function (t) {
    t.addEventListener("click", function () {
      if (t.dataset.fotoVolba) html.dataset.foto = t.dataset.fotoVolba;
      else delete html.dataset.foto;
      try {
        localStorage.setItem("foto", t.dataset.fotoVolba);
      } catch (e) {}
      oznacFoto();
    });
  });
  oznacFoto();

  // Měsíc, rok a číslo vydání podle dnešního data (pražský čas), aby obálka nikdy nezastarala.
  try {
    var ted = new Date();
    var volby = function (o) { o.timeZone = "Europe/Prague"; return new Intl.DateTimeFormat("cs-CZ", o).format(ted); };
    var mesic = volby({ month: "long" });
    var rok = volby({ year: "numeric" });
    var cislo = volby({ month: "numeric" }).replace(/\D/g, "");
    var text = mesic.charAt(0).toUpperCase() + mesic.slice(1) + " " + rok;
    document.querySelectorAll("[data-mesic-rok]").forEach(function (el) { el.textContent = text; });
    document.querySelectorAll("[data-cislo]").forEach(function (el) { el.textContent = cislo; });
    document.querySelectorAll("[data-rok]").forEach(function (el) { el.textContent = rok; });
  } catch (e) {}

  function bezObrazku(img) {
    var obal = img.closest(".obr");
    if (obal) obal.classList.add("obr--bez");
    img.remove();
  }
  document.querySelectorAll(".obr img").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0 && img.loading !== "lazy") bezObrazku(img);
    else img.addEventListener("error", function () { bezObrazku(img); });
  });
})();
