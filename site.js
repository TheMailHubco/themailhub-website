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
