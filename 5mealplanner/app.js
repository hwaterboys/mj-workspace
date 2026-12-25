// Five-Dollar Table — static preview form handling (no backend)
(function () {
  'use strict';
  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
  var STORAGE_KEY = 'fdt-preview-signups';
  var PREVIEW_NOTE = 'Signups are currently saved locally in preview mode until an email service is connected.';

  function setError(form, name, msg) {
    var input = form.elements[name];
    if (!input) return;
    var err = document.getElementById(input.getAttribute('aria-describedby'));
    if (err) err.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  function clientValidate(form) {
    var errors = {};
    var name = (form.elements.name.value || '').trim();
    var email = (form.elements.email.value || '').trim();
    if (!name) errors.name = 'Please enter your name.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
    if (!form.elements.consent.checked) errors.consent = 'Please check the box so we can email you.';
    if (form.elements.orgName && !(form.elements.orgName.value || '').trim()) {
      errors.orgName = 'Please enter your organization’s name.';
    }
    return errors;
  }

  function showErrors(form, errors) {
    ['name', 'email', 'consent', 'orgName'].forEach(function (f) { setError(form, f, errors[f]); });
    var first = ['name', 'email', 'orgName', 'consent'].filter(function (f) { return errors[f]; })[0];
    if (first && form.elements[first]) form.elements[first].focus();
  }

  function showThanks(form, message, title) {
    var card = form.parentElement;
    var thanks = card.querySelector('.thanks');
    form.hidden = true;
    thanks.querySelector('.thanks-msg').textContent = message;
    if (title) thanks.querySelector('.thanks-title').textContent = title;
    thanks.hidden = false;
    thanks.focus();
  }

  function readStore() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        households: Array.isArray(parsed.households) ? parsed.households : [],
        orgs: Array.isArray(parsed.orgs) ? parsed.orgs : []
      };
    } catch (err) {
      return { households: [], orgs: [] };
    }
  }

  function writeStore(store) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function cleanText(value, max) {
    return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function saveSignup(form) {
    var kind = form.getAttribute('data-list') === 'orgs' ? 'orgs' : 'households';
    var store = readStore();
    var email = cleanText(form.elements.email.value, 254).toLowerCase();
    var record = {
      name: cleanText(form.elements.name.value, 100),
      email: email,
      consent: true,
      source: cleanText(form.elements.source && form.elements.source.value, 60) || 'website',
      createdAt: new Date().toISOString()
    };
    if (kind === 'orgs') {
      record.orgName = cleanText(form.elements.orgName.value, 150);
      record.orgType = cleanText(form.elements.orgType && form.elements.orgType.value, 40);
    }

    var duplicate = store[kind].some(function (row) {
      if (row.email !== email) return false;
      if (kind !== 'orgs') return true;
      return String(row.orgName || '').toLowerCase() === record.orgName.toLowerCase();
    });

    if (!duplicate) {
      store[kind].push(record);
      writeStore(store);
    }
    return { kind: kind, duplicate: duplicate };
  }

  document.querySelectorAll('form.signup-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      status.textContent = '';
      status.classList.remove('is-error');

      if (form.elements.website && cleanText(form.elements.website.value, 200)) {
        showThanks(form, PREVIEW_NOTE, 'Thank you!');
        return;
      }

      var errors = clientValidate(form);
      showErrors(form, errors);
      if (Object.keys(errors).length) return;

      var btn = form.querySelector('button[type="submit"]');
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Saving…';

      try {
        var result = saveSignup(form);
        if (result.duplicate) {
          showThanks(
            form,
            (result.kind === 'orgs'
              ? 'You’re already on the organization interest list on this device. '
              : 'Good news: this email is already saved on this device. ') + PREVIEW_NOTE,
            'Already on the list'
          );
        } else {
          showThanks(
            form,
            (result.kind === 'orgs'
              ? 'Your organization is on the interest list in this browser. '
              : 'You’re in! This signup is saved in this browser. ') + PREVIEW_NOTE,
            result.kind === 'orgs' ? 'Thank you!' : 'You’re in!'
          );
        }
      } catch (err) {
        status.textContent = 'This browser could not save the signup locally. Check that storage is allowed and try again.';
        status.classList.add('is-error');
      }

      btn.disabled = false;
      btn.textContent = label;
    });

    form.addEventListener('input', function (e) { if (e.target.name) setError(form, e.target.name, ''); });
    form.addEventListener('change', function (e) { if (e.target.name === 'consent') setError(form, 'consent', ''); });
  });

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = String(new Date().getFullYear());
})();
