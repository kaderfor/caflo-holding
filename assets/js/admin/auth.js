// =========================================================================
// CAFLO HOLDING — Authentification administrateur
// -------------------------------------------------------------------------
// Gère la connexion (login.html), la déconnexion et la protection des pages
// réservées. Un seul compte administrateur existe (créé dans la console
// Firebase) : toute personne connectée EST donc l'administrateur.
//
// Ce module :
//   - branche automatiquement le formulaire de connexion s'il est présent ;
//   - applique le logo Firebase aux pages admin ;
//   - expose watchAuth() et signOutAdmin() pour dashboard.js.
// =========================================================================

import { auth } from "../../../firebase/firebase-init.js";
import { LOGO_URL } from "../../../firebase/firebase-config.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

/* --- Logo (même source unique que le site public) --------------------- */
if (LOGO_URL) {
  document.querySelectorAll("img[data-logo]").forEach((img) => { img.src = LOGO_URL; });
}

/* --- Messages d'erreur en français ------------------------------------ */
function messageErreur(code) {
  switch (code) {
    case "auth/invalid-email":       return "Adresse e-mail invalide.";
    case "auth/missing-password":    return "Merci de saisir votre mot de passe.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":      return "E-mail ou mot de passe incorrect.";
    case "auth/too-many-requests":   return "Trop de tentatives. Réessayez dans quelques minutes.";
    case "auth/network-request-failed": return "Problème de connexion réseau.";
    default:                         return "Connexion impossible. Réessayez.";
  }
}

/* --- Surveillance de l'état de connexion ------------------------------ */
export function watchAuth(callback) {
  onAuthStateChanged(auth, callback);
}

/* --- Déconnexion ------------------------------------------------------- */
export async function signOutAdmin() {
  await signOut(auth);
  window.location.replace("login.html");
}

/* --- Branchement du formulaire de connexion (page login.html) --------- */
function initLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return; // pas sur la page de connexion

  const errorBox = document.getElementById("login-error");
  const submit = form.querySelector('button[type="submit"]');

  // Si l'admin est déjà connecté, on l'envoie directement au tableau de bord.
  onAuthStateChanged(auth, (user) => {
    if (user) window.location.replace("dashboard.html");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.hidden = true;

    const email = form.email.value.trim();
    const password = form.password.value;

    submit.disabled = true;
    submit.textContent = "Connexion…";
    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.replace("dashboard.html");
    } catch (err) {
      if (errorBox) {
        errorBox.textContent = messageErreur(err.code);
        errorBox.hidden = false;
      }
      submit.disabled = false;
      submit.textContent = "Se connecter";
    }
  });
}

initLoginForm();
