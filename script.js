/**
 * FinPokras — interactions
 * - Mobile navigation
 * - Sticky header state
 * - Smooth anchor scrolling
 * - Product -> form prefill
 * - Phone input mask (simple)
 * - Form validation & mailto fallback
 * - Reveal on scroll
 * - Lightbox for certificates
 */
(() => {
  'use strict';

  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Header scroll state ----------
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile nav ----------
  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add('is-open');
    navToggle.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('nav-open');
  }
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('is-open');
      isOpen ? closeNav() : openNav();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (header && header.contains(e.target)) return;
      closeNav();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });

    // Reset on desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 920) {
          closeNav();
        }
      }, 100);
    });
  }

  // ---------- Smooth anchor scrolling ----------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    closeNav();
    smoothScrollTo(target);
    // update hash without jump
    history.pushState(null, '', href);
  });

  // ---------- Product -> form prefill ----------
  const productSelect = document.getElementById('productSelect');
  const leadForm = document.getElementById('leadForm');
  const leadName = leadForm ? leadForm.querySelector('input[name="name"]') : null;

  function prefillProduct(product) {
    if (!productSelect) return;
    const value = (product || '').trim();
    if (!value) return;

    let matched = false;
    Array.from(productSelect.options).forEach((opt) => {
      if (opt.value === value || opt.textContent.trim() === value) {
        productSelect.value = opt.value;
        matched = true;
      }
    });

    if (!matched) {
      // Add a temporary option so we preserve the context
      let temp = productSelect.querySelector('option[data-temp="1"]');
      if (!temp) {
        temp = document.createElement('option');
        temp.dataset.temp = '1';
        productSelect.appendChild(temp);
      }
      temp.value = value;
      temp.textContent = value;
      productSelect.value = value;
    }
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-product]');
    if (!trigger) return;
    const product = trigger.getAttribute('data-product');
    if (product) prefillProduct(product);

    // if it's a button that should also scroll to the form
    if (trigger.classList.contains('js-order')) {
      e.preventDefault();
      closeNav();
      smoothScrollTo('#order');
      history.pushState(null, '', '#order');
      // focus name a bit later (after scroll starts)
      setTimeout(() => { if (leadName) leadName.focus({ preventScroll: true }); }, 350);
    }
  });

  // ---------- Phone mask (lightweight, RU-friendly) ----------
  function formatPhone(value) {
    let digits = value.replace(/\D/g, '');
    if (!digits) return '';

    // Normalize leading digit
    if (digits[0] === '8') digits = '7' + digits.slice(1);
    if (digits[0] === '9') digits = '7' + digits; // allow typing 9.. directly
    if (digits[0] !== '7') digits = '7' + digits;

    digits = digits.slice(0, 11); // 7 + 10 digits

    let out = '+7';
    const rest = digits.slice(1);
    if (rest.length > 0) out += ' (' + rest.slice(0, 3);
    if (rest.length >= 3) out += ') ';
    if (rest.length > 3) out += rest.slice(3, 6);
    if (rest.length > 6) out += '-' + rest.slice(6, 8);
    if (rest.length > 8) out += '-' + rest.slice(8, 10);
    return out;
  }

  function attachPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      const start = input.selectionStart;
      const oldLen = input.value.length;
      input.value = formatPhone(input.value);
      // try to keep cursor reasonable
      if (document.activeElement === input) {
        const newLen = input.value.length;
        const delta = newLen - oldLen;
        const pos = Math.max(0, (start || 0) + delta);
        input.setSelectionRange(pos, pos);
      }
    });

    input.addEventListener('focus', () => {
      if (!input.value.trim()) input.value = '+7 (';
    });

    input.addEventListener('blur', () => {
      if (input.value.replace(/\D/g, '').length <= 1) input.value = '';
    });
  }

  document.querySelectorAll('input[type="tel"]').forEach(attachPhoneMask);

  // ---------- Form handling ----------
  function showStatus(el, message, isError) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', !!isError);
    el.classList.add('is-show');
  }

  function clearStatus(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.remove('is-error', 'is-show');
  }

  function isValidPhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.length === 11 && digits[0] === '7';
  }

  function handleFormSubmit(form, statusEl, extraFieldsGetter) {
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearStatus(statusEl);

      const nameInput = form.querySelector('[name="name"]');
      const phoneInput = form.querySelector('[name="phone"]');
      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';

      let hasError = false;
      if (nameInput) nameInput.classList.remove('has-error');
      if (phoneInput) phoneInput.classList.remove('has-error');

      if (name.length < 2) {
        if (nameInput) nameInput.classList.add('has-error');
        hasError = true;
      }
      if (!isValidPhone(phone)) {
        if (phoneInput) phoneInput.classList.add('has-error');
        hasError = true;
      }

      if (hasError) {
        showStatus(statusEl, 'Пожалуйста, укажите имя и корректный номер телефона.', true);
        return;
      }

      const extras = extraFieldsGetter ? extraFieldsGetter(form) : {};
      const subject = 'Заявка с сайта FinPokras';
      const lines = [
        'Новая заявка с сайта finpokras.ru (новая версия)',
        '',
        'Имя: ' + name,
        'Телефон: ' + phone
      ];
      Object.keys(extras).forEach((k) => {
        if (extras[k]) lines.push(k + ': ' + extras[k]);
      });
      lines.push('', 'Дата: ' + new Date().toLocaleString('ru-RU'));

      const body = lines.join('\n');
      const mailto = 'mailto:zakaz@stk78.ru?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      showStatus(statusEl, 'Сейчас откроется почта для отправки заявки. Если не открылось — позвоните нам или напишите в WhatsApp.', false);

      // small delay so the user sees the message
      setTimeout(() => {
        window.location.href = mailto;
      }, 250);

      form.reset();
      // keep +7 UX consistent after reset
    });
  }

  handleFormSubmit(leadForm, document.getElementById('formStatus'), (form) => {
    const product = form.querySelector('[name="product"]');
    return { 'Интересует': product ? product.value : '' };
  });

  handleFormSubmit(document.getElementById('contactForm'), document.getElementById('contactFormStatus'), (form) => {
    const message = form.querySelector('[name="message"]');
    return { 'Комментарий': message ? message.value.trim() : '' };
  });

  // ---------- Reveal on scroll ----------
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Lightbox ----------
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || 'Сертификат';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.js-lightbox');
    if (trigger) {
      e.preventDefault();
      const src = trigger.getAttribute('data-src');
      const img = trigger.querySelector('img');
      openLightbox(src, img ? img.alt : 'Сертификат');
      return;
    }
    if (e.target === lightbox) closeLightbox();
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
})();




