const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Mobile menu ----------
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('site-nav');
const setIcon = open => btn.innerHTML = open
  ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    setIcon(open);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    setIcon(false);
  }));
}

// ---------- Animated background ----------
const bg = document.createElement('div');
bg.className = 'bg-anim';
bg.setAttribute('aria-hidden', 'true');
bg.innerHTML = '<div class="grid-overlay"></div><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
document.body.prepend(bg);

if (!reduceMotion) {
  const colors = ['#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fbbf24'];
  const count = window.innerWidth < 768 ? 12 : 24;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const size = 2 + Math.random() * 4;
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.width = p.style.height = size + 'px';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 12 + Math.random() * 18 + 's';
    p.style.animationDelay = -Math.random() * 30 + 's';
    bg.appendChild(p);
  }
}

// ---------- Scroll progress bar + back-to-top button ----------
const bar = document.createElement('div');
bar.className = 'progress';
document.body.appendChild(bar);

const topBtn = document.createElement('button');
topBtn.className = 'to-top';
topBtn.setAttribute('aria-label', 'Back to top');
topBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.body.appendChild(topBtn);

// ---------- Typing effect ----------
const typed = document.getElementById('typed');
if (typed && !reduceMotion) {
  const roles = ['Atmospheric Scientist', 'Android Developer', 'Full-Stack Web Developer', 'Climate Data Analyst', 'AI Agent Builder'];
  let r = 0, c = 0, deleting = false;
  const tick = () => {
    const word = roles[r];
    typed.textContent = word.slice(0, c);
    if (!deleting && c < word.length) { c++; setTimeout(tick, 80); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
    else if (c > 0) { c--; setTimeout(tick, 40); }
    else { deleting = false; r = (r + 1) % roles.length; setTimeout(tick, 300); }
  };
  tick();
}

// ---------- Reveal-on-scroll with stagger ----------
if ('IntersectionObserver' in window && !reduceMotion) {
  const items = document.querySelectorAll('section h2, .card, .sub, section > .tags');
  items.forEach(el => el.classList.add('reveal'));
  document.querySelectorAll('.grid, .skills, .stack').forEach(g =>
    [...g.children].forEach((child, i) => child.style.transitionDelay = (i % 4) * 90 + 'ms'));
  document.querySelectorAll('.tags').forEach(t =>
    [...t.children].forEach((tag, i) => tag.style.transitionDelay = 150 + i * 40 + 'ms'));

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      io.unobserve(e.target);
      // Clear delays afterwards so hover effects stay instant
      setTimeout(() => {
        e.target.style.transitionDelay = '';
        e.target.querySelectorAll('.tag').forEach(t => t.style.transitionDelay = '');
      }, 1500);
    });
  }, { threshold: 0.1 });
  items.forEach(el => io.observe(el));
}

// ---------- Mouse-follow glow on cards ----------
document.querySelectorAll('.card').forEach(card =>
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', e.clientX - rect.left + 'px');
    card.style.setProperty('--my', e.clientY - rect.top + 'px');
  }));

// ---------- On scroll: progress, back-to-top, active menu link ----------
const links = document.querySelectorAll('#site-nav a[href^="#"]');
const sections = [...links].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  topBtn.classList.toggle('show', window.scrollY > 600);
  let current = '';
  sections.forEach(sec => { if (window.scrollY >= sec.offsetTop - 120) current = sec.id; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Horizontal carousels (infinite loop + autoplay) ----------
const addGlow = card => card.addEventListener('mousemove', e => {
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', e.clientX - rect.left + 'px');
  card.style.setProperty('--my', e.clientY - rect.top + 'px');
});

document.querySelectorAll('#skills .skills, #projects .grid, #certs .grid').forEach(track => {
  const wrap = document.createElement('div');
  wrap.className = 'carousel';
  track.parentNode.insertBefore(wrap, track);
  wrap.appendChild(track);
  track.classList.add('carousel-track');
  track.setAttribute('tabindex', '0');

  const makeBtn = (cls, icon, label) => {
    const b = document.createElement('button');
    b.className = 'carousel-btn ' + cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<i class="fa-solid ${icon}"></i>`;
    wrap.appendChild(b);
    return b;
  };
  const prev = makeBtn('prev', 'fa-chevron-left', 'Previous');
  const next = makeBtn('next', 'fa-chevron-right', 'Next');

  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 20;
  const step = () => track.firstElementChild.getBoundingClientRect().width + gap();
  const visibleCount = () => Math.max(1, Math.round(track.clientWidth / step()));
  const fits = () => track.scrollWidth <= track.clientWidth + 2;
  const jump = left => track.scrollTo({ left, behavior: 'instant' });
  const behavior = reduceMotion ? 'auto' : 'smooth';

  // Add hidden copies when there are too few cards to loop smoothly
  const originals = [...track.children];
  const ensureClones = () => {
    if (fits()) return;
    while (track.children.length < visibleCount() + 3) {
      originals.forEach(card => {
        const c = card.cloneNode(true);
        c.classList.remove('reveal');
        c.classList.add('visible');
        c.style.transitionDelay = '';
        c.querySelectorAll('.tag').forEach(t => t.style.transitionDelay = '');
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('a, button').forEach(el => el.setAttribute('tabindex', '-1'));
        addGlow(c);
        track.appendChild(c);
      });
    }
  };

  // Keep a card of room on both sides by moving cards end-to-end
  const normalize = () => {
    if (fits()) return;
    const s = step();
    const max = track.scrollWidth - track.clientWidth;
    while (track.scrollLeft < s * 0.5) {
      track.prepend(track.lastElementChild);
      jump(track.scrollLeft + s);
    }
    while (track.scrollLeft > max - s * 0.5) {
      track.appendChild(track.firstElementChild);
      jump(track.scrollLeft - s);
    }
  };

  const go = dir => { normalize(); track.scrollBy({ left: dir * step(), behavior }); };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // After any scroll (buttons, swipe, keys) settles, re-balance the ends
  let settle;
  track.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(normalize, 120);
  }, { passive: true });

  // Autoplay: pauses on hover/touch/focus and when off-screen
  let timer;
  const stop = () => clearInterval(timer);
  const start = () => {
    stop();
    if (reduceMotion || fits()) return;
    timer = setInterval(() => go(1), 3500);
  };
  wrap.addEventListener('mouseenter', stop);
  wrap.addEventListener('mouseleave', start);
  track.addEventListener('focusin', stop);
  track.addEventListener('touchstart', stop, { passive: true });
  track.addEventListener('touchend', () => setTimeout(start, 4000), { passive: true });
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(wrap);

  const setup = () => {
    wrap.classList.toggle('no-scroll', fits());
    ensureClones();
    normalize();
  };
  window.addEventListener('resize', setup);
  setup();
});
