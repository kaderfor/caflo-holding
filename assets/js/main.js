/* =========================================================================
   CAFLO HOLDING — main.js
   Module front-end partagé par toutes les pages publiques.
   Étape 4 : navigation, animations, interactions, optimisations.
   Aucune dépendance à Firebase (intégré à l'étape 5).

   Expose window.CAFLO.{ openModal, closeModal } pour que les scripts
   de catalogue (logistique.js / immobilier.js) puissent ouvrir la
   fenêtre « Voir détails » aux étapes 7 et 8.
   ========================================================================= */

import { LOGO_URL } from '../../firebase/firebase-config.js';

// Signale que JavaScript est actif : le CSS ne masque les .reveal que dans ce cas.
document.documentElement.classList.add('js');

const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------
   1. Logo depuis Firebase (source unique : LOGO_URL)
   ------------------------------------------------------------------------- */
function applyLogo() {
  if (!LOGO_URL) return; // si vide, on garde le logo local de secours
  document.querySelectorAll('img[data-logo]').forEach((img) => {
    img.src = LOGO_URL;
  });
}

/* -------------------------------------------------------------------------
   2. Année automatique dans le footer
   ------------------------------------------------------------------------- */
function setFooterYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = year;
  });
}

/* -------------------------------------------------------------------------
   2. Navigation mobile (bouton burger)
   ------------------------------------------------------------------------- */
function initNav() {
  const toggle = document.querySelector('.nav__toggle');
  const list = document.querySelector('.nav__list');
  if (!toggle || !list) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!open);
  });

  // Fermer après un clic sur un lien (navigation interne fluide sur mobile)
  list.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Fermer au clic en dehors du menu
  document.addEventListener('click', (e) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (!e.target.closest('.nav')) setOpen(false);
  });

  // Fermer avec la touche Échap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  // Réinitialiser en passant sur grand écran (le menu horizontal est toujours visible)
  window.matchMedia('(min-width: 992px)').addEventListener('change', (ev) => {
    if (ev.matches) setOpen(false);
  });
}

/* -------------------------------------------------------------------------
   3. Apparition des éléments au défilement (IntersectionObserver)
   ------------------------------------------------------------------------- */
function initReveal() {
  const targets = document.querySelectorAll(
    '.section__title, .section__lead, .card, .stat, .value, ' +
    '.gallery__item, .page-header__title, .page-header__subtitle, .cta-band__inner'
  );
  if (!targets.length) return;

  // Si le mouvement est réduit, on affiche tout sans animation.
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  targets.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      // Léger décalage pour les éléments d'une même grille
      const group = entry.target.parentElement;
      const siblings = group ? [...group.children].filter((c) => c.classList.contains('reveal')) : [];
      const index = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = index > 0 ? `${Math.min(index, 6) * 70}ms` : '0ms';
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------
   4. Compteurs animés (section « Quelques chiffres »)
   ------------------------------------------------------------------------- */
function initCounters() {
  const numbers = document.querySelectorAll('.stat__number');
  if (!numbers.length) return;

  const animate = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\D*)(\d+)(\D*)$/); // préfixe, nombre, suffixe
    if (!match) return;
    const [, prefix, digits, suffix] = match;
    const target = parseInt(digits, 10);

    if (prefersReducedMotion) { el.textContent = raw; return; }

    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = prefix + Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    numbers.forEach(animate);
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { animate(entry.target); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  numbers.forEach((n) => observer.observe(n));
}

/* -------------------------------------------------------------------------
   5. Contrôleur de modale réutilisable
   Ouvre/ferme n'importe quel élément [data-modal].
   ------------------------------------------------------------------------- */
let lastFocused = null;

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  lastFocused = document.activeElement;
  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const focusable = modal.querySelector('button, a, input, select, textarea, [tabindex]');
  if (focusable) focusable.focus();
}

function closeModal(modal) {
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

function initModals() {
  // Fermeture : bouton croix, overlay, ou attribut data-modal-close
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-modal-close]')) {
      closeModal(e.target.closest('[data-modal]'));
    }
    // Ouverture déclarative : <button data-modal-open="vehicule-modal">
    const opener = e.target.closest('[data-modal-open]');
    if (opener) openModal(opener.getAttribute('data-modal-open'));
  });

  // Fermeture avec la touche Échap
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('[data-modal]:not([hidden])').forEach(closeModal);
  });
}

/* -------------------------------------------------------------------------
   6. Optimisation légère des images (chargement différé)
   ------------------------------------------------------------------------- */
function optimizeImages() {
  document.querySelectorAll('img').forEach((img) => {
    if (img.hasAttribute('data-logo')) return;          // logo : chargement immédiat
    if (!img.hasAttribute('loading')) img.loading = 'lazy';
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
  });
}

/* -------------------------------------------------------------------------
   Initialisation
   ------------------------------------------------------------------------- */
function init() {
  applyLogo();
  setFooterYear();
  initNav();
  initReveal();
  initCounters();
  initModals();
  optimizeImages();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// API publique pour les scripts de catalogue (étapes 7-8)
window.CAFLO = { openModal, closeModal };

export { openModal, closeModal };
