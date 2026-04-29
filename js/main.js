/* ============================================================
   Green Man's — Shared Site JS
   ============================================================ */

(function () {
  'use strict';

  /* ── Mobile nav toggle ─────────────────────────────────── */
  const toggle = document.querySelector('.nav-toggle');
  const menu   = document.getElementById('mobile-menu');

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });

    // Close when a mobile link is clicked
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── Mark current page in nav ──────────────────────────── */
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach(function (el) {
    if (el.getAttribute('data-nav') === page) {
      el.setAttribute('aria-current', 'page');
    } else {
      el.removeAttribute('aria-current');
    }
  });

  /* ── Seasonal banner dismiss ───────────────────────────── */
  const seasonalClose = document.querySelector('.seasonal-close');
  const seasonalBanner = document.querySelector('.seasonal-banner');
  if (seasonalClose && seasonalBanner) {
    seasonalClose.addEventListener('click', function () {
      seasonalBanner.style.display = 'none';
    });
  }

  /* ── Contact form client-side validation ───────────────── */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      let valid = true;

      form.querySelectorAll('[required]').forEach(function (field) {
        const errEl = document.getElementById(field.id + '-err');
        if (!field.value.trim()) {
          field.setAttribute('aria-invalid', 'true');
          if (errEl) errEl.classList.add('show');
          valid = false;
        } else {
          field.removeAttribute('aria-invalid');
          if (errEl) errEl.classList.remove('show');
        }
      });

      // Email format check
      const emailField = form.querySelector('[type="email"]');
      if (emailField && emailField.value.trim()) {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value);
        const errEl = document.getElementById(emailField.id + '-err');
        if (!ok) {
          emailField.setAttribute('aria-invalid', 'true');
          if (errEl) { errEl.textContent = 'Please enter a valid email.'; errEl.classList.add('show'); }
          valid = false;
        }
      }

      if (!valid) {
        e.preventDefault();
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Optimistic success message (Formspree will redirect or handle)
      // Uncomment if using AJAX submission instead of native POST:
      // e.preventDefault();
      // document.getElementById('form-success').classList.add('show');
      // form.reset();
    });

    // Live clear errors on input
    form.querySelectorAll('[required]').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.value.trim()) {
          field.removeAttribute('aria-invalid');
          const errEl = document.getElementById(field.id + '-err');
          if (errEl) errEl.classList.remove('show');
        }
      });
    });
  }

})();
