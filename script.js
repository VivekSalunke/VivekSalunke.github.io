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

// ---------- Batch A: wind-flow background ----------
if (!reduceMotion) {
  const cv = document.createElement('canvas');
  cv.className = 'wind';
  bg.appendChild(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const colorsDark = ['56,189,248', '167,139,250', '244,114,182', '52,211,153'];
  const colorsLight = ['2,132,199', '124,58,237', '219,39,119', '5,150,105'];
  const isLight = () => document.documentElement.classList.contains('light');
  const N = window.innerWidth < 768 ? 220 : 550;
  let W, H, t = 0, raf;
  const parts = [];

  const spawn = p => {
    p.x = Math.random() * W; p.y = Math.random() * H;
    p.age = 0; p.life = 80 + Math.random() * 120;
    const pal = isLight() ? colorsLight : colorsDark;
    p.c = pal[Math.floor(Math.random() * pal.length)];
    return p;
  };
  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < N; i++) parts.push(spawn({}));

  // Smooth swirling "wind" direction at each point, slowly changing over time
  const field = (x, y) =>
    Math.sin(x * 0.0022 + t * 0.004) * 1.3 +
    Math.cos(y * 0.0028 - t * 0.003) * 1.3 +
    Math.sin((x + y) * 0.0012) * 0.6;

  const frame = () => {
    t++;
    ctx.globalCompositeOperation = 'destination-out';   // fade old trails
    ctx.fillStyle = isLight() ? 'rgba(0,0,0,0.045)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    const light = isLight();
    ctx.lineWidth = light ? 1.5 : 1.2;
    const alphaMax = light ? 0.65 : 0.55;
    for (const p of parts) {
      const a = field(p.x, p.y);
      const nx = p.x + Math.cos(a) * 1.6 + 0.6;          // +0.6 = gentle west-to-east drift
      const ny = p.y + Math.sin(a) * 1.6;
      const fade = Math.sin(Math.PI * p.age / p.life);
      ctx.strokeStyle = `rgba(${p.c},${alphaMax * fade})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
      p.x = nx; p.y = ny; p.age++;
      if (p.age > p.life || p.x < 0 || p.x > W || p.y < 0 || p.y > H) spawn(p);
    }
    raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  });
  raf = requestAnimationFrame(frame);
}

// ---------- Batch A: count-up stats ----------
if ('IntersectionObserver' in window && !reduceMotion) {
  const cio = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target;
    const m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || +m[1] >= 1000) return;          // skip words (IIT, ISRO) and years
    const end = +m[1], suffix = m[2], dur = 1400, t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick(t0);
  }), { threshold: 0.6 });
  document.querySelectorAll('.stat .num').forEach(n => cio.observe(n));
}

// ---------- Batch A: timeline line draws as you scroll ----------
const tl = document.querySelector('.timeline');
if (tl) {
  const tlItems = tl.querySelectorAll('.tl-item');
  const updateTl = () => {
    const r = tl.getBoundingClientRect();
    const mid = window.innerHeight * 0.6;
    tl.style.setProperty('--tl', Math.min(1, Math.max(0, (mid - r.top) / r.height)));
    tlItems.forEach(it => it.classList.toggle('lit', it.getBoundingClientRect().top < mid));
  };
  window.addEventListener('scroll', updateTl, { passive: true });
  window.addEventListener('resize', updateTl);
  updateTl();
}

// ---------- Batch A: tech logos on skill tags ----------
const logos = {
  'Python': 'python-plain', 'Kotlin': 'kotlin-plain', 'TypeScript': 'typescript-plain',
  'MATLAB': 'matlab-plain', 'Bash': 'bash-plain', 'Pandas': 'pandas-plain',
  'NumPy': 'numpy-plain', 'Matplotlib': 'matplotlib-plain', 'QGIS': 'qgis-plain',
  'Scikit-learn': 'scikitlearn-plain', 'Jetpack Compose': 'jetpackcompose-plain',
  'Next.js': 'nextjs-plain', 'React': 'react-original', 'Tailwind CSS': 'tailwindcss-original',
  'Vercel': 'vercel-original', 'GitHub Actions': 'githubactions-plain',
  'Supabase': 'supabase-plain', 'PostgreSQL': 'postgresql-plain', 'Firebase': 'firebase-plain',
  'Ktor': 'ktor-plain', 'Google Cloud': 'googlecloud-plain', 'Kubernetes / GKE': 'kubernetes-plain',
  'Docker': 'docker-plain', 'Terraform': 'terraform-plain'
};
document.querySelectorAll('#skills .tag').forEach(tag => {
  const cls = logos[tag.textContent.trim()];
  if (cls && !tag.querySelector('i')) tag.insertAdjacentHTML('afterbegin', `<i class="devicon-${cls}" aria-hidden="true"></i>`);
});

// ---------- Batch B1: time-of-day greeting ----------
const heroEl = document.querySelector('.hero');
if (heroEl) {
  const h = new Date().getHours();
  const [icon, text] =
    h < 5  ? ['fa-moon', 'Good night'] :
    h < 12 ? ['fa-sun', 'Good morning'] :
    h < 17 ? ['fa-cloud-sun', 'Good afternoon'] :
    h < 21 ? ['fa-cloud-moon', 'Good evening'] : ['fa-moon', 'Good night'];
  const greet = document.createElement('div');
  greet.className = 'greet';
  greet.innerHTML = `<i class="fa-solid ${icon} wx-bob" aria-hidden="true"></i>${text}, welcome!`;
  const av = heroEl.querySelector('.avatar');
  av ? av.after(greet) : heroEl.prepend(greet);
}

// ---------- Batch B1: animated weather icons on research interests ----------
const wxIcons = {
  'Numerical Weather Prediction': ['fa-cloud-sun-rain', 'wx-bob'],
  'Data Assimilation': ['fa-satellite', 'wx-orbit'],
  'AI-Driven Weather Forecasting': ['fa-brain', 'wx-pulse'],
  'Mesoscale Modeling': ['fa-wind', 'wx-drift'],
  'Climate Data Analytics': ['fa-temperature-half', 'wx-pulse'],
  'Weather Extremes': ['fa-bolt', 'wx-flash'],
  'Renewable Energy Forecasting': ['fa-solar-panel', 'wx-bob'],
  'Earth System Modeling': ['fa-earth-asia', 'wx-spin']
};
document.querySelectorAll('#research > .tags .tag').forEach(tag => {
  const m = wxIcons[tag.textContent.trim()];
  if (m && !tag.querySelector('i')) tag.insertAdjacentHTML('afterbegin', `<i class="fa-solid ${m[0]} ${m[1]}" aria-hidden="true"></i>`);
});

// ---------- Batch B1: 3D globe (loads only when Research is near) ----------
const globeEl = document.getElementById('globe');
if (globeEl && 'IntersectionObserver' in window) {
  const gio = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    gio.disconnect();
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/globe.gl@2.27';
    sc.onload = initGlobe;
    sc.onerror = () => globeEl.remove();
    document.head.appendChild(sc);
  }, { rootMargin: '400px' });
  gio.observe(globeEl);
}

function initGlobe() {
  const places = [
    { name: 'Solapur', lat: 17.66, lng: 75.91, color: '#38bdf8' },
    { name: 'IIT Bhubaneswar', lat: 20.30, lng: 85.82, color: '#f472b6' }
  ];
  const g = Globe()(globeEl)
    .width(globeEl.clientWidth).height(globeEl.clientHeight)
    .backgroundColor('rgba(0,0,0,0)')
    .globeImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg')
    .bumpImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png')
    .atmosphereColor('#38bdf8').atmosphereAltitude(0.22)
    .labelsData(places).labelLat('lat').labelLng('lng').labelText('name')
    .labelSize(1.6).labelDotRadius(0.5).labelColor(d => d.color).labelResolution(2)
    .ringsData([{ lat: 20.5, lng: 84.6 }])
    .ringColor(() => t => `rgba(167,139,250,${1 - t})`)
    .ringMaxRadius(5).ringPropagationSpeed(1.5).ringRepeatPeriod(1400)
    .arcsData([{ startLat: 17.66, startLng: 75.91, endLat: 20.30, endLng: 85.82 }])
    .arcColor(() => ['#38bdf8', '#f472b6']).arcStroke(0.6).arcAltitude(0.15)
    .arcDashLength(0.5).arcDashGap(0.25).arcDashAnimateTime(2200);
  g.pointOfView({ lat: 19, lng: 81, altitude: 1.9 });
  const c = g.controls();
  c.autoRotate = !reduceMotion;
  c.autoRotateSpeed = 0.5;
  c.enableZoom = false;
  // Bigger globe area + zoom controls
  const wrap = document.createElement('div');
  wrap.className = 'globe-wrap';
  globeEl.parentNode.insertBefore(wrap, globeEl);
  wrap.appendChild(globeEl);
  g.width(globeEl.clientWidth).height(globeEl.clientHeight);

  const home = { lat: 19, lng: 81, altitude: 1.9 };
  const ctrls = document.createElement('div');
  ctrls.className = 'globe-controls';
  ctrls.innerHTML = `
    <button data-act="in" aria-label="Zoom in"><i class="fa-solid fa-plus"></i></button>
    <button data-act="out" aria-label="Zoom out"><i class="fa-solid fa-minus"></i></button>
    <button data-act="home" aria-label="Reset view"><i class="fa-solid fa-location-crosshairs"></i></button>
    <button data-act="spin" aria-label="Pause rotation"><i class="fa-solid fa-pause"></i></button>`;
  wrap.appendChild(ctrls);

  const spinBtn = ctrls.querySelector('[data-act="spin"]');
  const setSpin = on => {
    c.autoRotate = on;
    spinBtn.innerHTML = on ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
    spinBtn.setAttribute('aria-label', on ? 'Pause rotation' : 'Resume rotation');
  };
  if (reduceMotion) setSpin(false);

  ctrls.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const pov = g.pointOfView();
    if (b.dataset.act === 'in') {
      const target = c.autoRotate ? home : pov;       // while spinning, zoom toward India
      setSpin(false);
      g.pointOfView({ lat: target.lat, lng: target.lng, altitude: Math.max(0.35, pov.altitude * 0.6) }, 800);
    }
    if (b.dataset.act === 'out')  g.pointOfView({ altitude: Math.min(4, pov.altitude / 0.6) }, 800);
    if (b.dataset.act === 'home') { g.pointOfView(home, 1000); setSpin(!reduceMotion); }
    if (b.dataset.act === 'spin') setSpin(!c.autoRotate);
  });

  window.addEventListener('resize', () => g.width(globeEl.clientWidth).height(globeEl.clientHeight));
}

// ---------- Batch B2: light/dark theme toggle ----------
const navBar = document.querySelector('.nav');
if (navBar) {
  const tb = document.createElement('button');
  tb.className = 'theme-btn';
  let turns = 0;
  const paint = () => {
    const light = document.documentElement.classList.contains('light');
    tb.innerHTML = light ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    tb.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  };
  tb.addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
    turns++;
    tb.style.transform = `rotate(${turns * 360}deg)`;
    paint();
  });
  paint();
  navBar.appendChild(tb);
}

// ---------- Side rails (wide screens only; shown via CSS) ----------
(() => {
  // Left: social icons
  const left = document.createElement('div');
  left.className = 'rail rail-left';
  left.innerHTML = [
    ['https://www.linkedin.com/in/vivek-salunke-open/', 'fa-brands fa-linkedin', 'LinkedIn'],
    ['https://github.com/VivekSalunke', 'fa-brands fa-github', 'GitHub'],
    ['https://youtube.com/@VtechFlow', 'fa-brands fa-youtube', 'YouTube'],
    ['mailto:avector134@gmail.com', 'fa-solid fa-envelope', 'Email']
  ].map(([href, icon, label]) =>
    `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${label}" title="${label}"><i class="${icon}"></i></a>`
  ).join('');
  document.body.appendChild(left);


  // Right: vertical progress scroller with section icons
  const navLinks = [...document.querySelectorAll('#site-nav a[href^="#"]')];
  const items = navLinks.map(a => {
    const sec = document.querySelector(a.getAttribute('href'));
    if (!sec) return null;
    const ic = sec.querySelector('h2 i');
    return { a, sec, icon: ic ? ic.className : 'fa-solid fa-circle' };
  }).filter(Boolean);
  if (!items.length) return;                      // detail pages: no scroller

  const right = document.createElement('nav');
  right.className = 'rail rail-right scroller';
  right.setAttribute('aria-label', 'Section shortcuts');
  right.innerHTML = '<div class="sc-track"><div class="sc-fill"></div></div>' + items.map(it =>
    `<a href="${it.a.getAttribute('href')}" class="sc-mark" data-label="${it.a.textContent.trim()}" aria-label="${it.a.textContent.trim()}"><i class="${it.icon}" aria-hidden="true"></i></a>`
  ).join('');
  document.body.appendChild(right);

  const fill = right.querySelector('.sc-fill');
  const marks = [...right.querySelectorAll('.sc-mark')];
  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  // Place each marker along the track in proportion to its section's position
  const place = () => items.forEach((it, i) => {
    const f = Math.min(1, Math.max(0, (it.sec.offsetTop - 140) / maxScroll()));
    marks[i].style.top = (f * 100) + '%';
  });
  const update = () => {
    fill.style.height = Math.min(100, window.scrollY / maxScroll() * 100) + '%';
    let cur = -1;
    items.forEach((it, i) => { if (window.scrollY >= it.sec.offsetTop - 140) cur = i; });
    marks.forEach((m, i) => { m.classList.toggle('active', i === cur); m.classList.toggle('passed', i < cur); });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => { place(); update(); });
  window.addEventListener('load', () => { place(); update(); });
  place(); update();
})();

// ---------- Scroller: expand (show all labels) while hovered ----------
const scroller = document.querySelector('.rail-right.scroller');
if (scroller) {
  scroller.addEventListener('mouseenter', () => scroller.classList.add('expanded'));
  scroller.addEventListener('mouseleave', () => scroller.classList.remove('expanded'));
}

// ---------- Stylish header logo ----------
const logoEl = document.querySelector('.logo');
if (logoEl && !logoEl.querySelector('.logo-mark')) {
  logoEl.setAttribute('aria-label', 'Vivek Salunke — home');
  logoEl.innerHTML = '<span class="logo-mark" aria-hidden="true">VS</span>' +
                     '<span class="logo-text">Vivek <b>Salunke</b></span>';
}

// ---------- Varied scroll animations ----------
if ('IntersectionObserver' in window && !reduceMotion) {
  const plan = [
    ['section h2', 'left'],
    ['.sub', 'right'],
    ['.about-text', 'blur'],
    ['.stat', 'pop'],
    ['.tl-content', 'left'],
    ['#skills .card', 'flip'],
    ['#research .stack > .card', 'alt'],
    ['#projects .card', 'zoom'],
    ['.gh-card', 'up'],
    ['.creator', 'right'],
    ['#certs .card', 'tilt'],
    ['section > .tags', 'up'],
    ['.socials a, .socials .soon', 'drop'],
    ['.emails a', 'left'],
    ['.badge-card', 'pop'],
    ['.proj-detail', 'up'],
    ['.page-hero h1', 'blur']
  ];
  const animated = [];
  plan.forEach(([sel, anim]) => document.querySelectorAll(sel).forEach((el, i) => {
    el.dataset.anim = anim === 'alt' ? (i % 2 ? 'right' : 'left') : anim;
    el.classList.add('reveal');
    animated.push(el);
  }));

  // Stagger small groups so items arrive one after another
  document.querySelectorAll('.stats, .socials, .emails').forEach(g =>
    [...g.children].forEach((c, i) => c.style.transitionDelay = i * 80 + 'ms'));

  const io2 = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io2.unobserve(e.target);
    e.target.classList.add('visible');
    // After the entrance, switch to quick transitions so hover effects feel snappy
    setTimeout(() => {
      e.target.style.transitionDelay = '';
      e.target.classList.add('revealed');
    }, 1500);
  }), { threshold: 0.12 });
  animated.forEach(el => io2.observe(el));
}

/* A11y: make carousel clones (aria-hidden) non-focusable */
(function () {
  function fixHidden() {
    document.querySelectorAll('[aria-hidden="true"]').forEach(function (el) {
      if (el.matches('a, button') || el.querySelector('a, button, input, [tabindex]')) {
        el.setAttribute('inert', '');
        el.setAttribute('tabindex', '-1');
      }
    });
  }
  fixHidden();
  window.addEventListener('load', fixHidden);
})();

/* Perf: load Devicon (774 KiB icon font) only when Skills section approaches */
(function () {
  var url = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css';
  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = url;
    document.head.appendChild(l);
  }
  var target = document.querySelector('.devicon, [class*="devicon-"]') || document.getElementById('skills');
  if (!target || !('IntersectionObserver' in window)) { load(); return; }
  var io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { load(); io.disconnect(); }
  }, { rootMargin: '800px 0px' });
  io.observe(target);
})();
