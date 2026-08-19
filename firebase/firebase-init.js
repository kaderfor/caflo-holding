// =========================================================================
// CAFLO HOLDING — Initialisation Firebase
// -------------------------------------------------------------------------
// SDK modulaire chargé depuis le CDN officiel Google (aucune installation
// npm nécessaire) : compatible Hostinger, Netlify et GitHub Pages.
//
// Ce fichier initialise l'application une seule fois et expose les trois
// services utilisés dans le projet : Authentication, Firestore et Storage.
// Les autres modules font simplement :  import { auth, db, storage } from "..."
// =========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth }       from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore }  from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { getStorage }    from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";

import { firebaseConfig } from "./firebase-config.js";

// Initialise l'application Firebase à partir de la configuration.
const app = initializeApp(firebaseConfig);

// Services partagés dans tout le site.
export const auth    = getAuth(app);       // connexion administrateur
export const db      = getFirestore(app);  // véhicules et biens
export const storage = getStorage(app);    // images

export { app };
