/* ACS Cabinets & Shopfitting – website questionnaire
   Step-by-step navigation, autosave to localStorage, show/hide follow-up boxes.
   Everything still works without JS: all sections show and the form posts normally. */
(function () {
  'use strict';

  var KEY = 'acs-questionnaire-v1';
  var MAX_FILE = 8 * 1024 * 1024;

  var form = document.getElementById('questionnaire');
  if (!form) return;

  var steps = [].slice.call(form.querySelectorAll('.step'));
  var progress = document.getElementById('progress');
  var jump = document.getElementById('step-jump');
  var stepNum = document.getElementById('step-num');
  var stepTotal = document.getElementById('step-total');
  var fill = document.getElementById('progress-fill');
  var status = document.getElementById('save-status');
  var restored = document.getElementById('restored');
  var reveals = [].slice.call(form.querySelectorAll('[data-when]'));
  var qbccField = document.getElementById('s3_about_qbcc');
  var qbccMirror = document.getElementById('qbcc-mirror');
  var logoInput = document.getElementById('s4_logo_file');
  var logoError = document.getElementById('s4_logo_file_error');
  var sendBtn = document.getElementById('send-btn');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = 0;
  var saveTimer = null;

  /* ---------- Storage ---------- */

  function storage() {
    try { return window.localStorage; } catch (e) { return null; }
  }

  function load() {
    var s = storage();
    if (!s) return null;
    try { return JSON.parse(s.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  function save() {
    var s = storage();
    if (!s) return;
    try {
      s.setItem(KEY, JSON.stringify({ values: collect(), step: current, savedAt: Date.now() }));
      status.textContent = 'Saved on this device';
    } catch (e) {
      status.textContent = '';
    }
  }

  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
  }

  function clearSaved() {
    var s = storage();
    if (s) { try { s.removeItem(KEY); } catch (e) {} }
  }

  /* ---------- Reading / writing field values ---------- */

  function fields() {
    return [].slice.call(form.elements).filter(function (el) {
      return el.name && el.name !== 'bot-field' &&
        ['file', 'hidden', 'submit', 'button'].indexOf(el.type) === -1;
    });
  }

  function collect() {
    var v = {};
    fields().forEach(function (el) {
      if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; }
      else if (el.type === 'checkbox') v[el.name] = el.checked;
      else v[el.name] = el.value;
    });
    return v;
  }

  function apply(v) {
    fields().forEach(function (el) {
      if (!Object.prototype.hasOwnProperty.call(v, el.name)) return;
      var val = v[el.name];
      if (el.type === 'radio') el.checked = (el.value === val);
      else if (el.type === 'checkbox') el.checked = !!val;
      else el.value = val;
    });
  }

  /* ---------- Follow-up boxes ("Needs changing", "Other", "Depends") ---------- */

  function updateReveals() {
    reveals.forEach(function (box) {
      var rule = box.getAttribute('data-when');
      var i = rule.indexOf('=');
      var trigger = form.querySelector('[name="' + rule.slice(0, i) + '"][value="' + rule.slice(i + 1) + '"]');
      var on = !!(trigger && trigger.checked);
      box.hidden = !on;
      // Disabled fields aren't submitted, so a correction typed then
      // switched back to "Correct" won't clutter the submission.
      [].forEach.call(box.querySelectorAll('input, textarea, select'), function (el) { el.disabled = !on; });
    });
  }

  function updateQbcc() {
    var val = qbccField.value.trim();
    qbccMirror.textContent = val || 'not filled in yet';
  }

  /* ---------- Steps ---------- */

  function stepTitle(i) { return steps[i].getAttribute('data-title'); }

  function scrollToStep(i) {
    var top = steps[i].getBoundingClientRect().top + window.pageYOffset - progress.offsetHeight - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function showStep(i, move) {
    current = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (s, n) { s.classList.toggle('is-active', n === current); });
    stepNum.textContent = current + 1;
    fill.style.width = ((current + 1) / steps.length * 100) + '%';
    jump.value = String(current);
    if (move) {
      scrollToStep(current);
      steps[current].querySelector('h2').focus({ preventScroll: true });
      save();
    }
  }

  function makeButton(text, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  stepTotal.textContent = steps.length;

  steps.forEach(function (s, i) {
    var opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = (i + 1) + '. ' + stepTitle(i);
    jump.appendChild(opt);

    var nav = document.createElement('div');
    nav.className = 'step-nav';
    if (i > 0) {
      nav.appendChild(makeButton('Back', 'btn--ghost', function () { showStep(i - 1, true); }));
    }
    if (i < steps.length - 1) {
      nav.appendChild(makeButton('Next: ' + stepTitle(i + 1), 'btn--primary', function () { showStep(i + 1, true); }));
    }
    s.appendChild(nav);
  });

  jump.addEventListener('change', function () { showStep(parseInt(jump.value, 10), true); });

  // "Edit in About you" style links: jump to the step holding the field, then focus it.
  [].forEach.call(document.querySelectorAll('[data-goto]'), function (link) {
    link.addEventListener('click', function (e) {
      var target = document.getElementById(link.getAttribute('data-goto'));
      if (!target) return;
      e.preventDefault();
      showStep(steps.indexOf(target.closest('.step')), true);
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- Autosave ---------- */

  form.addEventListener('input', function (e) {
    if (e.target === qbccField) updateQbcc();
    queueSave();
  });
  form.addEventListener('change', function (e) {
    if (e.target.type === 'radio' || e.target.type === 'checkbox') updateReveals();
    queueSave();
  });

  /* ---------- Logo upload size check ---------- */

  logoInput.addEventListener('change', function () {
    var f = logoInput.files && logoInput.files[0];
    var tooBig = !!(f && f.size > MAX_FILE);
    logoError.hidden = !tooBig;
    if (tooBig) logoInput.value = '';
  });

  /* ---------- Clear saved answers ---------- */

  var clearOpen = document.getElementById('clear-open');
  var clearBox = document.getElementById('clear-confirm');

  clearOpen.addEventListener('click', function () {
    clearBox.hidden = false;
    clearOpen.hidden = true;
    document.getElementById('clear-no').focus();
  });
  document.getElementById('clear-no').addEventListener('click', function () {
    clearBox.hidden = true;
    clearOpen.hidden = false;
    clearOpen.focus();
  });
  document.getElementById('clear-yes').addEventListener('click', function () {
    clearTimeout(saveTimer);
    clearSaved();
    form.reset();
    logoError.hidden = true;
    updateReveals();
    updateQbcc();
    restored.hidden = true;
    clearBox.hidden = true;
    clearOpen.hidden = false;
    showStep(0, false);
    status.textContent = 'Saved answers cleared';
    clearOpen.focus();
  });

  /* ---------- Submit ---------- */

  // Saved answers are cleared on thanks.html, which Netlify only shows after a
  // successful submission. If the send fails, Andy's answers are still here.
  form.addEventListener('submit', function () {
    clearTimeout(saveTimer);
    save();
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
  });

  // If Andy comes back to this page with the browser's Back button, re-enable the button.
  window.addEventListener('pageshow', function () {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send to Pete';
  });

  /* ---------- Start up ---------- */

  var defaults = JSON.stringify(collect());
  var saved = load();
  if (saved && saved.values) {
    apply(saved.values);
    if (JSON.stringify(collect()) !== defaults) restored.hidden = false;
  }
  updateReveals();
  updateQbcc();
  showStep(saved && typeof saved.step === 'number' ? saved.step : 0, false);
})();
