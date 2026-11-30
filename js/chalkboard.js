/* Chalkboard: LAN / Online feature board. Text stays real DOM (i18n via data-i18n). */
(() => {
    const root = document.querySelector('.cb');
    if (!root) return;
    const list = root.querySelector('.cb-list');
    const board = root.querySelector('.cb-board');
    const dust = root.querySelector('.cb-dust');
    const tabs = root.querySelectorAll('[data-cb-mode]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timers = [];
    let seen = false;

    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    function puff(li) {
        if (reduce.matches) return;
        const b = board.getBoundingClientRect(), r = li.getBoundingClientRect();
        for (let i = 0; i < 6; i++) {
            const p = document.createElement('i');
            p.style.left = (Math.min(r.right, b.right - 10) - b.left - Math.random() * 30) + 'px';
            p.style.top = (r.bottom - b.top - 4) + 'px';
            p.style.setProperty('--dx', (Math.random() * 16 - 8) + 'px');
            dust.appendChild(p);
            setTimeout(() => p.remove(), 1100);
        }
    }

    function write(animate, only) {
        const items = only || [...list.children].filter((li) => !li.hidden);
        items.forEach((li) => li.classList.remove('cb-write'));
        list.classList.remove('cb-wiped');
        if (!animate) return;
        void list.offsetWidth; // restart animations
        // Wave stagger: a little faster as it goes, capped so the last line never waits long.
        let at = 0;
        items.forEach((li, i) => {
            const step = Math.max(90, 150 - i * 6);
            const dur = Math.min(0.8, 0.3 + li.textContent.length / 110);
            li.style.setProperty('--cb-delay', at / 1000 + 's');
            li.style.setProperty('--cb-dur', dur + 's');
            li.classList.add('cb-write');
            later(() => puff(li), at + dur * 1000 - 120);
            at += Math.min(step, 1400 / items.length + 40);
        });
    }

    function setMode(mode, animate) {
        clear();
        root.dataset.mode = mode;
        tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.cbMode === mode)));
        const online = [...list.querySelectorAll('.cb-online')];
        const apply = () => online.forEach((li) => { li.hidden = mode !== 'online'; li.classList.remove('cb-rub'); });
        root.classList.remove('is-erasing');
        if (!animate || reduce.matches) {
            apply(); online.forEach((li) => li.classList.remove('cb-write')); list.classList.remove('cb-wiped'); return;
        }
        if (mode === 'online') {
            // Keep the LAN lines; just chalk the Online-only lines in after them.
            apply();
            write(true, online);
            return;
        }
        // Back to LAN: the eraser wipes only the Online-only lines; LAN lines stay.
        const eraser = root.querySelector('.cb-eraser-fly');
        eraser.style.setProperty('--cb-w', board.clientWidth + 'px');
        eraser.style.setProperty('--cb-top', (online[0].offsetTop - 10) + 'px');
        void root.offsetWidth;
        root.classList.add('is-erasing');
        [100, 240, 380, 520].forEach((ms) => later(() => online.forEach((li) => puff(li)), ms));
        later(() => online.forEach((li) => li.classList.add('cb-rub')), 150);
        later(() => { root.classList.remove('is-erasing'); apply(); }, 720);
    }

    tabs.forEach((t) => t.addEventListener('click', () => {
        seen = true;
        if (t.getAttribute('aria-pressed') === 'true') return;
        setMode(t.dataset.cbMode, true);
    }));

    // First time the board scrolls into view, write the LAN list.
    if ('IntersectionObserver' in window && !reduce.matches) {
        list.classList.add('cb-wiped');
        const io = new IntersectionObserver((es) => {
            if (es.some((e) => e.isIntersecting)) { io.disconnect(); if (!seen) write(true); }
        }, { threshold: 0.35 });
        io.observe(board);
    }
})();
