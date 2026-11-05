/* =================================================================
   PORTFÓLIO — Cauã Ramos de Oliveira
   -----------------------------------------------------------------
   Cada funcionalidade é um módulo independente. Para desativar
   alguma, basta comentar a chamada dela no final do arquivo (init).
   ================================================================= */

/* ---------- CONFIGURAÇÃO RÁPIDA ---------- */
const CONFIG = {
  // Frases que aparecem digitando no topo do site
  typedPhrases: [
    'Desenvolvedor de Software',
    'Embaixador Estudantil Google',
    'Competidor WorldSkills · Desenvolvimento Web',
  ],
  typingSpeed: 55,     // ms por letra ao digitar
  deletingSpeed: 30,   // ms por letra ao apagar
  pauseAfter: 1900,    // ms parado na frase completa
  qrShortcutKey: 'q',  // tecla para abrir o QR em tela cheia
  // Os dois QR Codes do site (teclas C e P abrem cada um em tela cheia)
  qr: {
    contato: { src: 'assets/qrcode.png', label: '// LINK.CONTATO',
      caption: 'Aponte a câmera para salvar meu contato', alt: 'QR Code com o cartão de contato de Cauã Ramos' },
    // Aponta para https://natzubr.github.io/ — se publicar em outro endereço, troque a imagem
    site: { src: 'assets/qr-portfolio.png', label: '// LINK.PORTFÓLIO',
      caption: 'Aponte a câmera para abrir este portfólio no celular', alt: 'QR Code com o link do portfólio de Cauã Ramos' },
  },
  bootScreen: true,    // tela de inicialização estilo Genesis (1x por visita)
  bootLines: [
    'genesis.core ............ <b>OK</b>',
    'carregando perfil ....... <b>OK</b>',
    'link de contato ......... <b>OK</b>',
    '> bem-vindo.',
  ],
};

/* ---------- 0. Tela de inicialização (boot) ---------- */
function initBoot() {
  const boot = document.getElementById('boot');
  const log = document.getElementById('bootLog');
  if (!boot) return;

  let seen = false;
  try { seen = sessionStorage.getItem('bootSeen') === '1'; } catch (e) {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const finish = () => {
    boot.classList.add('is-done');
    document.body.classList.remove('is-booting');
    try { sessionStorage.setItem('bootSeen', '1'); } catch (e) {}
    setTimeout(() => boot.remove(), 700);
  };

  if (!CONFIG.bootScreen || seen || reduced) { boot.remove(); return; }

  document.body.classList.add('is-booting');
  CONFIG.bootLines.forEach((line, i) => {
    setTimeout(() => { log.innerHTML += (i ? '\n' : '') + line; }, 180 + i * 260);
  });
  setTimeout(finish, 180 + CONFIG.bootLines.length * 260 + 350);
  boot.addEventListener('click', finish); // clique pula
}

/* ---------- Relógio do HUD ---------- */
function initClock() {
  const el = document.getElementById('clock');
  if (!el) return;
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 15000);
}

/* ---------- 1. Cabeçalho muda ao rolar + botão flutuante do QR ---------- */
function initHeaderScroll() {
  const header = document.getElementById('header');
  const fab = document.querySelector('.qr-fab');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    if (fab) fab.classList.toggle('is-visible', y > window.innerHeight * 0.7);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- 2. Menu mobile ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const header = document.getElementById('header');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Fecha ao clicar num link
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));

  // Fecha com Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

/* ---------- 3. Destaca no menu a seção visível ---------- */
function initActiveLink() {
  const links = document.querySelectorAll('.nav__link');
  const sections = [...links]
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );

  sections.forEach((s) => observer.observe(s));
}

/* ---------- 4. Animação de entrada ao rolar ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  // Pequeno atraso em cascata entre irmãos (efeito escalonado)
  items.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const index = siblings.indexOf(el);
    el.style.transitionDelay = `${Math.min(index, 5) * 70}ms`;
    observer.observe(el);
  });
}

/* ---------- 5. Efeito de digitação no título ---------- */
function initTyping() {
  const el = document.getElementById('typed');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!el || reduced || CONFIG.typedPhrases.length < 2) return;

  let phrase = 0;
  let char = CONFIG.typedPhrases[0].length;
  let deleting = true;

  // Começa mostrando a primeira frase completa
  setTimeout(function tick() {
    const text = CONFIG.typedPhrases[phrase];
    char += deleting ? -1 : 1;
    el.textContent = text.slice(0, char);

    let delay = deleting ? CONFIG.deletingSpeed : CONFIG.typingSpeed;

    if (!deleting && char === text.length) {
      deleting = true;
      delay = CONFIG.pauseAfter;
    } else if (deleting && char === 0) {
      deleting = false;
      phrase = (phrase + 1) % CONFIG.typedPhrases.length;
      delay = 300;
    }
    setTimeout(tick, delay);
  }, CONFIG.pauseAfter);
}

/* ---------- 6. QR Code: placeholder automático + modal em tela cheia ---------- */
function initQrCode() {
  // Se a imagem do QR não existir, mostra o espaço reservado
  document.querySelectorAll('.js-qr-img').forEach((img) => {
    const markMissing = () => img.closest('.qr').classList.add('is-missing');
    if (img.complete && img.naturalWidth === 0) markMissing();
    img.addEventListener('error', markMissing);
    img.addEventListener('load', () => img.closest('.qr').classList.remove('is-missing'));
  });

  // Alterna entre "Salvar contato" e "Abrir portfólio" (a seção Contato fica sempre no contato)
  const setMode = (mode) => {
    const m = CONFIG.qr[mode];
    if (!m) return;
    document.querySelectorAll('.js-qr-img:not([data-fixed])').forEach((img) => {
      if (img.getAttribute('src') !== m.src) img.src = m.src;
      img.alt = m.alt;
    });
    document.querySelectorAll('.js-qr-label').forEach((el) => { el.textContent = m.label; });
    document.querySelectorAll('.js-qr-caption').forEach((el) => { el.textContent = m.caption; });
    document.querySelectorAll('.js-qr-mode').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  };
  document.querySelectorAll('.js-qr-mode').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  const modal = document.getElementById('qrModal');
  const closeBtn = document.getElementById('qrClose');
  let lastFocus = null;

  const open = () => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('.js-qr-open').forEach((btn) => btn.addEventListener('click', open));
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if (e.key === 'Escape' && !modal.hidden) close();
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === CONFIG.qrShortcutKey && modal.hidden) open();
    if (k === 'c' || k === 'p') { setMode(k === 'c' ? 'contato' : 'site'); if (modal.hidden) open(); }
  });
}

/* ---------- 7. Interações leves ----------
   Tudo aqui usa só transform/opacity e é limitado a 1 atualização por quadro,
   para o site continuar leve mesmo em computador fraco. */
const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 7a. Barra de progresso de leitura no topo
function initProgress() {
  const bar = document.getElementById('progress');
  if (!bar) return;
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// 7b. Luz suave que acompanha o cursor (só no computador)
function initSpotlight() {
  const el = document.getElementById('spotlight');
  if (!el || !fineHover || calm) { if (el) el.remove(); return; }
  let x = 0, y = 0, queued = false;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; el.style.transform = `translate(${x}px, ${y}px)`; el.classList.add('is-on'); });
  }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
}

// 7c. Cards inclinam em 3D na direção do mouse, com um reflexo de luz
function initTilt() {
  if (!fineHover || calm) return;
  const MAX = 6; // graus
  document.querySelectorAll('.card, .module, .stat, .timeline__item, .skill-group').forEach((el) => {
    el.classList.add('tilt');
    let raf = 0;
    el.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(0.5 - py) * MAX}deg`);
        el.style.setProperty('--ry', `${(px - 0.5) * MAX}deg`);
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
      });
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
    });
  });
}

// 7d. Habilidades: mostra onde cada uma foi usada e acende as tags dos projetos
function initSkillLinks() {
  const norm = (t) => t.trim().toLowerCase();
  const tags = [...document.querySelectorAll('.tags li')];
  const hint = document.querySelector('.section__hint');
  const hintDefault = hint ? hint.textContent : '';
  const where = (key) => {
    const hits = tags.filter((t) => norm(t.textContent) === key);
    const names = [...new Set(hits.map((t) => {
      const box = t.closest('.genesis, .card, .timeline__item');
      const title = box && box.querySelector('.genesis__title, .card__title, .timeline__title');
      return title ? title.textContent.trim() : '';
    }).filter(Boolean))];
    return { hits, names };
  };

  document.querySelectorAll('.chips li').forEach((chip) => {
    const key = norm(chip.dataset.skill || chip.textContent);
    const { hits, names } = where(key);
    chip.tabIndex = 0;
    chip.setAttribute('role', 'button');
    chip.dataset.tip = names.length ? 'Usado em: ' + names.join(' · ') : 'Faz parte do meu repertório técnico';
    if (names.length) chip.classList.add('has-use');

    const on = () => {
      hits.forEach((t) => t.classList.add('is-match')); chip.classList.add('is-active');
      if (hint) { hint.textContent = '> ' + chip.textContent.trim() + ' — ' + chip.dataset.tip + (hits.length ? ' (clique para ver)' : ''); hint.classList.add('is-live'); }
    };
    const off = () => {
      hits.forEach((t) => t.classList.remove('is-match')); chip.classList.remove('is-active');
      if (hint) { hint.textContent = hintDefault; hint.classList.remove('is-live'); }
    };
    chip.addEventListener('pointerenter', on);
    chip.addEventListener('pointerleave', off);
    chip.addEventListener('focus', on);
    chip.addEventListener('blur', off);
    // clique/toque/Enter: leva até o primeiro projeto onde foi usada
    const go = () => {
      if (!hits.length) { chip.classList.add('is-active'); setTimeout(off, 1600); return; }
      const box = hits[0].closest('.genesis, .card, .timeline__item');
      box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      hits.forEach((t) => t.classList.add('is-match'));
      box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
      setTimeout(off, 2200);
    };
    chip.addEventListener('click', go);
    chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

// 7e. Destaques do topo levam até o item certo e acendem ele
function initStatLinks() {
  document.querySelectorAll('.stat[data-focus]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.dataset.focus);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    });
  });
}

/* ---------- 7f. E-mail protegido contra robôs de spam ----------
   O endereço fica escrito ao contrário no HTML (atributo data-m) e só é
   montado aqui, no navegador de quem visita. Robôs que leem o código não acham. */
function initMail() {
  document.querySelectorAll('.js-mail').forEach((a) => {
    const addr = (a.dataset.m || '').split('').reverse().join('');
    if (!addr.includes('@')) return;
    a.href = 'mailto:' + addr + '?subject=' + encodeURIComponent('Contato pelo portfólio');
    const txt = a.querySelector('.js-mail-text');
    if (txt) txt.textContent = addr;
  });
}

/* ---------- 8. Ano automático no rodapé ---------- */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- INICIALIZAÇÃO ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initBoot();
  initClock();
  initHeaderScroll();
  initMobileMenu();
  initActiveLink();
  initReveal();
  initTyping();
  initQrCode();
  initProgress();
  initSpotlight();
  initTilt();
  initSkillLinks();
  initStatLinks();
  initMail();
  initYear();
});
