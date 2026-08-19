# CAFLO HOLDING — Site web

Site vitrine professionnel avec espace d'administration.
**HTML5 · CSS3 · JavaScript (modules ES6) · Firebase (Auth, Firestore, Storage).**

Groupe spécialisé en Business Consulting, Logistique, Médias et Immobilier.

---

## Structure

```
caflo-holding/
├── index.html, a-propos.html, business-consulting.html,
│   medias.html, logistique.html, immobilier.html, contact.html
├── admin/            login.html + dashboard.html (espace administrateur)
├── assets/css/       style.css, responsive.css, admin.css
├── assets/js/        main.js, logistique.js, immobilier.js + admin/
├── assets/img/       images fixes (logo.png, hero.jpg, galerie-1..4.jpg)
├── assets/icons/     favicon.svg
├── firebase/         firebase-config.js, firebase-init.js
├── documents/        cahier-des-charges.md, firebase-setup.md
├── robots.txt, sitemap.xml
```

- **Pages Logistique et Immobilier** : contenu dynamique lu depuis Firestore.
- **Dashboard** : ajout / modification / suppression des véhicules et des biens,
  avec upload d'images. Toute modification est reflétée en temps réel sur le site.

---

## Lancer en local

Le site utilise les modules ES6 et Firebase : il faut le servir via HTTP,
**pas** en ouvrant le fichier directement (file://).

- VS Code : extension **Live Server** → clic droit sur `index.html` → *Open with Live Server*.
- Ou en ligne de commande : `python -m http.server` puis ouvrir `http://localhost:8000`.

---

## Configuration Firebase

Tout est détaillé dans **documents/firebase-setup.md**. En résumé :
1. Config du projet déjà renseignée dans `firebase/firebase-config.js` (projet *noura-creation*).
2. Activer **Authentication** (E-mail/Mot de passe) et créer le **compte administrateur**.
3. Créer **Firestore** et publier les règles fournies (lecture publique, écriture admin).
4. Activer **Storage** et publier ses règles.

---

## Déploiement

### GitHub Pages (démo au client)
1. Créer un dépôt et y pousser tout le contenu du dossier.
2. Repo → **Settings → Pages** → Source : branche `main`, dossier `/root` → Save.
3. Le site est publié sur `https://<pseudo>.github.io/<repo>/`.
   Les chemins étant relatifs, tout fonctionne dans ce sous-dossier.

### Netlify (version définitive)
1. Netlify → **Add new site → Deploy manually** : glisser-déposer le dossier.
   (ou connecter le dépôt GitHub pour des mises à jour automatiques.)
2. Récupérer le domaine `.netlify.app` (ou brancher un domaine perso).
3. Firebase → Authentication → **Settings → Domaines autorisés** → ajouter ce domaine,
   sinon la connexion admin sera bloquée en ligne.

---

## À personnaliser avant la mise en production

- [ ] **Liens réseaux sociaux** : remplacer les liens génériques par les vrais
      (footer de chaque page + page Contact) — m'envoyer les 4 URLs.
- [ ] **Carte Contact** : remplacer l'iframe temporaire par le code d'intégration
      exact (Google Maps → Partager → Intégrer une carte).
- [ ] **Images galerie** : déposer `galerie-1.jpg` à `galerie-4.jpg` dans `assets/img/`.
- [ ] **robots.txt / sitemap.xml** : remplacer `VOTRE-DOMAINE` par le domaine final.
- [ ] **og:image** : au besoin, mettre l'URL absolue de l'image de partage.

---

Site conçu et développé par **kaderfor226** — https://kaderfor.github.io/portfolio-kader/
