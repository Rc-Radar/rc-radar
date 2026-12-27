// RC Radar, pages par modèle : changer de photo, masquer une photo que la boutique a retirée, et envoyer un avis.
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

  // Avis : le formulaire et les avis suivants ne s'ouvrent qu'au clic
  var suite = document.getElementById("avis-suite");
  var plus = document.getElementById("avis-plus");
  if (suite && plus) {
    suite.hidden = true;
    plus.hidden = false;
    plus.addEventListener("click", function () { suite.hidden = false; plus.hidden = true; });
  }
  var donner = document.querySelector(".donner");
  if (!donner || !window.fetch || !window.URLSearchParams) return;
  donner.hidden = false;
  var form = donner.querySelector("form");
  var bouton = form.querySelector("button");
  var rate = form.querySelector(".rate");
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    bouton.disabled = true;
    bouton.textContent = "Envoi…";
    rate.textContent = "";
    var champs = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { champs.append(k, v); });
    fetch(form.action, { method: "POST", body: champs })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.erreur || "panne");
        form.hidden = true;
        donner.querySelector(".merci").textContent = "Merci ! Votre avis sera publié après relecture.";
      })
      .catch(function () {
        // Le texte reste dans le formulaire : rien n'est perdu
        bouton.disabled = false;
        bouton.textContent = "Envoyer";
        rate.textContent = "L'envoi n'a pas marché. Réessayez dans un moment.";
      });
  });
})();
