// BrightInnotech — small site script (no libraries needed)

// 1. Mobile menu toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a') && nav.classList.contains('is-open')) toggle.click();
  });
}

// 2. Keep the footer year current
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// 3. Contact form: send without reloading the page.
//    Without JavaScript the form still works: it posts to /api/contact,
//    which redirects to /thanks.html.
const form = document.querySelector('.contact-form');
if (form) {
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');

  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.className = 'form-status' + (type ? ' is-' + type : '');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Simple validation with clear messages
    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach((field) => {
      const ok = field.checkValidity();
      field.setAttribute('aria-invalid', String(!ok));
      if (!ok && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      setStatus('Add your name, a valid email and a few project details, then send again.', 'error');
      firstInvalid.focus();
      return;
    }

    button.disabled = true;
    setStatus('Sending…');

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Request failed');
      form.reset();
      setStatus('Message sent. We will reply within one business day.', 'ok');
    } catch (err) {
      setStatus('Your message was not sent. Email us at hello@example.com instead.', 'error');
    } finally {
      button.disabled = false;
    }
  });
}
