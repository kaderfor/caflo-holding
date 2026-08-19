// =========================================================================
// CAFLO HOLDING — Tableau de bord administrateur
// -------------------------------------------------------------------------
// Protège la page, affiche le compte courant, gère la navigation du menu
// latéral, la déconnexion, et fournit la MODALE d'ajout/modification
// réutilisée par la gestion des véhicules (étape 7) et des biens (étape 8).
// =========================================================================

import { watchAuth, signOutAdmin } from "./auth.js";

/* --- 1. Protection de la page ----------------------------------------- */
document.body.style.visibility = "hidden";

watchAuth((user) => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }
  document.body.style.visibility = "visible";
  const userEl = document.querySelector("[data-user]");
  if (userEl) userEl.textContent = user.email;
});

/* --- 2. Navigation du menu latéral ------------------------------------ */
function initTabs() {
  const links = document.querySelectorAll(".sidebar__link[data-tab]");
  const panels = document.querySelectorAll("[data-panel]");
  const show = (tab) => {
    links.forEach((l) => l.classList.toggle("sidebar__link--active", l.dataset.tab === tab));
    panels.forEach((p) => { p.hidden = p.dataset.panel !== tab; });
  };
  links.forEach((link) => {
    link.addEventListener("click", (e) => { e.preventDefault(); show(link.dataset.tab); });
  });
}

/* --- 3. Déconnexion ---------------------------------------------------- */
function initLogout() {
  const btn = document.getElementById("logout-btn");
  if (btn) btn.addEventListener("click", () => signOutAdmin());
}

/* --- 4. Modale d'ajout / modification (partagée) ---------------------- */
const modal = document.getElementById("admin-modal");

export function openAdminModal(title, bodyHTML) {
  if (!modal) return;
  modal.querySelector("[data-modal-title]").textContent = title;
  modal.querySelector("[data-modal-body]").innerHTML = bodyHTML;
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  const first = modal.querySelector("input, select, textarea, button");
  if (first) first.focus();
}

export function closeAdminModal() {
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  modal.querySelector("[data-modal-body]").innerHTML = "";
}

// Fermeture : croix, clic sur le fond, touche Échap
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-modal-close]")) closeAdminModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) closeAdminModal();
});

initTabs();
initLogout();
