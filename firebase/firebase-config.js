// =========================================================================
// CAFLO HOLDING — Configuration Firebase
// -------------------------------------------------------------------------
// Projet utilisé : "noura-creation" (plan Blaze actif -> Storage disponible).
//
// Ces clés ne sont PAS secrètes : elles identifient le projet côté navigateur.
// La sécurité réelle est assurée par les règles Firestore et Storage
// (voir documents/firebase-setup.md).
// =========================================================================

export const firebaseConfig = {
  apiKey:            "AIzaSyAeY61NoAC0011BEGY3fuorXnKgH5FsdMs",
  authDomain:        "noura-creation.firebaseapp.com",
  projectId:         "noura-creation",
  storageBucket:     "noura-creation.firebasestorage.app",
  messagingSenderId: "833437778951",
  appId:             "1:833437778951:web:64deb21c0cff5778a016a2"
};

// -------------------------------------------------------------------------
// LOGO : servi en local depuis assets/img/logo.png (déposé dans le projet).
// LOGO_URL est laissé vide -> le JavaScript n'écrase pas le src local.
// Pour repasser le logo sur Firebase un jour : remettre ici l'URL https.
// -------------------------------------------------------------------------
export const LOGO_URL = "";
export const CLOUDINARY_CLOUD_NAME = "h4s2nxus";
export const CLOUDINARY_UPLOAD_PRESET = "caflosite";