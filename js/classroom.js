/* classroom.js — stationery decorations + scroll-drawn pen marks.
   Purely decorative: everything injected is aria-hidden. Skips #new, #requirements, #hosting. */
(() => {
    'use strict';
    const noop = () => {};
    const SKIP = '#new, #requirements, #hosting';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = (vb, inner, cls) => `<svg xmlns="${NS}" viewBox="${vb}" class="${cls || ''}" aria-hidden="true" focusable="false">${inner}</svg>`;
    const S = 'stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

    const ART = {
        pencil: svg('0 0 200 30', `<path d="M10 15 L34 4 H170 V26 H34 Z" fill="#e2a52b" ${S}/><path d="M10 15 L34 4 V26 Z" fill="#f2d6a8" ${S}/><path d="M10 15 L18 11.5 V18.5Z" fill="currentColor"/><rect x="170" y="4" width="14" height="22" fill="#b9b2a6" ${S}/><rect x="184" y="4" width="12" height="22" rx="3" fill="#e58f86" ${S}/><path d="M34 15 H170" stroke="#0002" stroke-width="2"/>`),
        ruler: svg('0 0 240 40', `<rect x="2" y="4" width="236" height="32" rx="3" fill="#f2cf5b" ${S}/>` + Array.from({ length: 23 }, (_, i) => `<path d="M${12 + i * 10} 4 v${i % 5 ? 8 : 15}" stroke="currentColor" stroke-width="1.5"/>`).join('')),
        eraser: svg('0 0 80 44', `<path d="M8 30 L30 6 H72 L50 30 Z" fill="#e58f86" ${S}/><path d="M8 30 H50 V40 H8 Z" fill="#f4f0e6" ${S}/><path d="M50 30 L72 6 V16 L50 40Z" fill="#c96a5f" ${S}/>`),
        pen: svg('0 0 180 26', `<path d="M8 13 L28 7 H150 a6 6 0 0 1 6 6 a6 6 0 0 1 -6 6 H28 Z" fill="#2f4a6b" ${S}/><path d="M8 13 L28 7 V19Z" fill="#d6d1c4" ${S}/><path d="M60 7 h70 v-3 h6 v9" fill="none" ${S}/>`),
        chalk: svg('0 0 90 30', `<rect x="6" y="8" width="78" height="16" rx="7" fill="#f3efe4" ${S} transform="rotate(-6 45 16)"/><path d="M20 30 q10 -4 20 0 t20 0" fill="none" stroke="#f3efe4" stroke-width="2" opacity=".6"/>`),
    };
    const deco = (host, name) => {
        if (!host || host.closest(SKIP)) return;
        const d = document.createElement('div');
        d.className = `cl-deco cl-${name}`;
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = ART[name];
        host.prepend(d);
    };

    const UNDER = [
        'M2 9 C 40 3, 80 12, 120 6 S 180 4, 198 8',
        'M3 7 Q 60 13, 110 6 T 197 9',
        'M2 10 C 50 2, 90 2, 130 8 S 185 11, 198 5',
    ];
    const underline = (h, i) => {
        if (h.closest(SKIP) || h.querySelector('.cl-underline')) return;
        const wrap = document.createElement('span');
        wrap.className = 'cl-mark';
        while (h.firstChild) wrap.appendChild(h.firstChild);
        h.appendChild(wrap);
        wrap.insertAdjacentHTML('beforeend', svg('0 0 200 14', `<path pathLength="1" d="${UNDER[i % UNDER.length]}"/>`, 'cl-underline'));
        wrap.querySelector('svg').setAttribute('preserveAspectRatio', 'none');
    };

    const add = (sel, ...cls) => document.querySelectorAll(sel).forEach((n) => { if (!n.closest(SKIP)) n.classList.add(...cls); });

    function decorate() {
        // section titles get a pen underline (the h2 text is filled by i18n; we wrap whatever is there, re-wrap after language swaps)
        document.querySelectorAll('main section h2, .hero h1').forEach(underline);

        add('.before', 'cl-sticky', 'cl-pinned', 'cl-tilt-l');
        add('.help', 'cl-sticky', 'cl-taped', 'cl-tilt-r');
        add('.quote-section .quote', 'cl-sticky', 'cl-taped');
        add('#who .card, #contribute .card', 'cl-pinned');
        add('#features .feature', 'cl-taped');
        add('#faq .accordion details, #trouble details', 'cl-manila');
        add('#install .code, #download .code', 'cl-taped');
        add('#download .download-grid > *', 'cl-pinned');
        document.addEventListener('touchstart', noop, { passive: true }); // enables :active press state on iOS
        // papers being pinned: staggered within each group
        ['#who .card', '#contribute .card', '#features .feature', '#faq .accordion details', '#trouble details', '#download .download-grid > *', '.before, .help', '.quote-section .quote']
            .forEach((sel) => document.querySelectorAll(sel).forEach((n, i) => {
                if (n.closest(SKIP) || n.classList.contains('cl-drop')) return;
                n.classList.add('cl-drop'); n.style.setProperty('--i', i % 8);
                n.addEventListener('transitionend', (e) => { if (e.target === n && e.propertyName === 'translate') n.classList.add('cl-done'); });
            }));

        // hand-drawn arrow pointing from the "how to install" link toward the steps
        const how = document.querySelector('.hero-how');
        if (how && !how.querySelector('.cl-arrow')) how.insertAdjacentHTML('afterbegin', svg('0 0 64 44', `<path pathLength="1" d="M4 6 C 20 30, 40 36, 56 30 M46 22 L57 30 L46 38" />`, 'cl-arrow cl-draw'));

        // hand-drawn path behind install steps
        const panel = document.querySelector('.steps-panel');
        if (panel && !panel.querySelector('.cl-path')) {
            const p = document.createElement('div');
            p.className = 'cl-path';
            p.setAttribute('aria-hidden', 'true');
            const d = 'M10 0 C 2 60, 18 120, 10 180 S 2 300, 10 360 S 18 480, 10 540 S 2 660, 10 720 S 18 840, 10 1000';
            p.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 20 1000" preserveAspectRatio="none"><path class="cl-path-base" d="${d}" vector-effect="non-scaling-stroke"/><path class="cl-path-ink" pathLength="1" d="${d}" vector-effect="non-scaling-stroke"/></svg>`;
            panel.prepend(p);
        }
    }

    function init() {
        document.documentElement.classList.add('cl-js');
        if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.documentElement.classList.add('cl-hov');
        deco(document.querySelector('.hero'), 'chalk');
        deco(document.querySelector('#install'), 'pencil');
        deco(document.querySelector('#install'), 'ruler');
        deco(document.querySelector('#faq'), 'eraser');
        deco(document.querySelector('#faq'), 'pen');
        deco(document.querySelector('#features'), 'pencil');
        deco(document.querySelector('#contribute'), 'ruler');
        decorate();
        observe();
        // app.js renders steps/trouble and swaps languages after load; re-decorate when content changes
        let t;
        new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { decorate(); observe(); }, 60); })
            .observe(document.getElementById('main'), { childList: true, subtree: true, characterData: false });
        if (!reduce) { addEventListener('scroll', fillPath, { passive: true }); addEventListener('resize', fillPath); }
        fillPath();
    }

    let io;
    function observe() {
        const targets = document.querySelectorAll('.cl-mark, .cl-draw, .cl-reveal, .cl-drop, .cl-deco');
        if (reduce || !('IntersectionObserver' in window)) { targets.forEach((n) => n.classList.add('cl-in', ...(n.classList.contains('cl-drop') ? ['cl-done'] : []))); return; }
        io ||= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('cl-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
        targets.forEach((n) => { if (!n.classList.contains('cl-in')) io.observe(n); });
    }

    let raf = 0;
    function fillPath() {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            const p = document.querySelector('.cl-path');
            if (!p) return;
            if (reduce) { p.style.setProperty('--fill', '1'); return; }
            const r = p.getBoundingClientRect();
            const f = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / (r.height || 1)));
            p.style.setProperty('--fill', f.toFixed(4));
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
