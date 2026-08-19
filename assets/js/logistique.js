// =========================================================================
// CAFLO HOLDING — Page Logistique (affichage public des véhicules)
// -------------------------------------------------------------------------
// Lit la collection "vehicules" dans Firestore et affiche les fiches en
// temps réel. Aucune donnée n'est codée en dur. Le bouton "Voir détails"
// ouvre la fenêtre modale préparée dans le HTML.
// =========================================================================

import { db } from "../../firebase/firebase-init.js";
import {
  collection, onSnapshot, query, orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const grid    = document.querySelector("[data-vehicules-grid]");
const loading = document.querySelector("[data-loading]");
const empty   = document.querySelector("[data-empty]");

const prix = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0) + " FCFA";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let cache = [];

/* --- Carte véhicule ---------------------------------------------------- */
function cardHTML(v) {
  const dispo = v.disponibilite === "indisponible"
    ? '<span class="badge badge--out">Indisponible</span>'
    : '<span class="badge">Disponible</span>';
  const media = v.imageUrl
    ? `<img src="${esc(v.imageUrl)}" alt="${esc(v.nom)}" loading="lazy">`
    : "";
  const sousTitre = [v.marque, v.modele].filter(Boolean).map(esc).join(" · ");
  return `
    <article class="card item-card">
      <div class="item-card__media">${media}</div>
      <div class="item-card__body">
        ${dispo}
        <h3 class="card__title">${esc(v.nom)}</h3>
        ${sousTitre ? `<p class="item-card__sub">${sousTitre}</p>` : ""}
        <p class="item-card__price">${prix(v.prix)}</p>
        <button class="btn btn--primary" data-details="${v.id}">Voir détails</button>
      </div>
    </article>`;
}

/* --- Fenêtre détails --------------------------------------------------- */
function openDetails(v) {
  const modal = document.getElementById("vehicule-modal");
  if (!modal) return;
  modal.querySelector("[data-modal-title]").textContent = v.nom || "Véhicule";
  modal.querySelector("[data-modal-body]").innerHTML = `
    ${v.imageUrl ? `<img src="${esc(v.imageUrl)}" alt="${esc(v.nom)}" class="detail__image">` : ""}
    <p class="item-card__price detail__price">${prix(v.prix)}</p>
    <ul class="detail__list">
      ${v.marque ? `<li><strong>Marque :</strong> ${esc(v.marque)}</li>` : ""}
      ${v.modele ? `<li><strong>Modèle :</strong> ${esc(v.modele)}</li>` : ""}
      <li><strong>Disponibilité :</strong> ${v.disponibilite === "indisponible" ? "Indisponible" : "Disponible"}</li>
    </ul>
    ${v.description ? `<p class="detail__desc">${esc(v.description)}</p>` : ""}`;
  if (window.CAFLO) window.CAFLO.openModal("vehicule-modal");
}

/* --- Rendu ------------------------------------------------------------- */
function render(list) {
  if (loading) loading.hidden = true;
  if (!list.length) {
    if (empty) empty.hidden = false;
    if (grid) grid.innerHTML = "";
    return;
  }
  if (empty) empty.hidden = true;
  if (grid) grid.innerHTML = list.map(cardHTML).join("");
}

if (grid) {
  const q = query(collection(db, "vehicules"), orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    cache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    render(cache);
  }, (err) => {
    if (loading) loading.textContent = "Erreur de chargement des véhicules.";
    console.error(err);
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-details]");
    if (btn) openDetails(cache.find((v) => v.id === btn.dataset.details));
  });
}
