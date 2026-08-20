// =========================================================================
// CAFLO HOLDING — Gestion des biens immobiliers (back-office)
// -------------------------------------------------------------------------
// Données -> Firestore (collection "biens").
// Images  -> Cloudinary (upload direct, gratuit, sans carte).
// Tableau en temps réel (onSnapshot).
// =========================================================================

import { db } from "../../../firebase/firebase-init.js";
import { openAdminModal, closeAdminModal } from "./dashboard.js";
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "../../../firebase/firebase-config.js";
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const COL = "biens";
const tbody = document.querySelector("[data-biens-tbody]");
const addBtn = document.querySelector('[data-add="bien"]');

let cache = [];

const prix = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0) + " FCFA";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* --- Téléversement d'une image vers Cloudinary ------------------------- */
async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  const res = await fetch(url, { method: "POST", body: form });
  if (!res.ok) throw new Error("Échec de l'envoi de l'image (vérifie le cloud name et le preset).");
  const data = await res.json();
  return data.secure_url;
}

/* --- Formulaire -------------------------------------------------------- */
function formHTML(b = {}) {
  return `
    <form id="bien-form" class="admin-form">
      <div class="field">
        <label class="field__label" for="b-nom">Nom / Titre *</label>
        <input class="field__input" id="b-nom" name="nom" required value="${esc(b.nom)}">
      </div>
      <div class="field">
        <label class="field__label" for="b-adresse">Adresse</label>
        <input class="field__input" id="b-adresse" name="adresse" value="${esc(b.adresse)}">
      </div>
      <div class="form-row">
        <div class="field">
          <label class="field__label" for="b-prix">Prix (FCFA) *</label>
          <input class="field__input" id="b-prix" name="prix" type="number" min="0" required value="${esc(b.prix)}">
        </div>
        <div class="field">
          <label class="field__label" for="b-dispo">Disponibilité</label>
          <select class="field__select" id="b-dispo" name="disponibilite">
            <option value="disponible"${b.disponibilite !== "indisponible" ? " selected" : ""}>Disponible</option>
            <option value="indisponible"${b.disponibilite === "indisponible" ? " selected" : ""}>Indisponible</option>
          </select>
        </div>
      </div>
      <div class="form-row form-row--3">
        <div class="field">
          <label class="field__label" for="b-chambres">Chambres</label>
          <input class="field__input" id="b-chambres" name="chambres" type="number" min="0" value="${esc(b.chambres)}">
        </div>
        <div class="field">
          <label class="field__label" for="b-sdb">Salles de bain</label>
          <input class="field__input" id="b-sdb" name="sallesDeBain" type="number" min="0" value="${esc(b.sallesDeBain)}">
        </div>
        <div class="field">
          <label class="field__label" for="b-surface">Surface (m²)</label>
          <input class="field__input" id="b-surface" name="surface" type="number" min="0" value="${esc(b.surface)}">
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="b-desc">Description</label>
        <textarea class="field__textarea" id="b-desc" name="description">${esc(b.description)}</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="b-photo">Photo ${b.id ? "(laisser vide pour conserver l'actuelle)" : ""}</label>
        <input class="field__input" id="b-photo" name="photo" type="file" accept="image/*">
      </div>
      <p class="form-error" id="b-error" role="alert" hidden></p>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost btn--dark" data-modal-close>Annuler</button>
        <button type="submit" class="btn btn--primary" id="b-submit">${b.id ? "Enregistrer" : "Ajouter"}</button>
      </div>
    </form>`;
}

function openForm(bien = {}) {
  openAdminModal(bien.id ? "Modifier le bien" : "Ajouter un bien", formHTML(bien));
  const form = document.getElementById("bien-form");
  const errorBox = document.getElementById("b-error");
  const submitBtn = document.getElementById("b-submit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Enregistrement…";
    try {
      const data = {
        nom: form.nom.value.trim(),
        adresse: form.adresse.value.trim(),
        prix: Number(form.prix.value),
        disponibilite: form.disponibilite.value,
        chambres: Number(form.chambres.value) || 0,
        sallesDeBain: Number(form.sallesDeBain.value) || 0,
        surface: Number(form.surface.value) || 0,
        description: form.description.value.trim(),
      };

      const file = form.photo.files[0];
      if (file) {
        data.imageUrl = await uploadToCloudinary(file);
      }

      if (bien.id) {
        await updateDoc(doc(db, COL, bien.id), data);
      } else {
        data.createdAt = serverTimestamp();
        await addDoc(collection(db, COL), data);
      }
      closeAdminModal();
    } catch (err) {
      errorBox.textContent = "Erreur : " + (err.message || "enregistrement impossible.");
      errorBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = bien.id ? "Enregistrer" : "Ajouter";
    }
  });
}

async function removeBien(b) {
  if (!confirm(`Supprimer « ${b.nom} » ? Cette action est définitive.`)) return;
  try {
    await deleteDoc(doc(db, COL, b.id));
  } catch (err) {
    alert("Suppression impossible : " + (err.message || err));
  }
}

function renderRows(list) {
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--slate)">Aucun bien pour le moment.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map((b) => `
    <tr>
      <td>${b.imageUrl ? `<img src="${esc(b.imageUrl)}" alt="">` : "—"}</td>
      <td>${esc(b.nom)}</td>
      <td>${esc(b.adresse) || "—"}</td>
      <td>${prix(b.prix)}</td>
      <td>${esc(b.chambres) || "—"}</td>
      <td>${b.surface ? esc(b.surface) + " m²" : "—"}</td>
      <td>${b.disponibilite === "indisponible"
            ? '<span class="badge badge--out">Indisponible</span>'
            : '<span class="badge">Disponible</span>'}</td>
      <td>
        <button class="table-action table-action--edit" data-edit="${b.id}">Modifier</button>
        <button class="table-action table-action--delete" data-del="${b.id}">Supprimer</button>
      </td>
    </tr>`).join("");
}

function initBiens() {
  if (!tbody) return;
  if (addBtn) addBtn.addEventListener("click", () => openForm());
  tbody.addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) openForm(cache.find((b) => b.id === edit.dataset.edit) || {});
    if (del) removeBien(cache.find((b) => b.id === del.dataset.del) || {});
  });
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    cache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderRows(cache);
  }, (err) => {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#b3261e">Erreur de chargement : ${esc(err.message)}</td></tr>`;
  });
}

initBiens();
