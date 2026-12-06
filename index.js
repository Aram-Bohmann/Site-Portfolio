/* ============================================================
   ARAM LUZ — PORTFÓLIO (JS)
   Sem dependências. Tudo é aprimoramento: o conteúdo existe no HTML.
   ============================================================ */
(() => {
    'use strict';

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── TEMA (claro é o padrão; escolha do visitante fica salva) ── */
    const themeBtn = $('#themeToggle');
    const metaTheme = $('meta[name="theme-color"]');
    const THEME_COLORS = { light: '#f4f5f7', dark: '#0e0e0e' };
    const onThemeChange = [];

    function applyTheme(theme, persist) {
        root.setAttribute('data-theme', theme);
        themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
        themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
        if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[theme]);
        if (persist) {
            try { localStorage.setItem('theme', theme); } catch (e) { /* modo privado */ }
        }
        onThemeChange.forEach(fn => fn());
    }
    themeBtn.addEventListener('click', () => {
        applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

    /* ── MENU MOBILE ──────────────────────────────────────── */
    const hamburger = $('#hamburger');
    const navMobile = $('#navMobile');
    function setMenu(open) {
        hamburger.classList.toggle('open', open);
        navMobile.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
    }
    hamburger.addEventListener('click', () => setMenu(!navMobile.classList.contains('open')));
    $$('a', navMobile).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

    /* ── HEADER AO ROLAR ──────────────────────────────────── */
    const header = $('#header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ── LINK ATIVO NO MENU ───────────────────────────────── */
    const navLinks = $$('.nav-desktop a[href^="#"], .nav-mobile a[href^="#"]');
    const sections = $$('main section[id], footer[id]');
    if ('IntersectionObserver' in window) {
        const navObs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach(a => {
                    const on = a.getAttribute('href') === '#' + id;
                    a.classList.toggle('active', on);
                    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => navObs.observe(s));
    }

    /* ── LUZ: acende no hover (mouse) ou no toque ─────────── */
    $$('.luz').forEach(el => {
        el.addEventListener('click', () => {
            el.classList.add('lit');
            clearTimeout(el._t);
            el._t = setTimeout(() => el.classList.remove('lit'), 2600);
        });
    });

    /* ── TEXTO DIGITADO ───────────────────────────────────── */
    const typedEl = $('#typedText');
    const roles = [
        'Analista de Dados',
        'BI e Dashboards',
        'Data Quality',
        'Automação e RPA',
        'Python · SQL · Power BI'
    ];
    if (typedEl && !reduceMotion) {
        let r = 0, c = 0, del = false;
        const tick = () => {
            const role = roles[r];
            if (!del) {
                typedEl.textContent = role.slice(0, ++c);
                if (c === role.length) { del = true; return setTimeout(tick, 1800); }
            } else {
                typedEl.textContent = role.slice(0, --c);
                if (c === 0) { del = false; r = (r + 1) % roles.length; }
            }
            setTimeout(tick, del ? 40 : 75);
        };
        typedEl.textContent = '';
        tick();
    }

    /* ── GRADE DE PONTOS (hero) ───────────────────────────── */
    const hero = $('#inicio');
    const canvas = $('#gridCanvas');
    if (canvas && hero) {
        const ctx = canvas.getContext('2d');
        const SPACING = 48, RADIUS = 96;
        let dots = [], W = 0, H = 0, dpr = 1;
        let mx = -9999, my = -9999;
        let colors = { dot: '', near: '' };
        let raf = 0, heroVisible = true;

        const readColors = () => {
            const cs = getComputedStyle(root);
            colors.dot = cs.getPropertyValue('--dot').trim();
            colors.near = cs.getPropertyValue('--dot-near').trim();
        };

        const build = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = canvas.offsetWidth; H = canvas.offsetHeight;
            canvas.width = W * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            dots = [];
            for (let x = SPACING / 2; x < W; x += SPACING)
                for (let y = SPACING / 2; y < H; y += SPACING)
                    dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0 });
        };

        const draw = () => {
            ctx.clearRect(0, 0, W, H);
            for (const d of dots) {
                const dx = mx - d.x, dy = my - d.y;
                const dist = Math.hypot(dx, dy);
                if (dist < RADIUS) {
                    const f = (RADIUS - dist) / RADIUS;
                    d.vx -= dx * f * 0.012; d.vy -= dy * f * 0.012;
                }
                d.vx += (d.ox - d.x) * 0.06; d.vy += (d.oy - d.y) * 0.06;
                d.vx *= 0.78; d.vy *= 0.78;
                d.x += d.vx; d.y += d.vy;
                const near = dist < RADIUS;
                ctx.beginPath();
                ctx.arc(d.x, d.y, near ? 2.2 : 1.3, 0, Math.PI * 2);
                ctx.fillStyle = near ? colors.near : colors.dot;
                ctx.fill();
            }
        };

        const loop = () => {
            draw();
            raf = (heroVisible && !document.hidden) ? requestAnimationFrame(loop) : 0;
        };
        const start = () => { if (!raf && !reduceMotion) raf = requestAnimationFrame(loop); };

        readColors(); build(); draw();
        onThemeChange.push(() => { readColors(); draw(); });

        if (!reduceMotion) {
            hero.addEventListener('pointermove', e => {
                if (e.pointerType !== 'mouse') return;
                const rect = canvas.getBoundingClientRect();
                mx = e.clientX - rect.left; my = e.clientY - rect.top;
                start();
            });
            hero.addEventListener('pointerleave', () => { mx = my = -9999; });
            document.addEventListener('visibilitychange', start);
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; if (heroVisible) start(); }).observe(hero);
            }
            start();
        }
        let rt;
        window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, 150); });
    }

    /* ── REVELAR AO ROLAR ─────────────────────────────────── */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => obs.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }

    /* ── CONTADORES ───────────────────────────────────────── */
    const fmt = n => n.toLocaleString('pt-BR');
    const counters = $$('[data-count]');
    const runCounter = el => {
        const to = Number(el.dataset.count);
        const dur = 1100, t0 = performance.now();
        const step = now => {
            const p = Math.min((now - t0) / dur, 1);
            el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window && !reduceMotion) {
        const cObs = new IntersectionObserver(entries => {
            entries.forEach(en => { if (en.isIntersecting) { runCounter(en.target); cObs.unobserve(en.target); } });
        }, { threshold: 0.6 });
        counters.forEach(el => { el.textContent = '0'; cObs.observe(el); });
    }

    /* ── FILTROS + "VER MAIS" (projetos e certificações) ──── */
    function setupList({ list, buttons, more, status, limit, noun, attr }) {
        const items = $$(`${list} > [data-${attr}]`);
        const btns = $$(buttons);
        const moreBtn = $(more);
        const statusEl = $(status);
        let filter = 'todos', expanded = false;

        const render = () => {
            const matches = items.filter(i => filter === 'todos' || i.dataset[attr].split(' ').includes(filter));
            const cut = expanded ? matches.length : Math.min(limit, matches.length);
            items.forEach(i => { i.hidden = true; });
            matches.slice(0, cut).forEach(i => { i.hidden = false; });

            const hiddenCount = matches.length - cut;
            moreBtn.hidden = matches.length <= limit;
            moreBtn.setAttribute('aria-expanded', String(expanded));
            $('span', moreBtn).textContent = expanded ? `Mostrar menos ${noun}` : `Ver mais ${noun} (${hiddenCount})`;
            statusEl.textContent = `Mostrando ${cut} de ${matches.length} ${noun}`;
        };

        btns.forEach(b => b.addEventListener('click', () => {
            filter = b.dataset.filter;
            btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            render();
        }));
        moreBtn.addEventListener('click', () => {
            const top = moreBtn.getBoundingClientRect().top;
            expanded = !expanded;
            render();
            if (!expanded && top < 0) $(list).scrollIntoView({ block: 'start' });
        });
        render();
    }
    setupList({ list: '#projGrid', buttons: '[data-pf]', more: '#projMore', status: '#projStatus', limit: 6, noun: 'projetos', attr: 'cat' });
    setupList({ list: '#certGrid', buttons: '[data-cf]', more: '#certMore', status: '#certStatus', limit: 8, noun: 'certificações', attr: 'ccat' });
    // Os botões usam data-filter; os seletores acima só os agrupam.

    /* ── COPIAR E-MAIL ────────────────────────────────────── */
    const toast = $('#toast');
    const showToast = msg => {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
    };
    $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        try {
            await navigator.clipboard.writeText(text);
            showToast('E-mail copiado');
        } catch (e) {
            showToast(text);
        }
    }));
})();
