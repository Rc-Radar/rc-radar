// RC Radar, pages par modèle : changer de photo, et masquer une photo que la boutique a retirée.
(function () {
  "use strict";
  var grande = document.getElementById("photo");
  var boutons = Array.prototype.slice.call(document.querySelectorAll(".th button"));

  function choisir(bouton) {
    grande.src = bouton.getAttribute("data-photo");
    boutons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === bouton)); });
  }
  function surveiller(img, siAbsente) {
    if (img.complete && img.naturalWidth === 0 && img.loading !== "lazy") siAbsente();
    else img.addEventListener("error", siAbsente);
  }

  if (grande) {
    boutons.forEach(function (b) {
      b.addEventListener("click", function () { choisir(b); });
      surveiller(b.querySelector("img"), function () { b.hidden = true; b.style.display = "none"; });
    });
    var essais = 0;
    surveiller(grande, function () {
      essais += 1;
      if (essais < boutons.length) choisir(boutons[essais]);
      else grande.style.visibility = "hidden";
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll(".card img"), function (img) {
    surveiller(img, function () { img.style.visibility = "hidden"; });
  });
})();
