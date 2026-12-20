(function () {
  var sortie = document.getElementById("reprise-resultat");
  document.querySelectorAll("[data-vue]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-vue]").forEach(function (b) { b.classList.remove("actif"); });
      btn.classList.add("actif");
      var apres = btn.getAttribute("data-vue") === "apres";
      document.getElementById("vue-avant").hidden = apres;
      document.getElementById("vue-apres").hidden = !apres;
      sortie.textContent = apres
        ? "Après la reprise : le téléphone et le formulaire se voient tout de suite."
        : "Avant : le téléphone est difficile à trouver. Le visiteur part sans appeler.";
    });
  });
})();
