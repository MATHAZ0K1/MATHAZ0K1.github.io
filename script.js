(() => {
  'use strict';

  // Mobile navigation: keep the button state and accessible label in sync.
  const initMobileMenu = () => {
    const menuButton = document.getElementById('menuBtn');
    const navigation = document.getElementById('navigation');
    if (!menuButton || !navigation) return;

    const closeMenu = () => {
      navigation.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
      navigation.classList.toggle('open', isOpen);
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (navigation.classList.contains('open') &&
          !navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 750) closeMenu();
    });
  };

  // Highlight the navigation link corresponding to the visible section.
  const initSectionObserver = () => {
    const navigation = document.getElementById('navigation');
    if (!navigation || !('IntersectionObserver' in window)) return;
    const links = [...navigation.querySelectorAll('a[href^="#"]')];
    const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach((link) => {
        const active = link.getAttribute('href') === `#${visible.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.1, 0.25, 0.5] });
    sections.forEach((section) => observer.observe(section));
  };

  // Currency-aware budget validation and accessible mailto form submission.
  const initContactForm = () => {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const budget = document.getElementById('budget');
    const currency = document.getElementById('currency');
    const error = document.getElementById('budgetError');
    const status = document.getElementById('formStatus');
    const minimumDigits = () => currency.value === 'EUR' ? 4 : 6;

    const validateBudget = (showEmpty = false) => {
      const digits = budget.value.replace(/\D/g, '');
      const minimum = minimumDigits();
      const valid = digits.length >= minimum;
      budget.setAttribute('aria-invalid', String(!valid));
      error.textContent = valid ? '' : (digits.length === 0 && !showEmpty
        ? `Saisissez un budget d'au moins ${minimum} chiffres.`
        : `Le budget en ${currency.value} doit contenir au moins ${minimum} chiffres.`);
      budget.setCustomValidity(valid ? '' : error.textContent);
      return valid;
    };

    budget.addEventListener('input', () => validateBudget(true));
    currency.addEventListener('change', () => validateBudget(true));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const budgetValid = validateBudget(true);
      if (!form.checkValidity() || !budgetValid) {
        form.reportValidity();
        status.textContent = 'Veuillez corriger les champs signalés avant de continuer.';
        const invalid = form.querySelector(':invalid');
        if (invalid) invalid.focus();
        return;
      }

      const data = new FormData(form);
      const reference = `PRJ-${Date.now().toString(36).toUpperCase()}`;
      const amount = Number(data.get('budget')).toLocaleString('fr-FR');
      const currencyLabel = data.get('currency') === 'EUR' ? '€' : 'FCFA';
      const subject = `[PORTFOLIO] ${reference} – Demande de projet – ${data.get('projectType')}`;
      const body = [
        `Référence : ${reference}`,
        `Nom complet : ${data.get('name')}`,
        `Email : ${data.get('email')}`,
        `Téléphone : ${data.get('phone') || 'Non renseigné'}`,
        `Entreprise / établissement : ${data.get('organization') || 'Non renseigné'}`,
        `Type de projet : ${data.get('projectType')}`,
        `Budget estimé : ${amount} ${currencyLabel}`,
        `Délai souhaité : ${data.get('deadline')}`,
        `Contact préféré : ${data.get('preferredContact') || 'Email'}`,
        '',
        'Description détaillée :',
        data.get('message')
      ].join('\n');
      status.textContent = "Votre logiciel de messagerie va s'ouvrir...";
      // encodeURIComponent encodes LF as %0A, preserving mail body line breaks.
      window.location.href = `mailto:nahummathis61@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  };

  initMobileMenu();
  initSectionObserver();
  initContactForm();
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
