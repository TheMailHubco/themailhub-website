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

  // Contact form: open the visitor's email app with the request filled in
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

  // Send the request straight to info@themailhub.co (via FormSubmit), no email app needed
  if (form) {
    var endpoint = 'https://formsubmit.co/ajax/info@themailhub.co';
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
      var service = f.service.value;
      var data = {
        Name: f.name.value,
        Phone: f.phone.value,
        email: f.email.value,
        'Preferred location': f.location.value,
        Service: service,
        Message: f.message.value,
        _subject: 'Website request: ' + service + ' (' + f.location.value + ')',
        _template: 'table',
        _honey: f._honey.value
      };

      button.disabled = true;
      button.textContent = 'Sending...';
      show('');

      // Give up after 15 seconds so the button never spins forever
      var controller = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        signal: controller ? controller.signal : undefined
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok && String(res.body.success) !== 'false') {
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
