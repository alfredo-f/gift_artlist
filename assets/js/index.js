document.addEventListener('DOMContentLoaded', function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // Macchina da scrivere: ogni carattere del finale diventa un battito
  document.querySelectorAll('.typewriter').forEach(function (el) {
    let c = 0;
    Array.from(el.childNodes).forEach(function (node) {
      if (node.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      Array.from(node.textContent).forEach(function (ch) {
        if (!ch.trim()) { frag.appendChild(document.createTextNode(ch)); return; }
        const span = document.createElement('span');
        span.className = 'ch';
        span.style.setProperty('--c', c++);
        span.textContent = ch;
        frag.appendChild(span);
      });
      node.replaceWith(frag);
    });
  });

  // Numeri che salgono fino al valore scritto nella pagina
  function countUp(el) {
    const finalText = el.textContent;
    const match = finalText.match(/[\d.]+/);
    if (reduced || !match) return;
    const target = parseInt(match[0].replace(/\./g, ''), 10);
    const duration = 1100;
    let start = null;
    function frame(now) {
      if (start === null) start = now;
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      const value = String(Math.round(target * eased)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      el.textContent = t < 1 ? finalText.replace(match[0], value) : finalText;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function activate(el) {
    el.classList.add('active');
    el.querySelectorAll('[data-count]').forEach(countUp);
  }

  const reveals = document.querySelectorAll('.reveal');
  const scenes = document.querySelectorAll('.scene');

  if (hasIO) {
    // Comparsa delle sezioni allo scorrimento
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { observer.observe(el); });

    // Le scene entrano in fila: il mascherino si apre una dopo l'altra
    const sceneObserver = new IntersectionObserver(function (entries) {
      let i = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty('--d', (i++ * 0.12) + 's');
        entry.target.classList.add('active');
        sceneObserver.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    scenes.forEach(function (el) { sceneObserver.observe(el); });

    // I movimenti di macchina e la pioggia girano solo quando sono in campo
    // Le clip partono in campo e si fermano fuori; con "riduci movimento" resta la fotografia
    function roll(video, on) {
      if (!video || reduced) return;
      if (!on) { video.pause(); return; }
      const p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    document.querySelectorAll('.hero-photo video, .frame video').forEach(function (video) {
      video.addEventListener('playing', function () { video.classList.add('on'); }, { once: true });
    });

    const playObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target.classList.contains('hero')) {
          entry.target.classList.toggle('offscreen', !entry.isIntersecting);
        } else {
          entry.target.classList.toggle('playing', entry.isIntersecting);
        }
        roll(entry.target.querySelector('video'), entry.isIntersecting);
      });
    });
    document.querySelectorAll('.frame, .stat, .hero').forEach(function (el) { playObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('active'); });
    scenes.forEach(function (el) { el.classList.add('active'); });
  }

  // Copia del prompt con un tocco (o con Invio / Spazio)
  document.querySelectorAll('[data-copy]').forEach(function (el) {
    function copy() {
      const text = el.textContent.trim();
      const done = function () {
        el.classList.add('copied');
        setTimeout(function () { el.classList.remove('copied'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand('copy'); done(); } catch (e) { /* selezione manuale */ }
      }
    }
    el.addEventListener('click', copy);
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        copy();
      }
    });
  });
});
