// =========================================================================
// CAFLO HOLDING — Page Immobilier (affichage public des biens)
// -------------------------------------------------------------------------
// Lit la collection "biens" dans Firestore et affiche les fiches en temps
// réel. Le bouton "Voir détails" ouvre la fenêtre modale de la page.
// =========================================================================

import { db } from "../../firebase/firebase-init.js";
import {
  collection, onSnapshot, query, orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const grid    = document.querySelector("[data-biens-grid]");
const loading = document.querySelector("[data-loading]");
const empty   = document.querySelector("[data-empty]");

const prix = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0) + " FCFA";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let cache = [];

function meta(b) {
  const parts = [];
  if (b.chambres) parts.push(`${esc(b.chambres)} ch.`);
  if (b.sallesDeBain) parts.push(`${esc(b.sallesDeBain)} sdb`);
  if (b.surface) parts.push(`${esc(b.surface)} m²`);
  return parts.join(" · ");
}

function cardHTML(b) {
  const dispo = b.disponibilite === "indisponible"
    ? '<span class="badge badge--out">Indisponible</span>'
    : '<span class="badge">Disponible</span>';
  const media = b.imageUrl ? `<img src="${esc(b.imageUrl)}" alt="${esc(b.nom)}" loading="lazy">` : "";
  const m = meta(b);
  return `
    <article class="card item-card">
      <div class="item-card__media">${media}</div>
      <div class="item-card__body">
        ${dispo}
        <h3 class="card__title">${esc(b.nom)}</h3>
        ${b.adresse ? `<p class="item-card__sub">${esc(b.adresse)}</p>` : ""}
        ${m ? `<p class="item-card__meta">${m}</p>` : ""}
        <p class="item-card__price">${prix(b.prix)}</p>
        <button class="btn btn--primary" data-details="${b.id}">Voir détails</button>
      </div>
    </article>`;
}

function openDetails(b) {
  const modal = document.getElementById("bien-modal");
  if (!modal) return;
  modal.querySelector("[data-modal-title]").textContent = b.nom || "Bien";
  modal.querySelector("[data-modal-body]").innerHTML = `
    ${b.imageUrl ? `<img src="${esc(b.imageUrl)}" alt="${esc(b.nom)}" class="detail__image">` : ""}
    <p class="item-card__price detail__price">${prix(b.prix)}</p>
    <ul class="detail__list">
      ${b.adresse ? `<li><strong>Adresse :</strong> ${esc(b.adresse)}</li>` : ""}
      ${b.chambres ? `<li><strong>Chambres :</strong> ${esc(b.chambres)}</li>` : ""}
      ${b.sallesDeBain ? `<li><strong>Salles de bain :</strong> ${esc(b.sallesDeBain)}</li>` : ""}
      ${b.surface ? `<li><strong>Surface :</strong> ${esc(b.surface)} m²</li>` : ""}
      <li><strong>Disponibilité :</strong> ${b.disponibilite === "indisponible" ? "Indisponible" : "Disponible"}</li>
    </ul>
    ${b.description ? `<p class="detail__desc">${esc(b.description)}</p>` : ""}`;
  if (window.CAFLO) window.CAFLO.openModal("bien-modal");
}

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
  const q = query(collection(db, "biens"), orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    cache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    render(cache);
  }, (err) => {
    if (loading) loading.textContent = "Erreur de chargement des biens.";
    console.error(err);
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-details]");
    if (btn) openDetails(cache.find((b) => b.id === btn.dataset.details));
  });
}
