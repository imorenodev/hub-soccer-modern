// Hub Soccer of Denville — small enhancements. The page works without this file.

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initCountdown();
  initSignupForm();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
});

/* Mobile menu: the button toggles the nav below 900px. Closes on a link tap,
   Escape, a tap outside the header, or when the screen widens past the breakpoint. */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;
  const header = toggle.closest('.site-header');
  const desktop = window.matchMedia('(min-width: 901px)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !header.contains(event.target)) setOpen(false);
  });

  desktop.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

/* Spring season countdown.
   Reads data-start on the .season section (e.g. "2027-03-20T09:00", local time).
   If it's empty or invalid, the placeholder text in the HTML is left as is. */
function initCountdown() {
  const section = document.querySelector('.season[data-start]');
  if (!section) return;

  const start = new Date(section.dataset.start);
  if (!section.dataset.start || isNaN(start)) return;

  const dateEl = section.querySelector('[data-countdown-date]');
  const heading = section.querySelector('#season-h');
  const parts = {
    days: section.querySelector('[data-countdown="days"]'),
    hours: section.querySelector('[data-countdown="hours"]'),
    minutes: section.querySelector('[data-countdown="minutes"]'),
  };

  if (dateEl) {
    dateEl.textContent = start.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
  }

  const pad = (n) => String(n).padStart(2, '0');

  function tick() {
    const ms = Math.max(0, start - Date.now());
    const totalMinutes = Math.floor(ms / 60000);
    parts.days.textContent = Math.floor(totalMinutes / 1440);
    parts.hours.textContent = pad(Math.floor((totalMinutes % 1440) / 60));
    parts.minutes.textContent = pad(totalMinutes % 60);

    if (ms === 0) {
      if (heading) heading.textContent = 'Spring season is underway';
      clearInterval(timer);
    }
  }

  tick();
  const timer = setInterval(tick, 30 * 1000);
}

/* Newsletter signup: submits to Netlify Forms in the background and shows an
   inline message. Without JS, the form posts normally and lands on /thanks.html. */
function initSignupForm() {
  const form = document.querySelector('form.signup');
  if (!form) return;
  const msg = form.querySelector('.signup__msg');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    msg.classList.remove('is-error');
    msg.textContent = 'Sending…';

    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      msg.textContent = "Thanks! You're on the list.";
    } catch {
      msg.classList.add('is-error');
      msg.textContent = 'Something went wrong. Please try again in a moment.';
    } finally {
      button.disabled = false;
    }
  });
}
