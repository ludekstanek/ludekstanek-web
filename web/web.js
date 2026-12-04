// Přepínač barevného vydání + náhradní obrázek, když se fotka článku nenačte.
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
