# Configuration Firebase — CAFLO HOLDING

Ce guide liste **tout ce que tu dois faire dans la console Firebase**
(https://console.firebase.google.com) pour que le site fonctionne.
Le plan Blaze est déjà activé, donc Storage est disponible.

---

## 1. Récupérer la configuration et la coller dans le code

1. Console Firebase → ton projet → roue crantée **Paramètres du projet**.
2. Onglet **Général** → section **Tes applications**.
3. S'il n'y a pas encore d'application Web : clique sur l'icône **`</>`** (Web),
   donne un surnom (ex. « Site CAFLO »), puis **Enregistrer**.
   (Ne coche PAS Firebase Hosting si tu déploies sur Hostinger/Netlify.)
4. Dans **Configuration du SDK**, choisis **Config** : tu obtiens un objet
   `firebaseConfig { apiKey, authDomain, projectId, ... }`.
5. Recopie ces valeurs dans **`firebase/firebase-config.js`** à la place des
   `A_REMPLACER`.

> Ces clés ne sont pas secrètes : elles servent juste à identifier ton projet
> côté navigateur. La vraie sécurité vient des règles ci-dessous.

---

## 2. Activer l'authentification (un seul administrateur)

1. Menu de gauche → **Compilation → Authentication** → **Commencer**.
2. Onglet **Sonde / Sign-in method** → active **Adresse e-mail/Mot de passe**.
3. Onglet **Users** → **Ajouter un utilisateur** → saisis l'e-mail et le mot de
   passe de l'administrateur. **C'est le seul compte** qui pourra se connecter
   au tableau de bord.

---

## 3. Créer la base de données Firestore

1. Menu → **Compilation → Firestore Database** → **Créer une base de données**.
2. Choisis un emplacement (ex. `eur3` si tu vises l'Europe/Afrique de l'Ouest).
3. Démarre en **mode production** (on met les vraies règles juste après).
4. Les collections `vehicules` et `biens` se créeront **automatiquement** dès
   le premier ajout depuis le tableau de bord — rien à créer à la main.

### Règles Firestore

Onglet **Règles** de Firestore → colle exactement ceci → **Publier** :

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Tout le monde peut LIRE les véhicules et les biens (pages publiques)
    match /vehicules/{id} {
      allow read: if true;
      allow write: if request.auth != null;   // seul l'admin connecté écrit
    }
    match /biens/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    // Tout le reste est fermé par défaut
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

> Comme il n'existe qu'un seul compte, `request.auth != null` signifie
> concrètement « c'est l'administrateur ». Si un jour tu ajoutes d'autres
> comptes, il faudra restreindre par identifiant (UID).

---

## 4. Configurer Storage (images)

1. Menu → **Compilation → Storage** → **Commencer** (le plan Blaze étant actif,
   c'est disponible).
2. Choisis le même emplacement que Firestore.

### Règles Storage

Onglet **Règles** de Storage → colle ceci → **Publier** :

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;                 // images visibles publiquement
      allow write: if request.auth != null; // seul l'admin téléverse
    }
  }
}
```

Organisation conseillée des dossiers dans Storage :
`vehicules/…` pour les photos de véhicules, `biens/…` pour l'immobilier,
`logo/…` pour le logo. Le code créera ces chemins automatiquement au
téléversement.

---

## 5. Mettre le logo en ligne

1. Storage → **Importer un fichier** → dépose le logo (idéalement un `.png`
   ou `.svg` sur fond transparent) dans un dossier `logo/`.
2. Clique sur le fichier importé → copie son **URL de téléchargement**.
3. Colle cette URL dans `firebase/firebase-config.js` → variable `LOGO_URL`.
   (Ou envoie-la moi, je la place et je branche l'affichage du logo.)

---

## 6. Autoriser tes domaines (au moment de la mise en ligne)

Quand le site sera en ligne (Hostinger / Netlify / ton domaine) :
Authentication → **Settings** → **Domaines autorisés** → ajoute ton domaine,
sinon la connexion admin sera bloquée depuis le site public.
(`localhost` est déjà autorisé pour tes tests.)

---

## Récapitulatif de ce que TU me fournis

- [ ] L'objet `firebaseConfig` (étape 1) — à coller ou à m'envoyer.
- [ ] L'URL de téléchargement du logo (étape 5) — pour l'afficher partout.

Le reste (activer Auth, créer l'admin, publier les règles) se fait
uniquement dans ta console, en suivant ce guide.
