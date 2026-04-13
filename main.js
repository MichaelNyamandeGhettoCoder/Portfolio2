/* ═══════════════════════════════════════════════
   MICHAEL NYAMANDE PORTFOLIO — main.js
   ═══════════════════════════════════════════════ */

/* ── 1. THEME (Dark / Light) ─────────────────── */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('mn-theme', theme);
  themeIcon.className = theme === 'dark'
    ? 'fa-solid fa-sun'
    : 'fa-solid fa-moon';
}

const saved = localStorage.getItem('mn-theme');
if (saved) {
  applyTheme(saved);
} else {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

themeToggle?.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ── 2. HAMBURGER / MOBILE MENU ─────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ── 3. SCROLL REVEAL ───────────────────────── */
const reveals = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);

reveals.forEach(el => revealObserver.observe(el));

/* ── 4. COUNTERS — 3 different animation styles ── */

/* ── Helper: eased number count-up ── */
function countUp(el, target, duration, suffix) {
  let start = null;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * target) + (suffix || '');
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target + (suffix || '');
  };
  requestAnimationFrame(step);
}

/* Style 1 — SVG ring counter */
function animateRing(section) {
  // Inject SVG gradient once
  if (!document.getElementById('ringGrad')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.style.cssText = 'position:absolute;width:0;height:0';
    svg.innerHTML = `<defs>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%"   stop-color="#00e5a0"/>
        <stop offset="100%" stop-color="#00b8d4"/>
      </linearGradient>
    </defs>`;
    document.body.prepend(svg);
  }
  const fill = section.querySelector('.ring-fill');
  const numEl = section.querySelector('.ring-num');
  if (!fill || !numEl) return;
  const pct    = parseFloat(fill.dataset.pct) / 100;
  const circ   = 2 * Math.PI * 42; // r=42
  const target = parseInt(numEl.dataset.target, 10);
  const suffix = numEl.dataset.suffix || '';

  // Animate dash offset
  fill.style.strokeDashoffset = circ * (1 - pct);
  countUp(numEl, target, 1800, suffix);
}

/* Style 2 — horizontal bar counters */
function animateBars(section) {
  section.querySelectorAll('.ctr-bar-item').forEach((item, i) => {
    const fill  = item.querySelector('.ctr-bar-fill');
    const numEl = item.querySelector('.ctr-bar-num');
    if (!fill || !numEl) return;
    const pct    = parseFloat(fill.dataset.pct);
    const target = parseInt(numEl.dataset.target, 10);
    const suffix = numEl.dataset.suffix || '';
    setTimeout(() => {
      fill.style.width = pct + '%';
      countUp(numEl, target, 1600, suffix);
    }, i * 200);
  });
}

/* Style 3 — flip/slot-machine style */
function animateFlip(section) {
  section.querySelectorAll('.flip-num').forEach((el, i) => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    setTimeout(() => {
      // Scramble effect: rapidly cycle numbers before settling
      let ticks = 0;
      const maxTicks = 18;
      const interval = setInterval(() => {
        ticks++;
        if (ticks < maxTicks) {
          el.textContent = Math.floor(Math.random() * target) + suffix;
        } else {
          el.textContent = target + suffix;
          clearInterval(interval);
        }
      }, 60);
    }, i * 300);
  });
}

/* Observer to trigger all 3 styles */
const counterSection = document.querySelector('.counters-section');
if (counterSection) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      animateRing(e.target.querySelector('.ctr-ring-wrap') ? e.target : e.target);
      animateBars(e.target.querySelector('.ctr-bar-wrap') ? e.target : e.target);
      animateFlip(e.target.querySelector('.ctr-flip-wrap') ? e.target : e.target);
      obs.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  obs.observe(counterSection);
}

/* ── 5. SKILL BARS ──────────────────────────── */
const skillFills = document.querySelectorAll('.skill-fill');

if (skillFills.length > 0) {
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.width = e.target.dataset.pct + '%';
          barObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  skillFills.forEach(el => barObserver.observe(el));
}

/* ── 6. CONTACT FORM VALIDATION ─────────────── */
const form        = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (form) {

  function setError(fieldId, errorId, msg) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errorId);
    field.classList.toggle('error', !!msg);
    err.textContent = msg;
    return !!msg;
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    let hasError = false;
    hasError = setError('name',    'nameError',    name    ? '' : 'Please enter your name.')            || hasError;
    hasError = setError('email',   'emailError',   email   ? (validateEmail(email) ? '' : 'Please enter a valid email.') : 'Please enter your email.') || hasError;
    hasError = setError('message', 'messageError', message.length >= 10 ? '' : 'Message must be at least 10 characters.') || hasError;

    if (hasError) return;

    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Sending…';

    const action = form.action;
    const isRealEndpoint = action && action !== '#' && action !== window.location.href;

    if (isRealEndpoint) {
      try {
        const res = await fetch(action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        if (res.ok) showSuccess();
        else alert('Something went wrong. Please try again.');
      } catch {
        alert('Network error. Please check your connection.');
      }
    } else {
      await new Promise(r => setTimeout(r, 1200));
      showSuccess();
    }

    btn.disabled = false;
    btn.querySelector('span').textContent = 'Send Message';
  });

  function showSuccess() {
    form.reset();
    formSuccess.style.display = 'flex';
    setTimeout(() => { formSuccess.style.display = 'none'; }, 6000);
  }

  ['name', 'email', 'message'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      document.getElementById(id).classList.remove('error');
      const errEl = document.getElementById(id + 'Error');
      if (errEl) errEl.textContent = '';
    });
  });
}


