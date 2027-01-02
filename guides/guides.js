(function () {
  const btns = Array.from(document.querySelectorAll('.lang-pill'));
  const cards = Array.from(document.querySelectorAll('.g-card'));
  const h1 = document.getElementById('hubTitle');
  const sub = document.getElementById('hubSub');
  const back = document.getElementById('hubBack');

  const COPY = {
    es: {
      h1: 'Guías Técnicas de Audio, Apps y Móviles',
      sub: 'Soluciones prácticas basadas en ingeniería real para tus 8 apps de techonotech, 100% locales y sin suscripciones.',
      back: '← Volver al inicio',
    },
    en: {
      h1: 'Audio, Acoustics & Mobile Tech Guides',
      sub: 'Practical, engineering-backed guides covering all 8 techonotech apps — 100% local RAM processing with zero accounts.',
      back: '← Back to home',
    },
    all: {
      h1: 'Guías Técnicas / Technical Guides',
      sub: 'Todas las guías en Español e Inglés para las 8 apps de techonotech.',
      back: '← Inicio / Home',
    },
  };

  function applyLang(lang) {
    const mode = COPY[lang] ? lang : 'es';
    btns.forEach((b) => b.classList.toggle('active', b.dataset.filter === mode));
    cards.forEach((c) => {
      c.hidden = mode !== 'all' && c.dataset.lang !== mode;
    });
    if (h1) h1.textContent = COPY[mode].h1;
    if (sub) sub.textContent = COPY[mode].sub;
    if (back) back.textContent = COPY[mode].back;
    document.documentElement.lang = mode === 'en' ? 'en' : 'es';
  }

  btns.forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.filter)));

  const navLang = (navigator.language || 'es').toLowerCase();
  applyLang(navLang.startsWith('es') ? 'es' : 'en');
})();
