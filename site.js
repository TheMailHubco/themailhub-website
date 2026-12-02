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

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var service = f.service.value;
      var subject = 'Service request: ' + service + ' (' + f.location.value + ')';
      var body = [
        'Name: ' + f.name.value,
        'Phone: ' + f.phone.value,
        'Email: ' + f.email.value,
        'Preferred location: ' + f.location.value,
        'Service: ' + service,
        '',
        f.message.value
      ].join('\n');
      window.location.href = 'mailto:info@themailhub.co?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
