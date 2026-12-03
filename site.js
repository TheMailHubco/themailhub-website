// The Mail Hub — small site behaviors (mobile menu + contact form)

(function () {
  // Mobile menu toggle
  var btn = document.querySelector('.menu-btn');
  var header = document.querySelector('.header');
  if (btn && header) {
    btn.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
    header.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('nav-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = 'Menu';
      });
    });
  }

  // Contact form
  var form = document.getElementById('contact-form');

  // Preselect a service when linked with ?service=... (e.g. from the Ship to Guam page)
  var presets = {
    'ship-to-guam': {
      service: 'Ship to Guam (3K Logistics)',
      location: 'Tamuning',
      placeholder: 'What are you ordering? Include the packed dimensions (L x W x H) and weight for an accurate quote.'
    }
  };
  if (form) {
    var preset = presets[new URLSearchParams(window.location.search).get('service')];
    if (preset) {
      form.elements.service.value = preset.service;
      if (preset.location) form.elements.location.value = preset.location;
      if (preset.placeholder) form.elements.message.placeholder = preset.placeholder;
    }
  }

  // Make sure links like index.html#contact land on that section once the page has loaded
  if (window.location.hash.length > 1) {
    window.addEventListener('load', function () {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  }

  // Send the request straight to info@themailhub.co through The Mail Hub's own Google account
  // (Google Apps Script "The Mail Hub website form"), no email app needed
  if (form) {
    var endpoint = 'https://script.google.com/macros/s/AKfycbxoDgfdYK0w0W7cmOIPsfUhi5SOpyaRcJRdYTSjmedyxD9f1pAqDeQuVYJqVzTUZ_wUKg/exec';
    var loadedAt = Date.now();
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');

    function show(msg, kind) {
      status.textContent = msg;
      status.className = 'form-status ' + (kind || '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      // Backup check in case a browser skips the built-in required-field check
      var missing = ['name', 'phone', 'email', 'location', 'service'].filter(function (n) { return !String(f[n].value).trim(); });
      if (missing.length) {
        show('Please fill in your name, phone, email, location and service.', 'error');
        f[missing[0]].focus();
        return;
      }
      // Sent as plain form fields so the browser can post straight to Google without an extra check request
      var data = new URLSearchParams();
      data.append('name', f.name.value);
      data.append('phone', f.phone.value);
      data.append('email', f.email.value);
      data.append('location', f.location.value);
      data.append('service', f.service.value);
      data.append('message', f.message.value);
      data.append('_honey', f._honey.value);
      data.append('_t', String(Date.now() - loadedAt));

      button.disabled = true;
      button.textContent = 'Sending...';
      show('');

      // Give up after 20 seconds so the button never spins forever
      var controller = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 20000);

      fetch(endpoint, {
        method: 'POST',
        body: data,
        signal: controller ? controller.signal : undefined
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok && res.body.success === true) {
            form.reset();
            show('Thank you! Your request was sent to The Mail Hub. We\'ll get back to you soon.', 'success');
          } else {
            throw new Error('send failed');
          }
        })
        .catch(function () {
          show('Sorry, your request didn\'t go through. Please call Mangilao (671) 734-6245 or Tamuning (671) 649-2060.', 'error');
        })
        .then(function () {
          clearTimeout(timer);
          button.disabled = false;
          button.textContent = 'Send request';
        });
    });
  }
})();
