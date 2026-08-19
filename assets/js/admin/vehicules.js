// =========================================================================
// CAFLO HOLDING — Gestion des véhicules (back-office)
// -------------------------------------------------------------------------
// Ajout, modification, suppression et téléversement des images des véhicules.
// Données -> Firestore (collection "vehicules"), images -> Storage ("vehicules/").
// Le tableau se met à jour en temps réel (onSnapshot) : toute modification
// est immédiatement reflétée ici ET sur la page publique Logistique.
// =========================================================================

import { db, storage } from "../../../firebase/firebase-init.js";
import { openAdminModal, closeAdminModal } from "./dashboard.js";
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import {
  ref, uploadBytes, getDownloadURL, deleteObject
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";

const COL = "vehicules";
const tbody = document.querySelector("[data-vehicules-tbody]");
const addBtn = document.querySelector('[data-add="vehicule"]');

// Cache local des véhicules (pour pré-remplir le formulaire de modification)
let cache = [];

/* --- Utilitaires ------------------------------------------------------- */
const prix = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0) + " FCFA";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* --- Formulaire (ajout ou modification) -------------------------------- */
function formHTML(v = {}) {
  return `
    <form id="vehicule-form" class="admin-form">
      <div class="field">
        <label class="field__label" for="v-nom">Nom *</label>
        <input class="field__input" id="v-nom" name="nom" required value="${esc(v.nom)}">
      </div>
      <div class="form-row">
        <div class="field">
          <label class="field__label" for="v-marque">Marque</label>
          <input class="field__input" id="v-marque" name="marque" value="${esc(v.marque)}">
        </div>
        <div class="field">
          <label class="field__label" for="v-modele">Modèle</label>
          <input class="field__input" id="v-modele" name="modele" value="${esc(v.modele)}">
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label class="field__label" for="v-prix">Prix (FCFA) *</label>
          <input class="field__input" id="v-prix" name="prix" type="number" min="0" required value="${esc(v.prix)}">
        </div>
        <div class="field">
          <label class="field__label" for="v-dispo">Disponibilité</label>
          <select class="field__select" id="v-dispo" name="disponibilite">
            <option value="disponible"${v.disponibilite !== "indisponible" ? " selected" : ""}>Disponible</option>
            <option value="indisponible"${v.disponibilite === "indisponible" ? " selected" : ""}>Indisponible</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="v-desc">Description</label>
        <textarea class="field__textarea" id="v-desc" name="description">${esc(v.description)}</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="v-photo">Photo ${v.id ? "(laisser vide pour conserver l'actuelle)" : ""}</label>
        <input class="field__input" id="v-photo" name="photo" type="file" accept="image/*"${v.id ? "" : ""}>
      </div>
      <p class="form-error" id="v-error" role="alert" hidden></p>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost btn--dark" data-modal-close>Annuler</button>
        <button type="submit" class="btn btn--primary" id="v-submit">${v.id ? "Enregistrer" : "Ajouter"}</button>
      </div>
    </form>`;
}

/* --- Ouvre le formulaire ---------------------------------------------- */
function openForm(vehicule = {}) {
  openAdminModal(vehicule.id ? "Modifier le véhicule" : "Ajouter un véhicule", formHTML(vehicule));
  const form = document.getElementById("vehicule-form");
  const errorBox = document.getElementById("v-error");
  const submitBtn = document.getElementById("v-submit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Enregistrement…";

    try {
      const data = {
        nom: form.nom.value.trim(),
        marque: form.marque.value.trim(),
        modele: form.modele.value.trim(),
        prix: Number(form.prix.value),
        disponibilite: form.disponibilite.value,
        description: form.description.value.trim(),
      };

      const file = form.photo.files[0];
      if (file) {
        // Téléverse la nouvelle image puis récupère son URL
        const path = `${COL}/${Date.now()}_${file.name}`;
        const snap = await uploadBytes(ref(storage, path), file);
        data.imageUrl = await getDownloadURL(snap.ref);
        data.imagePath = path;
      }

      if (vehicule.id) {
        await updateDoc(doc(db, COL, vehicule.id), data);
        // Supprime l'ancienne image si elle a été remplacée
        if (file && vehicule.imagePath) {
          deleteObject(ref(storage, vehicule.imagePath)).catch(() => {});
        }
      } else {
        data.createdAt = serverTimestamp();
        await addDoc(collection(db, COL), data);
      }
      closeAdminModal();
    } catch (err) {
      errorBox.textContent = "Erreur : " + (err.message || "enregistrement impossible.");
      errorBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = vehicule.id ? "Enregistrer" : "Ajouter";
    }
  });
}

/* --- Suppression ------------------------------------------------------- */
async function removeVehicule(v) {
  if (!confirm(`Supprimer « ${v.nom} » ? Cette action est définitive.`)) return;
  try {
    await deleteDoc(doc(db, COL, v.id));
    if (v.imagePath) deleteObject(ref(storage, v.imagePath)).catch(() => {});
  } catch (err) {
    alert("Suppression impossible : " + (err.message || err));
  }
}

/* --- Affichage du tableau (temps réel) -------------------------------- */
function renderRows(list) {
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--slate)">Aucun véhicule pour le moment.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map((v) => `
    <tr>
      <td>${v.imageUrl ? `<img src="${esc(v.imageUrl)}" alt="">` : "—"}</td>
      <td>${esc(v.nom)}</td>
      <td>${esc(v.marque) || "—"}</td>
      <td>${esc(v.modele) || "—"}</td>
      <td>${prix(v.prix)}</td>
      <td>${v.disponibilite === "indisponible"
            ? '<span class="badge badge--out">Indisponible</span>'
            : '<span class="badge">Disponible</span>'}</td>
      <td>
        <button class="table-action table-action--edit" data-edit="${v.id}">Modifier</button>
        <button class="table-action table-action--delete" data-del="${v.id}">Supprimer</button>
      </td>
    </tr>`).join("");
}

function initVehicules() {
  if (!tbody) return;

  // Bouton "Ajouter"
  if (addBtn) addBtn.addEventListener("click", () => openForm());

  // Actions du tableau (délégation)
  tbody.addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) openForm(cache.find((v) => v.id === edit.dataset.edit) || {});
    if (del) removeVehicule(cache.find((v) => v.id === del.dataset.del) || {});
  });

  // Écoute temps réel de la collection, triée du plus récent au plus ancien
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    cache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderRows(cache);
  }, (err) => {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#b3261e">Erreur de chargement : ${esc(err.message)}</td></tr>`;
  });
}

initVehicules();
